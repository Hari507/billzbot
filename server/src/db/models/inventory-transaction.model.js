import { DataTypes, Model } from "sequelize";
import { sequelize } from "../sequelize.js";

export class InventoryTransaction extends Model {}

InventoryTransaction.init(
  {
    id: { type: DataTypes.BIGINT.UNSIGNED, autoIncrement: true, primaryKey: true },
    productId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, field: "product_id" },
    warehouseId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, field: "warehouse_id" },
    batchId: { type: DataTypes.BIGINT.UNSIGNED, field: "batch_id" },
    serialId: { type: DataTypes.BIGINT.UNSIGNED, field: "serial_id" },
    transactionType: {
      type: DataTypes.ENUM("PO_RECEIPT", "SO_RESERVE", "SO_RELEASE", "SO_SHIPMENT", "TRANSFER_IN", "TRANSFER_OUT", "ADJUSTMENT", "RETURN"),
      allowNull: false,
      field: "transaction_type",
    },
    quantityDelta: { type: DataTypes.INTEGER, allowNull: false, field: "quantity_delta" },
    quantityBefore: { type: DataTypes.INTEGER, allowNull: false, field: "quantity_before" },
    quantityAfter: { type: DataTypes.INTEGER, allowNull: false, field: "quantity_after" },
    sourceType: {
      type: DataTypes.ENUM("PURCHASE_ORDER", "SALES_ORDER", "INVOICE", "TRANSFER", "MANUAL"),
      allowNull: false,
      field: "source_type",
    },
    sourceId: { type: DataTypes.BIGINT.UNSIGNED, field: "source_id" },
    idempotencyKey: { type: DataTypes.STRING(100), unique: true, field: "idempotency_key" },
    notes: DataTypes.TEXT,
  },
  { sequelize, modelName: "InventoryTransaction", tableName: "inventory_transactions", timestamps: true, updatedAt: false },
);
