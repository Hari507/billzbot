import { DataTypes, Model } from "sequelize";
import { sequelize } from "../sequelize.js";

export class Supplier extends Model {}

Supplier.init(
  {
    id: {
      type: DataTypes.BIGINT.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },
    companyName: {
      type: DataTypes.STRING(150),
      allowNull: false,
      field: "company_name",
    },
    contactName: {
      type: DataTypes.STRING(100),
      field: "contact_name",
    },
    email: DataTypes.STRING(150),
    phone: DataTypes.STRING(30),
    taxNumber: {
      type: DataTypes.STRING(50),
      field: "tax_number",
    },
    address: DataTypes.TEXT,
    status: {
      type: DataTypes.ENUM("ACTIVE", "INACTIVE"),
      allowNull: false,
      defaultValue: "ACTIVE",
    },
  },
  {
    sequelize,
    modelName: "Supplier",
    tableName: "suppliers",
  },
);
