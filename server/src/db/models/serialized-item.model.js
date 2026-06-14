import { DataTypes, Model } from "sequelize";
import { sequelize } from "../sequelize.js";

export class SerializedItem extends Model {}

SerializedItem.init(
  {
    id: { type: DataTypes.BIGINT.UNSIGNED, autoIncrement: true, primaryKey: true },
    productId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, field: "product_id" },
    warehouseId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, field: "warehouse_id" },
    batchId: { type: DataTypes.BIGINT.UNSIGNED, field: "batch_id" },
    serialNumber: { type: DataTypes.STRING(120), allowNull: false, unique: true, field: "serial_number" },
    serialBarcode: { type: DataTypes.STRING(120), unique: true, field: "serial_barcode" },
    status: {
      type: DataTypes.ENUM("AVAILABLE", "RESERVED", "SOLD", "DAMAGED", "RETURNED"),
      allowNull: false,
      defaultValue: "AVAILABLE",
    },
  },
  { sequelize, modelName: "SerializedItem", tableName: "serialized_items" },
);
