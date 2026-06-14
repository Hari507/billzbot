import { DataTypes, Model } from "sequelize";
import { sequelize } from "../sequelize.js";

export class SalesOrder extends Model {}

SalesOrder.init(
  {
    id: { type: DataTypes.BIGINT.UNSIGNED, autoIncrement: true, primaryKey: true },
    customerId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, field: "customer_id" },
    orderNumber: { type: DataTypes.STRING(50), allowNull: false, unique: true, field: "order_number" },
    orderDate: { type: DataTypes.DATE, allowNull: false, field: "order_date" },
    status: {
      type: DataTypes.ENUM("DRAFT", "CONFIRMED", "PARTIALLY_SHIPPED", "SHIPPED", "DELIVERED", "CANCELLED"),
      allowNull: false,
      defaultValue: "DRAFT",
    },
    subTotal: { type: DataTypes.DECIMAL(14, 2), allowNull: false, defaultValue: 0, field: "sub_total" },
    discountAmount: { type: DataTypes.DECIMAL(14, 2), allowNull: false, defaultValue: 0, field: "discount_amount" },
    taxAmount: { type: DataTypes.DECIMAL(14, 2), allowNull: false, defaultValue: 0, field: "tax_amount" },
    grandTotal: { type: DataTypes.DECIMAL(14, 2), allowNull: false, defaultValue: 0, field: "grand_total" },
  },
  { sequelize, modelName: "SalesOrder", tableName: "sales_orders" },
);
