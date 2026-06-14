import { DataTypes, Model } from "sequelize";
import { sequelize } from "../sequelize.js";

export class PurchaseOrder extends Model {}

PurchaseOrder.init(
  {
    id: { type: DataTypes.BIGINT.UNSIGNED, autoIncrement: true, primaryKey: true },
    supplierId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, field: "supplier_id" },
    orderNumber: { type: DataTypes.STRING(50), allowNull: false, unique: true, field: "order_number" },
    orderDate: { type: DataTypes.DATE, allowNull: false, field: "order_date" },
    expectedDate: { type: DataTypes.DATEONLY, field: "expected_date" },
    status: {
      type: DataTypes.ENUM("DRAFT", "ORDERED", "PARTIALLY_RECEIVED", "RECEIVED", "CANCELLED"),
      allowNull: false,
      defaultValue: "DRAFT",
    },
    totalAmount: { type: DataTypes.DECIMAL(14, 2), allowNull: false, defaultValue: 0, field: "total_amount" },
  },
  { sequelize, modelName: "PurchaseOrder", tableName: "purchase_orders" },
);
