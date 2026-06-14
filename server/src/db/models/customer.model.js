import { DataTypes, Model } from "sequelize";
import { sequelize } from "../sequelize.js";

export class Customer extends Model {}

Customer.init(
  {
    id: {
      type: DataTypes.BIGINT.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },
    firstName: {
      type: DataTypes.STRING(80),
      allowNull: false,
      field: "first_name",
    },
    lastName: {
      type: DataTypes.STRING(80),
      allowNull: false,
      field: "last_name",
    },
    email: DataTypes.STRING(150),
    phone: DataTypes.STRING(30),
    taxNumber: {
      type: DataTypes.STRING(50),
      field: "tax_number",
    },
    shippingAddress: {
      type: DataTypes.TEXT,
      field: "shipping_address",
    },
    billingAddress: {
      type: DataTypes.TEXT,
      field: "billing_address",
    },
    status: {
      type: DataTypes.ENUM("ACTIVE", "INACTIVE"),
      allowNull: false,
      defaultValue: "ACTIVE",
    },
  },
  {
    sequelize,
    modelName: "Customer",
    tableName: "customers",
  },
);
