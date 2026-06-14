import {
  Product,
  ProductBatch,
  StockReservation,
  Warehouse,
} from "../../db/models/index.js";
import { sequelize } from "../../db/sequelize.js";
import { HttpError } from "../../utils/http-error.js";
import {
  buildSearchWhere,
  paginatedResponse,
  parseListQuery,
} from "../../utils/pagination.js";
import { consumeStock, releaseStock } from "../inventory/inventory.service.js";

function includeReservationAssociations() {
  return [
    { model: Product, as: "product", attributes: ["id", "sku", "name"] },
    { model: Warehouse, as: "warehouse", attributes: ["id", "code", "name"] },
    {
      model: ProductBatch,
      as: "batch",
      attributes: ["id", "batchNumber", "expiryDate"],
      required: false,
    },
  ];
}

async function getReservation(id, transaction) {
  const reservation = await StockReservation.findByPk(id, {
    include: includeReservationAssociations(),
    transaction,
  });

  if (!reservation) {
    throw new HttpError(404, "Stock reservation not found");
  }

  return reservation;
}

async function assertActiveReservation(id, transaction) {
  const reservation = await StockReservation.findByPk(id, { transaction });

  if (!reservation) {
    throw new HttpError(404, "Stock reservation not found");
  }

  if (reservation.status !== "ACTIVE") {
    throw new HttpError(400, "Only active reservations can be changed");
  }

  return reservation;
}

export async function listStockReservations(query = {}) {
  const { page, limit, offset, search } = parseListQuery(query);
  const { rows, count } = await StockReservation.findAndCountAll({
    where: buildSearchWhere(search, [
      "status",
      "$product.sku$",
      "$product.name$",
      "$warehouse.code$",
      "$warehouse.name$",
      "$batch.batchNumber$",
    ]),
    include: includeReservationAssociations(),
    distinct: true,
    subQuery: false,
    order: [["id", "DESC"]],
    limit,
    offset,
  });

  return paginatedResponse({ rows, count, page, limit, search });
}

export async function getStockReservation(id) {
  return getReservation(id);
}

export async function releaseStockReservation(id, payload = {}) {
  return sequelize.transaction(async (transaction) => {
    const reservation = await assertActiveReservation(id, transaction);

    await releaseStock(
      {
        productId: reservation.productId,
        warehouseId: reservation.warehouseId,
        batchId: reservation.batchId,
        quantity: reservation.quantityReserved,
        sourceId: reservation.salesOrderItemId,
        notes:
          payload.notes ||
          `Released stock reservation #${reservation.id}`,
      },
      transaction,
    );

    await reservation.update({ status: "RELEASED" }, { transaction });
    return getReservation(id, transaction);
  });
}

export async function consumeStockReservation(id, payload = {}) {
  return sequelize.transaction(async (transaction) => {
    const reservation = await assertActiveReservation(id, transaction);

    await consumeStock(
      {
        productId: reservation.productId,
        warehouseId: reservation.warehouseId,
        batchId: reservation.batchId,
        quantity: reservation.quantityReserved,
        sourceId: reservation.salesOrderItemId,
        notes:
          payload.notes ||
          `Consumed stock reservation #${reservation.id}`,
      },
      transaction,
    );

    await reservation.update({ status: "CONSUMED" }, { transaction });
    return getReservation(id, transaction);
  });
}

export async function cancelStockReservation(id, payload = {}) {
  return releaseStockReservation(id, {
    notes: payload.notes || `Canceled stock reservation #${id}`,
  });
}
