import { sequelize } from "../../db/sequelize.js";
import { Product, PurchaseOrder, PurchaseOrderItem, Supplier } from "../../db/models/index.js";
import { HttpError } from "../../utils/http-error.js";
import { findActiveByPk } from "../../utils/active-record.js";
import { roundMoney } from "../../utils/money.js";
import {
  buildSearchWhere,
  paginatedResponse,
  parseListQuery,
} from "../../utils/pagination.js";
import { receiveStock } from "../inventory/inventory.service.js";

function orderNumber(prefix = "PO") {
  return `${prefix}-${Date.now()}`;
}

function isPositiveInteger(value) {
  return Number.isInteger(Number(value)) && Number(value) > 0;
}

function isPositiveNumber(value) {
  return Number.isFinite(Number(value)) && Number(value) > 0;
}

async function reloadPurchaseOrder(id, transaction) {
  return PurchaseOrder.findByPk(id, {
    include: [
      { model: Supplier, as: "supplier", attributes: ["id", "companyName"] },
      { model: PurchaseOrderItem, as: "items", include: [{ model: Product, as: "product", attributes: ["id", "sku", "name"] }] },
    ],
    transaction,
  });
}

async function recalculateTotal(purchaseOrderId, transaction) {
  const items = await PurchaseOrderItem.findAll({ where: { purchaseOrderId }, transaction });
  const totalAmount = roundMoney(items.reduce((sum, item) => sum + Number(item.lineTotal), 0));
  await PurchaseOrder.update({ totalAmount }, { where: { id: purchaseOrderId }, transaction });
}

export async function listPurchaseOrders(query = {}) {
  const { page, limit, offset, search } = parseListQuery(query);
  const { rows, count } = await PurchaseOrder.findAndCountAll({
    where: buildSearchWhere(search, [
      "orderNumber",
      "status",
      "$supplier.companyName$",
      "$supplier.contactName$",
    ]),
    include: [{ model: Supplier, as: "supplier", attributes: ["id", "companyName"] }],
    distinct: true,
    subQuery: false,
    order: [["id", "DESC"]],
    limit,
    offset,
  });

  return paginatedResponse({ rows, count, page, limit, search });
}

export async function getPurchaseOrder(id) {
  const order = await reloadPurchaseOrder(id);
  if (!order) throw new HttpError(404, "Purchase order not found");
  return order;
}

export async function createPurchaseOrder(payload) {
  if (!isPositiveInteger(payload.supplierId)) {
    throw new HttpError(400, "supplierId is required");
  }

  return sequelize.transaction(async (transaction) => {
    await findActiveByPk(Supplier, payload.supplierId, "Supplier", { transaction });

    const order = await PurchaseOrder.create(
      {
        supplierId: payload.supplierId,
        orderNumber: payload.orderNumber || orderNumber(),
        orderDate: payload.orderDate || new Date(),
        expectedDate: payload.expectedDate,
        status: payload.status || "DRAFT",
      },
      { transaction },
    );

    for (const item of payload.items || []) {
      await addPurchaseOrderItem(order.id, item, transaction);
    }

    await recalculateTotal(order.id, transaction);
    return reloadPurchaseOrder(order.id, transaction);
  });
}

export async function addPurchaseOrderItem(purchaseOrderId, payload, outerTransaction) {
  const run = async (transaction) => {
    if (
      !isPositiveInteger(payload.productId) ||
      !isPositiveInteger(payload.quantityOrdered) ||
      !isPositiveNumber(payload.unitCost)
    ) {
      throw new HttpError(400, "productId, quantityOrdered and unitCost are required");
    }

    const order = await PurchaseOrder.findByPk(purchaseOrderId, { transaction });
    if (!order) throw new HttpError(404, "Purchase order not found");

    await findActiveByPk(Product, payload.productId, "Product", { transaction });

    const item = await PurchaseOrderItem.create(
      {
        purchaseOrderId,
        productId: payload.productId,
        quantityOrdered: payload.quantityOrdered,
        quantityReceived: payload.quantityReceived || 0,
        unitCost: payload.unitCost,
        lineTotal: roundMoney(Number(payload.quantityOrdered) * Number(payload.unitCost)),
      },
      { transaction },
    );
    await recalculateTotal(purchaseOrderId, transaction);
    return item;
  };

  return outerTransaction ? run(outerTransaction) : sequelize.transaction(run);
}

export async function updatePurchaseOrder(id, payload) {
  const order = await PurchaseOrder.findByPk(id);
  if (!order) throw new HttpError(404, "Purchase order not found");

  if (payload.supplierId !== undefined) {
    if (!isPositiveInteger(payload.supplierId)) {
      throw new HttpError(400, "supplierId is required");
    }

    await findActiveByPk(Supplier, payload.supplierId, "Supplier");
  }

  await order.update(payload);
  return getPurchaseOrder(id);
}

export async function deletePurchaseOrder(id) {
  const order = await PurchaseOrder.findByPk(id, {
    include: [{ model: PurchaseOrderItem, as: "items" }],
  });
  if (!order) throw new HttpError(404, "Purchase order not found");

  const hasReceivedStock =
    ["PARTIALLY_RECEIVED", "RECEIVED"].includes(order.status) ||
    order.items.some((item) => Number(item.quantityReceived) > 0);

  if (hasReceivedStock) {
    throw new HttpError(400, "Cannot delete a purchase order after stock has been received");
  }

  await order.destroy();
}

export async function receivePurchaseOrder(id, payload) {
  return sequelize.transaction(async (transaction) => {
    const order = await PurchaseOrder.findByPk(id, {
      include: [{ model: PurchaseOrderItem, as: "items" }],
      transaction,
      lock: true,
    });
    if (!order) throw new HttpError(404, "Purchase order not found");
    if (!payload.warehouseId) throw new HttpError(400, "warehouseId is required");

    for (const item of order.items) {
      const received = payload.items?.find((entry) => Number(entry.itemId) === Number(item.id));
      const quantity = received ? Number(received.quantity) : Number(item.quantityOrdered) - Number(item.quantityReceived);
      if (quantity <= 0) continue;
      if (Number(item.quantityReceived) + quantity > Number(item.quantityOrdered)) {
        throw new HttpError(400, "Receive quantity exceeds ordered quantity");
      }

      await item.update({ quantityReceived: Number(item.quantityReceived) + quantity }, { transaction });
      await receiveStock(
        {
          productId: item.productId,
          warehouseId: payload.warehouseId,
          batchId: received?.batchId,
          quantity,
          sourceId: order.id,
          notes: `Received ${order.orderNumber}`,
        },
        transaction,
      );
    }

    const freshItems = await PurchaseOrderItem.findAll({ where: { purchaseOrderId: id }, transaction });
    const allReceived = freshItems.every((item) => Number(item.quantityReceived) >= Number(item.quantityOrdered));
    const anyReceived = freshItems.some((item) => Number(item.quantityReceived) > 0);
    await order.update({ status: allReceived ? "RECEIVED" : anyReceived ? "PARTIALLY_RECEIVED" : order.status }, { transaction });
    return reloadPurchaseOrder(id, transaction);
  });
}
