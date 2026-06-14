import { sequelize } from "../../db/sequelize.js";
import {
  Customer,
  Invoice,
  InvoiceItem,
  InvoicePayment,
  Product,
  User,
  Warehouse,
} from "../../db/models/index.js";
import { HttpError } from "../../utils/http-error.js";
import { findActiveByPk } from "../../utils/active-record.js";
import { generateBillNumber } from "../../utils/bill-number.js";
import { calculateLine, roundMoney } from "../../utils/money.js";
import { adjustStock, consumeStock } from "../inventory/inventory.service.js";

const PAYMENT_METHODS = [
  "CASH",
  "CREDIT_CARD",
  "DEBIT_CARD",
  "UPI",
  "STORE_CREDIT",
  "NET_BANKING",
  "CHEQUE",
];

function isBlank(value) {
  return value === undefined || value === null || String(value).trim() === "";
}

function isPositiveInteger(value) {
  return Number.isInteger(Number(value)) && Number(value) > 0;
}

function isPositiveNumber(value) {
  return Number.isFinite(Number(value)) && Number(value) > 0;
}

function isNonNegativeNumber(value) {
  return Number.isFinite(Number(value)) && Number(value) >= 0;
}

async function getCustomerId(customerId, transaction) {
  if (isPositiveInteger(customerId)) {
    const customer = await findActiveByPk(Customer, customerId, "Customer", {
      transaction,
    });
    return customer.id;
  }

  const [walkInCustomer] = await Customer.findOrCreate({
    where: { firstName: "Walk-in", lastName: "Customer" },
    defaults: { firstName: "Walk-in", lastName: "Customer", status: "ACTIVE" },
    transaction,
  });

  return walkInCustomer.id;
}

async function recalculateInvoice(invoice, transaction) {
  const items = await InvoiceItem.findAll({ where: { invoiceId: invoice.id }, transaction });
  const subTotal = roundMoney(items.reduce((sum, item) => sum + Number(item.quantity) * Number(item.unitPrice), 0));
  const discountAmount = roundMoney(items.reduce((sum, item) => sum + Number(item.calculatedDiscountAmount), 0));
  const taxAmount = roundMoney(items.reduce((sum, item) => sum + Number(item.taxAmount), 0));
  const grandTotal = roundMoney(items.reduce((sum, item) => sum + Number(item.lineTotal), 0));
  await invoice.update({ subTotal, discountAmount, taxAmount, grandTotal }, { transaction });
  return grandTotal;
}

async function reloadPosBill(id, transaction) {
  return Invoice.findByPk(id, {
    include: [
      { model: Customer, as: "customer", attributes: ["id", "firstName", "lastName", "phone"] },
      {
        model: InvoiceItem,
        as: "items",
        include: [
          {
            model: Product,
            as: "product",
            attributes: ["id", "sku", "barcode", "name", "sellingPrice", "taxRate", "isBatched"],
          },
        ],
      },
      { model: InvoicePayment, as: "payments" },
      { model: User, as: "billedBy", attributes: ["id", "name", "email"] },
    ],
    transaction,
  });
}

function validateBillPayload(payload, { requirePayment = false } = {}) {
  if (!isPositiveInteger(payload.warehouseId)) {
    throw new HttpError(400, "warehouseId is required");
  }

  if (requirePayment && !PAYMENT_METHODS.includes(payload.paymentMethod)) {
    throw new HttpError(400, "paymentMethod is required");
  }

  const items = Array.isArray(payload.items) ? payload.items : [];
  if (items.length === 0) {
    throw new HttpError(400, "Add at least one bill item");
  }

  return items;
}

async function findHeldInvoice(heldBillId, transaction) {
  if (!isPositiveInteger(heldBillId)) return null;

  const invoice = await Invoice.findByPk(heldBillId, { transaction, lock: true });
  if (!invoice) throw new HttpError(404, "Held bill not found");
  if (invoice.paymentStatus !== "HELD") {
    throw new HttpError(400, "Only held POS bills can be continued");
  }

  return invoice;
}

async function replacePosItems(invoice, payload, items, transaction, { consume = false } = {}) {
  await InvoiceItem.destroy({ where: { invoiceId: invoice.id }, transaction });

  for (const item of items) {
    if (!isPositiveInteger(item.productId) || !isPositiveInteger(item.quantity)) {
      throw new HttpError(400, "productId and quantity are required for each item");
    }

    const product = await findActiveByPk(Product, item.productId, "Product", {
      transaction,
    });
    const warehouseId = item.warehouseId || payload.warehouseId;
    await findActiveByPk(Warehouse, warehouseId, "Warehouse", { transaction });
    if (product.isBatched && !isPositiveInteger(item.batchId)) {
      throw new HttpError(400, `Batch is required for ${product.name}`);
    }

    const unitPrice = isBlank(item.unitPrice) ? Number(product.sellingPrice) : Number(item.unitPrice);
    if (!isPositiveNumber(unitPrice)) {
      throw new HttpError(400, "unitPrice must be greater than 0");
    }

    const calculated = calculateLine({
      quantity: item.quantity,
      unitPrice,
      discountType: item.discountType || "NONE",
      discountValue: item.discountValue || 0,
      taxRate: item.taxRate ?? product.taxRate,
    });

    await InvoiceItem.create(
      {
        invoiceId: invoice.id,
        productId: item.productId,
        warehouseId,
        batchId: item.batchId || null,
        serialId: item.serialId || null,
        quantity: item.quantity,
        mrp: item.mrp ?? product.mrp,
        unitPrice,
        discountType: item.discountType || "NONE",
        discountValue: item.discountValue || 0,
        calculatedDiscountAmount: calculated.calculatedDiscountAmount,
        taxableAmount: calculated.taxableAmount,
        taxRate: item.taxRate ?? product.taxRate,
        taxAmount: calculated.taxAmount,
        lineTotal: calculated.lineTotal,
      },
      { transaction },
    );

    if (consume) {
      await consumeStock(
        {
          productId: item.productId,
          warehouseId,
          batchId: item.batchId,
          quantity: item.quantity,
          sourceId: invoice.id,
          notes: `POS bill ${invoice.invoiceNumber}`,
        },
        transaction,
      );
    }
  }
}

export async function listHeldPosBills() {
  return Invoice.findAll({
    where: { paymentStatus: "HELD" },
    include: [
      { model: Customer, as: "customer", attributes: ["id", "firstName", "lastName", "phone"] },
      {
        model: InvoiceItem,
        as: "items",
        include: [
          { model: Product, as: "product", attributes: ["id", "sku", "barcode", "name", "taxRate", "isBatched"] },
        ],
      },
      { model: User, as: "billedBy", attributes: ["id", "name", "email"] },
    ],
    order: [["id", "DESC"]],
    limit: 50,
  });
}

export async function listPosBills() {
  return Invoice.findAll({
    where: { holdNotes: ["POS bill", "POS hold"] },
    include: [
      { model: Customer, as: "customer", attributes: ["id", "firstName", "lastName", "phone"] },
      {
        model: InvoiceItem,
        as: "items",
        include: [
          { model: Product, as: "product", attributes: ["id", "sku", "barcode", "name", "taxRate", "isBatched"] },
        ],
      },
      { model: InvoicePayment, as: "payments" },
      { model: User, as: "billedBy", attributes: ["id", "name", "email"] },
    ],
    order: [["id", "DESC"]],
    limit: 100,
  });
}

export async function discardHeldPosBill(id) {
  const invoice = await Invoice.findByPk(id, {
    include: [{ model: InvoicePayment, as: "payments" }],
  });
  if (!invoice) throw new HttpError(404, "Held bill not found");
  if (invoice.paymentStatus !== "HELD" || invoice.payments.length > 0 || Number(invoice.amountPaid) > 0) {
    throw new HttpError(400, "Only unpaid held POS bills can be discarded");
  }

  await invoice.destroy();
}

export async function holdPosBill(payload, billedByUserId) {
  const items = validateBillPayload(payload);

  return sequelize.transaction(async (transaction) => {
    const customerId = await getCustomerId(payload.customerId, transaction);
    const invoice =
      (await findHeldInvoice(payload.heldBillId, transaction)) ||
      (await Invoice.create(
        {
          invoiceNumber:
            payload.invoiceNumber || (await generateBillNumber({ transaction })),
          customerId,
          invoiceDate: payload.invoiceDate || new Date(),
          paymentStatus: "HELD",
          holdNotes: isBlank(payload.notes) ? "POS hold" : payload.notes,
          billedByUserId,
        },
        { transaction },
      ));

    await invoice.update(
      {
        customerId,
        paymentStatus: "HELD",
        amountPaid: 0,
        holdNotes: isBlank(payload.notes) ? "POS hold" : payload.notes,
        billedByUserId,
      },
      { transaction },
    );
    await replacePosItems(invoice, payload, items, transaction);
    await recalculateInvoice(invoice, transaction);
    return reloadPosBill(invoice.id, transaction);
  });
}

export async function createPosBill(payload, billedByUserId) {
  const paymentStatus = payload.paymentStatus || "PAID";

  if (!["UNPAID", "PAID"].includes(paymentStatus)) {
    throw new HttpError(400, "paymentStatus must be UNPAID or PAID");
  }

  const items = validateBillPayload(payload, {
    requirePayment: paymentStatus === "PAID",
  });

  return sequelize.transaction(async (transaction) => {
    const customerId = await getCustomerId(payload.customerId, transaction);
    const invoice =
      (await findHeldInvoice(payload.heldBillId, transaction)) ||
      (await Invoice.create(
        {
          invoiceNumber:
            payload.invoiceNumber || (await generateBillNumber({ transaction })),
          customerId,
          invoiceDate: payload.invoiceDate || new Date(),
          paymentStatus: "UNPAID",
          holdNotes: "POS bill",
          billedByUserId,
        },
        { transaction },
      ));

    await invoice.update(
      { customerId, paymentStatus: "UNPAID", billedByUserId },
      { transaction },
    );
    await replacePosItems(invoice, payload, items, transaction, { consume: true });

    const grandTotal = await recalculateInvoice(invoice, transaction);

    if (paymentStatus === "UNPAID") {
      await invoice.update(
        { amountPaid: 0, paymentStatus: "UNPAID" },
        { transaction },
      );
      return reloadPosBill(invoice.id, transaction);
    }

    const amountPaid = isBlank(payload.amountPaid) ? grandTotal : Number(payload.amountPaid);

    if (!isNonNegativeNumber(amountPaid) || amountPaid < grandTotal) {
      throw new HttpError(400, "POS bill payment must cover the full amount");
    }

    if (amountPaid > 0) {
      await InvoicePayment.create(
        {
          invoiceId: invoice.id,
          paymentMethod: payload.paymentMethod,
          amountPaid,
          transactionReference: payload.transactionReference,
          paymentDate: payload.paymentDate || new Date(),
        },
        { transaction },
      );
    }

    await invoice.update(
      { amountPaid, paymentStatus: "PAID" },
      { transaction },
    );

    return reloadPosBill(invoice.id, transaction);
  });
}

async function restoreConsumedStock(invoice, transaction) {
  const items = await InvoiceItem.findAll({
    where: { invoiceId: invoice.id },
    transaction,
  });

  for (const item of items) {
    await adjustStock(
      {
        productId: item.productId,
        warehouseId: item.warehouseId,
        batchId: item.batchId,
        quantityDelta: Number(item.quantity),
        transactionType: "RETURN",
        sourceType: "INVOICE",
        sourceId: invoice.id,
        notes: `Cancelled POS bill ${invoice.invoiceNumber}`,
      },
      transaction,
    );
  }
}

export async function cancelExistingPosBill(id) {
  return sequelize.transaction(async (transaction) => {
    const invoice = await Invoice.findByPk(id, { transaction, lock: true });
    if (!invoice) throw new HttpError(404, "POS bill not found");
    if (!["POS bill", "POS hold"].includes(invoice.holdNotes)) {
      throw new HttpError(400, "Only POS bills can be cancelled here");
    }
    if (invoice.paymentStatus === "CANCELLED") {
      return reloadPosBill(invoice.id, transaction);
    }

    if (invoice.paymentStatus !== "UNPAID") {
      throw new HttpError(400, "Only unpaid POS bills can be cancelled");
    }

    await restoreConsumedStock(invoice, transaction);

    await invoice.update(
      { paymentStatus: "CANCELLED", amountPaid: 0, holdNotes: "POS bill" },
      { transaction },
    );

    return reloadPosBill(invoice.id, transaction);
  });
}

export async function cancelPosBillDraft(payload, billedByUserId) {
  const items = validateBillPayload(payload);

  return sequelize.transaction(async (transaction) => {
    const customerId = await getCustomerId(payload.customerId, transaction);
    const invoice = await Invoice.create(
      {
        invoiceNumber:
          payload.invoiceNumber || (await generateBillNumber({ transaction })),
        customerId,
        invoiceDate: payload.invoiceDate || new Date(),
        paymentStatus: "CANCELLED",
        amountPaid: 0,
        holdNotes: "POS bill",
        billedByUserId,
      },
      { transaction },
    );

    await replacePosItems(invoice, payload, items, transaction);
    await recalculateInvoice(invoice, transaction);
    return reloadPosBill(invoice.id, transaction);
  });
}
