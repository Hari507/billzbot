import { sequelize } from "../../db/sequelize.js";
import {
  Inventory,
  InventoryTransaction,
  Product,
  ProductBatch,
  Warehouse,
} from "../../db/models/index.js";
import { HttpError } from "../../utils/http-error.js";
import { findActiveByPk } from "../../utils/active-record.js";
import {
  buildSearchWhere,
  paginatedResponse,
  parseListQuery,
} from "../../utils/pagination.js";

function batchKey(batchId) {
  return batchId ? Number(batchId) : 0;
}

async function findOrCreateInventory({ productId, warehouseId, batchId, transaction }) {
  const where = { productId, warehouseId, batchKey: batchKey(batchId) };
  const inventory = await Inventory.findOne({ where, transaction, lock: true });

  if (inventory) {
    return inventory;
  }

  return Inventory.create(
    {
      productId,
      warehouseId,
      batchId: batchId || null,
      batchKey: batchKey(batchId),
      quantityOnHand: 0,
      reservedQuantity: 0,
    },
    { transaction },
  );
}

async function assertActiveStockRefs({ productId, warehouseId, transaction }) {
  await findActiveByPk(Product, productId, "Product", { transaction });
  await findActiveByPk(Warehouse, warehouseId, "Warehouse", { transaction });
}

async function logTransaction({ inventory, quantityBefore, quantityDelta, transactionType, sourceType, sourceId, notes, transaction }) {
  return InventoryTransaction.create(
    {
      productId: inventory.productId,
      warehouseId: inventory.warehouseId,
      batchId: inventory.batchId,
      quantityDelta,
      quantityBefore,
      quantityAfter: quantityBefore + quantityDelta,
      transactionType,
      sourceType,
      sourceId,
      notes,
    },
    { transaction },
  );
}

export async function listInventory(query = {}) {
  const { page, limit, offset, search } = parseListQuery(query);
  const { rows, count } = await Inventory.findAndCountAll({
    where: buildSearchWhere(search, [
      "$product.sku$",
      "$product.name$",
      "$warehouse.code$",
      "$warehouse.name$",
      "$batch.batchNumber$",
    ]),
    include: [
      { model: Product, as: "product", attributes: ["id", "sku", "name"] },
      { model: Warehouse, as: "warehouse", attributes: ["id", "code", "name"] },
      { model: ProductBatch, as: "batch", attributes: ["id", "batchNumber", "expiryDate"] },
    ],
    distinct: true,
    subQuery: false,
    order: [["id", "DESC"]],
    limit,
    offset,
  });

  return paginatedResponse({ rows, count, page, limit, search });
}

export async function adjustStock(payload, outerTransaction) {
  const run = async (transaction) => {
    const delta = Number(payload.quantityDelta);
    if (!payload.productId || !payload.warehouseId || !Number.isFinite(delta) || delta === 0) {
      throw new HttpError(400, "productId, warehouseId and non-zero quantityDelta are required");
    }

    await assertActiveStockRefs({ ...payload, transaction });
    const inventory = await findOrCreateInventory({ ...payload, transaction });
    const before = Number(inventory.quantityOnHand);
    const after = before + delta;

    if (after < Number(inventory.reservedQuantity)) {
      throw new HttpError(400, "Stock cannot go below reserved quantity");
    }

    await inventory.update({ quantityOnHand: after, batchKey: batchKey(payload.batchId) }, { transaction });
    await logTransaction({
      inventory,
      quantityBefore: before,
      quantityDelta: delta,
      transactionType: payload.transactionType || "ADJUSTMENT",
      sourceType: payload.sourceType || "MANUAL",
      sourceId: payload.sourceId,
      notes: payload.notes,
      transaction,
    });

    return inventory.reload({ transaction });
  };

  return outerTransaction ? run(outerTransaction) : sequelize.transaction(run);
}

export async function receiveStock(payload, transaction) {
  return adjustStock(
    {
      ...payload,
      quantityDelta: Number(payload.quantity),
      transactionType: "PO_RECEIPT",
      sourceType: payload.sourceType || "PURCHASE_ORDER",
    },
    transaction,
  );
}

export async function reserveStock(payload, outerTransaction) {
  const run = async (transaction) => {
    const quantity = Number(payload.quantity);
    if (!payload.productId || !payload.warehouseId || !Number.isFinite(quantity) || quantity <= 0) {
      throw new HttpError(400, "productId, warehouseId and quantity are required");
    }

    await assertActiveStockRefs({ ...payload, transaction });
    const inventory = await findOrCreateInventory({ ...payload, transaction });
    const available = Number(inventory.quantityOnHand) - Number(inventory.reservedQuantity);
    if (available < quantity) {
      throw new HttpError(400, "Insufficient available stock");
    }

    await inventory.update({ reservedQuantity: Number(inventory.reservedQuantity) + quantity }, { transaction });
    await logTransaction({
      inventory,
      quantityBefore: Number(inventory.quantityOnHand),
      quantityDelta: 0,
      transactionType: "SO_RESERVE",
      sourceType: payload.sourceType || "SALES_ORDER",
      sourceId: payload.sourceId,
      notes: payload.notes,
      transaction,
    });

    return inventory.reload({ transaction });
  };

  return outerTransaction ? run(outerTransaction) : sequelize.transaction(run);
}

export async function releaseStock(payload, outerTransaction) {
  const run = async (transaction) => {
    const quantity = Number(payload.quantity);
    if (!payload.productId || !payload.warehouseId || !Number.isFinite(quantity) || quantity <= 0) {
      throw new HttpError(400, "productId, warehouseId and quantity are required");
    }

    await assertActiveStockRefs({ ...payload, transaction });
    const inventory = await findOrCreateInventory({ ...payload, transaction });
    await inventory.update(
      { reservedQuantity: Math.max(0, Number(inventory.reservedQuantity) - quantity) },
      { transaction },
    );
    await logTransaction({
      inventory,
      quantityBefore: Number(inventory.quantityOnHand),
      quantityDelta: 0,
      transactionType: "SO_RELEASE",
      sourceType: payload.sourceType || "SALES_ORDER",
      sourceId: payload.sourceId,
      notes: payload.notes,
      transaction,
    });
    return inventory.reload({ transaction });
  };

  return outerTransaction ? run(outerTransaction) : sequelize.transaction(run);
}

export async function consumeStock(payload, outerTransaction) {
  const run = async (transaction) => {
    const quantity = Number(payload.quantity);
    if (!payload.productId || !payload.warehouseId || !Number.isFinite(quantity) || quantity <= 0) {
      throw new HttpError(400, "productId, warehouseId and quantity are required");
    }

    await assertActiveStockRefs({ ...payload, transaction });
    const inventory = await findOrCreateInventory({ ...payload, transaction });
    if (Number(inventory.quantityOnHand) < quantity) {
      throw new HttpError(400, "Insufficient stock");
    }
    const before = Number(inventory.quantityOnHand);
    await inventory.update(
      {
        quantityOnHand: before - quantity,
        reservedQuantity: Math.max(0, Number(inventory.reservedQuantity) - quantity),
      },
      { transaction },
    );
    await logTransaction({
      inventory,
      quantityBefore: before,
      quantityDelta: -quantity,
      transactionType: "SO_SHIPMENT",
      sourceType: payload.sourceType || "INVOICE",
      sourceId: payload.sourceId,
      notes: payload.notes,
      transaction,
    });
    return inventory.reload({ transaction });
  };

  return outerTransaction ? run(outerTransaction) : sequelize.transaction(run);
}

export async function transferStock(payload) {
  return sequelize.transaction(async (transaction) => {
    if (!payload.fromWarehouseId || !payload.toWarehouseId || payload.fromWarehouseId === payload.toWarehouseId) {
      throw new HttpError(400, "Different fromWarehouseId and toWarehouseId are required");
    }

    await adjustStock(
      {
        productId: payload.productId,
        warehouseId: payload.fromWarehouseId,
        batchId: payload.batchId,
        quantityDelta: -Number(payload.quantity),
        transactionType: "TRANSFER_OUT",
        sourceType: "TRANSFER",
        notes: payload.notes,
      },
      transaction,
    );

    return adjustStock(
      {
        productId: payload.productId,
        warehouseId: payload.toWarehouseId,
        batchId: payload.batchId,
        quantityDelta: Number(payload.quantity),
        transactionType: "TRANSFER_IN",
        sourceType: "TRANSFER",
        notes: payload.notes,
      },
      transaction,
    );
  });
}
