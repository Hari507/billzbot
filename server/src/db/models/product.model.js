import { DataTypes, Model } from "sequelize";
import { sequelize } from "../sequelize.js";

export class Product extends Model {}

Product.init(
  {
    id: {
      type: DataTypes.BIGINT.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },
    categoryId: {
      type: DataTypes.BIGINT.UNSIGNED,
      field: "category_id",
    },
    brandId: {
      type: DataTypes.BIGINT.UNSIGNED,
      field: "brand_id",
    },
    unitId: {
      type: DataTypes.BIGINT.UNSIGNED,
      field: "unit_id",
    },
    sku: {
      type: DataTypes.STRING(60),
      allowNull: false,
      unique: true,
    },
    barcode: {
      type: DataTypes.STRING(120),
      unique: true,
    },
    name: {
      type: DataTypes.STRING(160),
      allowNull: false,
    },
    description: DataTypes.TEXT,
    costPrice: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
      field: "cost_price",
    },
    mrp: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
    },
    sellingPrice: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
      field: "selling_price",
    },
    taxRate: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: false,
      defaultValue: 0,
      field: "tax_rate",
    },
    reorderLevel: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      defaultValue: 10,
      field: "reorder_level",
    },
    isSerialized: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
      field: "is_serialized",
    },
    isBatched: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
      field: "is_batched",
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
      field: "is_active",
    },
  },
  {
    sequelize,
    modelName: "Product",
    tableName: "products",
  },
);
