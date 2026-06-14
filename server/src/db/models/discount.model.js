import { DataTypes, Model } from "sequelize";
import { sequelize } from "../sequelize.js";

export class Discount extends Model {}

Discount.init(
  {
    id: {
      type: DataTypes.BIGINT.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },
    code: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true,
    },
    name: {
      type: DataTypes.STRING(120),
      allowNull: false,
    },
    discountScope: {
      type: DataTypes.ENUM("INVOICE", "LINE_ITEM"),
      allowNull: false,
      defaultValue: "INVOICE",
      field: "discount_scope",
    },
    discountType: {
      type: DataTypes.ENUM("PERCENTAGE", "FLAT"),
      allowNull: false,
      field: "discount_type",
    },
    discountValue: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
      field: "discount_value",
    },
    minInvoiceAmount: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
      defaultValue: 0,
      field: "min_invoice_amount",
    },
    maxDiscountAmount: {
      type: DataTypes.DECIMAL(12, 2),
      field: "max_discount_amount",
    },
    validFrom: {
      type: DataTypes.DATE,
      allowNull: false,
      field: "valid_from",
    },
    validTo: {
      type: DataTypes.DATE,
      allowNull: false,
      field: "valid_to",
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
    modelName: "Discount",
    tableName: "discounts",
  },
);
