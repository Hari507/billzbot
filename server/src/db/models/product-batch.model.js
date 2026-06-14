import { DataTypes, Model } from "sequelize";
import { sequelize } from "../sequelize.js";

export class ProductBatch extends Model {}

ProductBatch.init(
  {
    id: { type: DataTypes.BIGINT.UNSIGNED, autoIncrement: true, primaryKey: true },
    productId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, field: "product_id" },
    batchNumber: { type: DataTypes.STRING(80), allowNull: false, field: "batch_number" },
    batchBarcode: { type: DataTypes.STRING(120), field: "batch_barcode" },
    manufactureDate: { type: DataTypes.DATEONLY, field: "manufacture_date" },
    expiryDate: { type: DataTypes.DATEONLY, field: "expiry_date" },
  },
  { sequelize, modelName: "ProductBatch", tableName: "product_batches" },
);
