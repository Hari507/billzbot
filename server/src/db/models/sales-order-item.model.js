import { DataTypes, Model } from "sequelize";
import { sequelize } from "../sequelize.js";

export class SalesOrderItem extends Model {}

SalesOrderItem.init(
  {
    id: { type: DataTypes.BIGINT.UNSIGNED, autoIncrement: true, primaryKey: true },
    salesOrderId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, field: "sales_order_id" },
    productId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, field: "product_id" },
    quantityOrdered: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, field: "quantity_ordered" },
    quantityShipped: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0, field: "quantity_shipped" },
    unitPrice: { type: DataTypes.DECIMAL(12, 2), allowNull: false, field: "unit_price" },
    discountAmount: { type: DataTypes.DECIMAL(12, 2), allowNull: false, defaultValue: 0, field: "discount_amount" },
    taxAmount: { type: DataTypes.DECIMAL(12, 2), allowNull: false, defaultValue: 0, field: "tax_amount" },
    lineTotal: { type: DataTypes.DECIMAL(14, 2), allowNull: false, field: "line_total" },
  },
  {
    sequelize,
    modelName: "SalesOrderItem",
    tableName: "sales_order_items",
    timestamps: false,
  },
);
