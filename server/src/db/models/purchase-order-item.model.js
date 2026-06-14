import { DataTypes, Model } from "sequelize";
import { sequelize } from "../sequelize.js";

export class PurchaseOrderItem extends Model {}

PurchaseOrderItem.init(
  {
    id: { type: DataTypes.BIGINT.UNSIGNED, autoIncrement: true, primaryKey: true },
    purchaseOrderId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, field: "purchase_order_id" },
    productId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, field: "product_id" },
    quantityOrdered: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, field: "quantity_ordered" },
    quantityReceived: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      defaultValue: 0,
      field: "quantity_received",
    },
    unitCost: { type: DataTypes.DECIMAL(12, 2), allowNull: false, field: "unit_cost" },
    lineTotal: { type: DataTypes.DECIMAL(14, 2), allowNull: false, field: "line_total" },
  },
  {
    sequelize,
    modelName: "PurchaseOrderItem",
    tableName: "purchase_order_items",
    timestamps: false,
  },
);
