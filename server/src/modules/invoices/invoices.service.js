import { sequelize } from "../../db/sequelize.js";
import {
  Customer,
  InventoryTransaction,
  Invoice,
  InvoiceItem,
  InvoicePayment,
  Product,
  SalesOrder,
  SalesOrderItem,
  StockReservation,
  User,
  Warehouse,
} from "../../db/models/index.js";
import { HttpError } from "../../utils/http-error.js";
import { findActiveByPk } from "../../utils/active-record.js";
import { generateBillNumber } from "../../utils/bill-number.js";
import { calculateLine, roundMoney } from "../../utils/money.js";
import {
  buildSearchWhere,
  paginatedResponse,
  parseListQuery,
} from "../../utils/pagination.js";
import { consumeStock } from "../inventory/inventory.service.js";

function isPositiveInteger(value) {
  return Number.isInteger(Number(value)) && Number(value) > 0;
}

async function reloadInvoice(id, transaction) {
  const invoice = await Invoice.findByPk(id, {
    include: [
      { model: Customer, as: "customer", attributes: ["id", "firstName", "lastName", "phone"] },
      { model: SalesOrder, as: "salesOrder", attributes: ["id", "orderNumber", "status"] },
      { model: User, as: "billedBy", attributes: ["id", "name", "email"] },
      {
        model: InvoiceItem,
        as: "items",
        include: [
          {
            model: Product,
            as: "product",
            attributes: ["id", "sku", "name", "barcode", "taxRate"],
          },
        ],
      },
      { model: InvoicePayment, as: "payments" },
    ],
    transaction,
  });

  if (!invoice) return null;
  return decorateInvoice(invoice, transaction);
}

async function hasConsumedInvoice(id, transaction) {
  const transactionEntry = await InventoryTransaction.findOne({
    where: {
      transactionType: "SO_SHIPMENT",
      sourceType: "INVOICE",
      sourceId: id,
    },
    transaction,
  });

  return Boolean(transactionEntry);
}

async function decorateInvoice(invoice, transaction) {
  const plain = invoice.toJSON();
  plain.stockStatus = (await hasConsumedInvoice(invoice.id, transaction)) ? "CONFIRMED" : "OPEN";
  return plain;
}

async function recalculateInvoice(id, transaction) {
  const invoice = await Invoice.findByPk(id, { transaction });
  const items = await InvoiceItem.findAll({ where: { invoiceId: id }, transaction });
  const subTotal = roundMoney(items.reduce((sum, item) => sum + Number(item.quantity) * Number(item.unitPrice), 0));
  const itemDiscount = roundMoney(items.reduce((sum, item) => sum + Number(item.calculatedDiscountAmount), 0));
  const taxAmount = roundMoney(items.reduce((sum, item) => sum + Number(item.taxAmount), 0));
  const grandTotal = roundMoney(items.reduce((sum, item) => sum + Number(item.lineTotal), 0) - Number(invoice.discountAmount || 0));
  await invoice.update({ subTotal, discountAmount: itemDiscount, taxAmount, grandTotal }, { transaction });
}

export async function listInvoices(query = {}) {
  const { page, limit, offset, search } = parseListQuery(query);
  const { rows, count } = await Invoice.findAndCountAll({
    where: buildSearchWhere(search, [
      "invoiceNumber",
      "paymentStatus",
      "$customer.firstName$",
      "$customer.lastName$",
      "$customer.email$",
    ]),
    include: [
      { model: Customer, as: "customer", attributes: ["id", "firstName", "lastName", "phone"] },
      { model: User, as: "billedBy", attributes: ["id", "name", "email"] },
    ],
    distinct: true,
    subQuery: false,
    order: [["id", "DESC"]],
    limit,
    offset,
  });

  const decoratedRows = await Promise.all(rows.map((invoice) => decorateInvoice(invoice)));
  return paginatedResponse({ rows: decoratedRows, count, page, limit, search });
}

export async function getInvoice(id) {
  const invoice = await reloadInvoice(id);
  if (!invoice) throw new HttpError(404, "Invoice not found");
  return invoice;
}

export async function createInvoice(payload, billedByUserId) {
  if (!isPositiveInteger(payload.customerId)) throw new HttpError(400, "customerId is required");
  return sequelize.transaction(async (transaction) => {
    await findActiveByPk(Customer, payload.customerId, "Customer", { transaction });

    if (payload.salesOrderId) {
      const salesOrder = await SalesOrder.findByPk(payload.salesOrderId, { transaction });
      if (!salesOrder) throw new HttpError(400, "Sales order not found");
    }

    const invoice = await Invoice.create(
      {
        invoiceNumber:
          payload.invoiceNumber ||
          (await generateBillNumber({ type: "invoice", transaction })),
        customerId: payload.customerId,
        salesOrderId: payload.salesOrderId,
        invoiceDate: payload.invoiceDate || new Date(),
        paymentStatus: payload.paymentStatus || "UNPAID",
        holdNotes: payload.holdNotes,
        billedByUserId,
      },
      { transaction },
    );

    for (const item of payload.items || []) {
      await addInvoiceItem(invoice.id, item, transaction);
    }

    await recalculateInvoice(invoice.id, transaction);
    return reloadInvoice(invoice.id, transaction);
  });
}

export async function addInvoiceItem(invoiceId, payload, outerTransaction) {
  const run = async (transaction) => {
    if (
      !isPositiveInteger(payload.productId) ||
      !isPositiveInteger(payload.warehouseId) ||
      !isPositiveInteger(payload.quantity)
    ) {
      throw new HttpError(400, "productId, warehouseId and quantity are required");
    }

    if (await hasConsumedInvoice(invoiceId, transaction)) {
      throw new HttpError(400, "Items cannot be added after invoice stock is confirmed");
    }

    const product = await findActiveByPk(Product, payload.productId, "Product", {
      transaction,
    });
    await findActiveByPk(Warehouse, payload.warehouseId, "Warehouse", {
      transaction,
    });

    const unitPrice = payload.unitPrice ?? product.sellingPrice;
    const mrp = payload.mrp ?? product.mrp;
    const taxRate = payload.taxRate ?? product.taxRate;
    const calculated = calculateLine({
      quantity: payload.quantity,
      unitPrice,
      discountType: payload.discountType,
      discountValue: payload.discountValue,
      taxRate,
    });

    const item = await InvoiceItem.create(
      {
        invoiceId,
        productId: payload.productId,
        warehouseId: payload.warehouseId,
        batchId: payload.batchId || null,
        serialId: payload.serialId || null,
        quantity: payload.quantity,
        mrp,
        unitPrice,
        discountType: payload.discountType || "NONE",
        discountValue: payload.discountValue || 0,
        calculatedDiscountAmount: calculated.calculatedDiscountAmount,
        taxableAmount: calculated.taxableAmount,
        taxRate,
        taxAmount: calculated.taxAmount,
        lineTotal: calculated.lineTotal,
      },
      { transaction },
    );

    await recalculateInvoice(invoiceId, transaction);
    return item;
  };

  return outerTransaction ? run(outerTransaction) : sequelize.transaction(run);
}

export async function updateInvoice(id, payload) {
  const invoice = await Invoice.findByPk(id);
  if (!invoice) throw new HttpError(404, "Invoice not found");
  if (await hasConsumedInvoice(id)) {
    throw new HttpError(400, "Invoice cannot be edited after stock is confirmed");
  }
  const invoiceUpdates = { ...payload };
  delete invoiceUpdates.balanceDue;
  await invoice.update(invoiceUpdates);
  return getInvoice(id);
}

export async function deleteInvoice(id) {
  const invoice = await Invoice.findByPk(id, { include: [{ model: InvoicePayment, as: "payments" }] });
  if (!invoice) throw new HttpError(404, "Invoice not found");
  const hasPayment = Number(invoice.amountPaid) > 0 || invoice.payments.length > 0;

  if (hasPayment || (await hasConsumedInvoice(id))) {
    throw new HttpError(400, "Cannot delete an invoice after payment or stock confirmation");
  }

  await invoice.destroy();
}

export async function holdInvoice(id, payload) {
  const invoice = await Invoice.findByPk(id);
  if (!invoice) throw new HttpError(404, "Invoice not found");
  await invoice.update({ paymentStatus: "HELD", holdNotes: payload.holdNotes });
  return getInvoice(id);
}

export async function confirmInvoice(id) {
  return sequelize.transaction(async (transaction) => {
    const invoice = await Invoice.findByPk(id, { include: [{ model: InvoiceItem, as: "items" }], transaction });
    if (!invoice) throw new HttpError(404, "Invoice not found");
    if (await hasConsumedInvoice(id, transaction)) {
      throw new HttpError(400, "Invoice stock is already confirmed");
    }
    if (invoice.paymentStatus === "HELD" || invoice.paymentStatus === "CANCELLED") {
      throw new HttpError(400, "Held or cancelled invoice cannot be confirmed");
    }

    for (const item of invoice.items) {
      await consumeStock(
        {
          productId: item.productId,
          warehouseId: item.warehouseId,
          batchId: item.batchId,
          quantity: item.quantity,
          sourceId: invoice.id,
          notes: `Invoice ${invoice.invoiceNumber}`,
        },
        transaction,
      );
    }

    if (invoice.salesOrderId) {
      const salesOrder = await SalesOrder.findByPk(invoice.salesOrderId, {
        include: [{ model: SalesOrderItem, as: "items" }],
        transaction,
      });

      if (salesOrder) {
        for (const item of invoice.items) {
          const orderItem = salesOrder.items.find(
            (entry) => Number(entry.productId) === Number(item.productId),
          );
          if (!orderItem) continue;

          const nextQuantity = Math.min(
            Number(orderItem.quantityOrdered),
            Number(orderItem.quantityShipped) + Number(item.quantity),
          );
          await orderItem.update({ quantityShipped: nextQuantity }, { transaction });
          await StockReservation.update(
            { status: "CONSUMED" },
            {
              where: { salesOrderItemId: orderItem.id, status: "ACTIVE" },
              transaction,
            },
          );
        }

        const freshItems = await SalesOrderItem.findAll({
          where: { salesOrderId: invoice.salesOrderId },
          transaction,
        });
        const allShipped = freshItems.every(
          (item) => Number(item.quantityShipped) >= Number(item.quantityOrdered),
        );
        const anyShipped = freshItems.some((item) => Number(item.quantityShipped) > 0);
        await salesOrder.update(
          { status: allShipped ? "SHIPPED" : anyShipped ? "PARTIALLY_SHIPPED" : salesOrder.status },
          { transaction },
        );
      }
    }

    return reloadInvoice(id, transaction);
  });
}

export async function addInvoicePayment(id, payload) {
  return sequelize.transaction(async (transaction) => {
    const invoice = await Invoice.findByPk(id, { transaction, lock: true });
    if (!invoice) throw new HttpError(404, "Invoice not found");
    if (!payload.paymentMethod || !payload.amountPaid) {
      throw new HttpError(400, "paymentMethod and amountPaid are required");
    }

    await InvoicePayment.create(
      {
        invoiceId: id,
        paymentMethod: payload.paymentMethod,
        amountPaid: payload.amountPaid,
        transactionReference: payload.transactionReference,
        paymentDate: payload.paymentDate || new Date(),
      },
      { transaction },
    );

    const amountPaid = roundMoney(Number(invoice.amountPaid) + Number(payload.amountPaid));
    const grandTotal = Number(invoice.grandTotal);
    const paymentStatus = amountPaid >= grandTotal ? "PAID" : amountPaid > 0 ? "PARTIAL" : "UNPAID";
    await invoice.update({ amountPaid, paymentStatus }, { transaction });
    return reloadInvoice(id, transaction);
  });
}

export async function refundInvoice(id) {
  const invoice = await Invoice.findByPk(id);
  if (!invoice) throw new HttpError(404, "Invoice not found");
  await invoice.update({ paymentStatus: "REFUNDED", amountPaid: 0 });
  return getInvoice(id);
}
