import { sequelize } from "../../db/sequelize.js";
import { Customer, Product, SalesOrder, SalesOrderItem, StockReservation } from "../../db/models/index.js";
import { HttpError } from "../../utils/http-error.js";
import { findActiveByPk } from "../../utils/active-record.js";
import { calculateLine, roundMoney } from "../../utils/money.js";
import {
  buildSearchWhere,
  paginatedResponse,
  parseListQuery,
} from "../../utils/pagination.js";
import { releaseStock, reserveStock } from "../inventory/inventory.service.js";

function orderNumber() {
  return `SO-${Date.now()}`;
}

function isPositiveInteger(value) {
  return Number.isInteger(Number(value)) && Number(value) > 0;
}

function isPositiveNumber(value) {
  return Number.isFinite(Number(value)) && Number(value) > 0;
}

async function reloadSalesOrder(id, transaction) {
  return SalesOrder.findByPk(id, {
    include: [
      { model: Customer, as: "customer", attributes: ["id", "firstName", "lastName"] },
      {
        model: SalesOrderItem,
        as: "items",
        include: [
          { model: Product, as: "product", attributes: ["id", "sku", "name"] },
          {
            model: StockReservation,
            as: "reservations",
            attributes: ["id", "warehouseId", "batchId", "quantityReserved", "status"],
          },
        ],
      },
    ],
    transaction,
  });
}

async function recalculateTotal(salesOrderId, transaction) {
  const items = await SalesOrderItem.findAll({ where: { salesOrderId }, transaction });
  const subTotal = roundMoney(items.reduce((sum, item) => sum + Number(item.unitPrice) * Number(item.quantityOrdered), 0));
  const discountAmount = roundMoney(items.reduce((sum, item) => sum + Number(item.discountAmount), 0));
  const taxAmount = roundMoney(items.reduce((sum, item) => sum + Number(item.taxAmount), 0));
  const grandTotal = roundMoney(items.reduce((sum, item) => sum + Number(item.lineTotal), 0));
  await SalesOrder.update({ subTotal, discountAmount, taxAmount, grandTotal }, { where: { id: salesOrderId }, transaction });
}

export async function listSalesOrders(query = {}) {
  const { page, limit, offset, search } = parseListQuery(query);
  const { rows, count } = await SalesOrder.findAndCountAll({
    where: buildSearchWhere(search, [
      "orderNumber",
      "status",
      "$customer.firstName$",
      "$customer.lastName$",
      "$customer.email$",
    ]),
    include: [{ model: Customer, as: "customer", attributes: ["id", "firstName", "lastName"] }],
    distinct: true,
    subQuery: false,
    order: [["id", "DESC"]],
    limit,
    offset,
  });

  return paginatedResponse({ rows, count, page, limit, search });
}

export async function getSalesOrder(id) {
  const order = await reloadSalesOrder(id);
  if (!order) throw new HttpError(404, "Sales order not found");
  return order;
}

export async function createSalesOrder(payload) {
  if (!isPositiveInteger(payload.customerId)) throw new HttpError(400, "customerId is required");
  return sequelize.transaction(async (transaction) => {
    await findActiveByPk(Customer, payload.customerId, "Customer", { transaction });

    const order = await SalesOrder.create(
      {
        customerId: payload.customerId,
        orderNumber: payload.orderNumber || orderNumber(),
        orderDate: payload.orderDate || new Date(),
        status: payload.status || "DRAFT",
      },
      { transaction },
    );
    for (const item of payload.items || []) {
      await addSalesOrderItem(order.id, item, transaction);
    }
    await recalculateTotal(order.id, transaction);
    return reloadSalesOrder(order.id, transaction);
  });
}

export async function addSalesOrderItem(salesOrderId, payload, outerTransaction) {
  const run = async (transaction) => {
    if (
      !isPositiveInteger(payload.productId) ||
      !isPositiveInteger(payload.quantityOrdered) ||
      !isPositiveNumber(payload.unitPrice)
    ) {
      throw new HttpError(400, "productId, quantityOrdered and unitPrice are required");
    }

    const order = await SalesOrder.findByPk(salesOrderId, { transaction });
    if (!order) throw new HttpError(404, "Sales order not found");
    if (order.status !== "DRAFT") {
      throw new HttpError(400, "Items can only be added to draft sales orders");
    }

    await findActiveByPk(Product, payload.productId, "Product", { transaction });

    const calculated = calculateLine({
      quantity: payload.quantityOrdered,
      unitPrice: payload.unitPrice,
      discountType: payload.discountType,
      discountValue: payload.discountValue,
      taxRate: payload.taxRate,
    });

    const item = await SalesOrderItem.create(
      {
        salesOrderId,
        productId: payload.productId,
        quantityOrdered: payload.quantityOrdered,
        unitPrice: payload.unitPrice,
        discountAmount: calculated.calculatedDiscountAmount,
        taxAmount: calculated.taxAmount,
        lineTotal: calculated.lineTotal,
      },
      { transaction },
    );
    await recalculateTotal(salesOrderId, transaction);
    return item;
  };

  return outerTransaction ? run(outerTransaction) : sequelize.transaction(run);
}

export async function updateSalesOrder(id, payload) {
  const order = await SalesOrder.findByPk(id);
  if (!order) throw new HttpError(404, "Sales order not found");

  if (order.status !== "DRAFT" && payload.status !== "CANCELLED") {
    throw new HttpError(400, "Only draft sales orders can be edited");
  }

  if (payload.customerId !== undefined) {
    if (!isPositiveInteger(payload.customerId)) {
      throw new HttpError(400, "customerId is required");
    }

    await findActiveByPk(Customer, payload.customerId, "Customer");
  }

  await order.update(payload);
  return getSalesOrder(id);
}

export async function deleteSalesOrder(id) {
  const order = await SalesOrder.findByPk(id, { include: [{ model: SalesOrderItem, as: "items" }] });
  if (!order) throw new HttpError(404, "Sales order not found");

  const itemIds = order.items.map((item) => item.id);
  const reservations = itemIds.length
    ? await StockReservation.findAll({ where: { salesOrderItemId: itemIds } })
    : [];
  const hasStockActivity =
    order.status !== "DRAFT" ||
    order.items.some((item) => Number(item.quantityShipped) > 0) ||
    reservations.length > 0;

  if (hasStockActivity) {
    throw new HttpError(400, "Cannot delete a sales order after stock activity has started");
  }

  await order.destroy();
}

export async function confirmSalesOrder(id) {
  const order = await SalesOrder.findByPk(id);
  if (!order) throw new HttpError(404, "Sales order not found");
  await order.update({ status: "CONFIRMED" });
  return getSalesOrder(id);
}

export async function reserveSalesOrderStock(id, payload) {
  return sequelize.transaction(async (transaction) => {
    const order = await SalesOrder.findByPk(id, {
      include: [{ model: SalesOrderItem, as: "items" }],
      transaction,
    });
    if (!order) throw new HttpError(404, "Sales order not found");
    if (!payload.warehouseId) throw new HttpError(400, "warehouseId is required");
    if (["CANCELLED", "PARTIALLY_SHIPPED", "SHIPPED", "DELIVERED"].includes(order.status)) {
      throw new HttpError(400, "This sales order cannot reserve stock");
    }

    const itemIds = order.items.map((item) => item.id);
    const activeReservation = await StockReservation.findOne({
      where: { salesOrderItemId: itemIds, status: "ACTIVE" },
      transaction,
    });

    if (activeReservation) {
      throw new HttpError(400, "Stock is already reserved for this sales order");
    }

    for (const item of order.items) {
      const override = payload.items?.find((entry) => Number(entry.itemId) === Number(item.id));
      const quantity = Number(override?.quantity || item.quantityOrdered);
      if (!Number.isFinite(quantity) || quantity <= 0 || quantity > Number(item.quantityOrdered)) {
        throw new HttpError(400, "Reserve quantity must be between 1 and ordered quantity");
      }

      await reserveStock(
        {
          productId: item.productId,
          warehouseId: override?.warehouseId || payload.warehouseId,
          batchId: override?.batchId,
          quantity,
          sourceId: order.id,
          notes: `Reserved ${order.orderNumber}`,
        },
        transaction,
      );
      await StockReservation.create(
        {
          salesOrderItemId: item.id,
          productId: item.productId,
          warehouseId: override?.warehouseId || payload.warehouseId,
          batchId: override?.batchId || null,
          quantityReserved: quantity,
        },
        { transaction },
      );
    }

    await order.update({ status: "CONFIRMED" }, { transaction });
    return reloadSalesOrder(id, transaction);
  });
}

export async function releaseSalesOrderStock(id) {
  return sequelize.transaction(async (transaction) => {
    const order = await SalesOrder.findByPk(id, { include: [{ model: SalesOrderItem, as: "items" }], transaction });
    if (!order) throw new HttpError(404, "Sales order not found");
    const itemIds = new Set(order.items.map((item) => Number(item.id)));
    const reservations = await StockReservation.findAll({
      where: { salesOrderItemId: [...itemIds], status: "ACTIVE" },
      transaction,
    });

    if (reservations.length === 0) {
      throw new HttpError(400, "No active reservation exists for this sales order");
    }

    for (const reservation of reservations) {
      await releaseStock(
        {
          productId: reservation.productId,
          warehouseId: reservation.warehouseId,
          batchId: reservation.batchId,
          quantity: reservation.quantityReserved,
          sourceId: order.id,
          notes: `Released ${order.orderNumber}`,
        },
        transaction,
      );
      await reservation.update({ status: "RELEASED" }, { transaction });
    }
    await order.update({ status: "DRAFT" }, { transaction });
    return reloadSalesOrder(id, transaction);
  });
}
