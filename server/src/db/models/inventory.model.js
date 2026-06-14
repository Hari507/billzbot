import { DataTypes, Model } from "sequelize";
import { sequelize } from "../sequelize.js";

export class Inventory extends Model {}

Inventory.init(
  {
    id: { type: DataTypes.BIGINT.UNSIGNED, autoIncrement: true, primaryKey: true },
    productId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, field: "product_id" },
    warehouseId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, field: "warehouse_id" },
    batchId: { type: DataTypes.BIGINT.UNSIGNED, field: "batch_id" },
    batchKey: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, defaultValue: 0, field: "batch_key" },
    quantityOnHand: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0, field: "quantity_on_hand" },
    reservedQuantity: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0, field: "reserved_quantity" },
    availableQuantity: { type: DataTypes.INTEGER, field: "available_quantity" },
  },
  {
    sequelize,
    modelName: "Inventory",
    tableName: "inventory",
    timestamps: true,
    createdAt: false,
  },
);
