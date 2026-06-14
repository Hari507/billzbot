import { DataTypes, Model } from "sequelize";
import { sequelize } from "../sequelize.js";

export class Setting extends Model {}

Setting.init(
  {
    id: {
      type: DataTypes.BIGINT.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },
    key: {
      type: DataTypes.STRING(80),
      allowNull: false,
      unique: true,
    },
    businessDetails: {
      type: DataTypes.JSON,
      allowNull: false,
      field: "business_details",
    },
    billFormat: {
      type: DataTypes.JSON,
      allowNull: false,
      field: "bill_format",
    },
    billNumber: {
      type: DataTypes.JSON,
      allowNull: false,
      field: "bill_number",
    },
    invoiceFormat: {
      type: DataTypes.JSON,
      field: "invoice_format",
    },
    invoiceNumber: {
      type: DataTypes.JSON,
      field: "invoice_number",
    },
    payment: {
      type: DataTypes.JSON,
      allowNull: false,
    },
    footer: {
      type: DataTypes.JSON,
      allowNull: false,
    },
    printing: {
      type: DataTypes.JSON,
    },
  },
  {
    sequelize,
    modelName: "Setting",
    tableName: "settings",
  },
);
