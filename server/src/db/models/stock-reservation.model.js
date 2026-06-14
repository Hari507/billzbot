import { DataTypes, Model } from "sequelize";
import { sequelize } from "../sequelize.js";

export class StockReservation extends Model {}

StockReservation.init(
  {
    id: { type: DataTypes.BIGINT.UNSIGNED, autoIncrement: true, primaryKey: true },
    salesOrderItemId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, field: "sales_order_item_id" },
    productId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, field: "product_id" },
    warehouseId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, field: "warehouse_id" },
    batchId: { type: DataTypes.BIGINT.UNSIGNED, field: "batch_id" },
    serialId: { type: DataTypes.BIGINT.UNSIGNED, field: "serial_id" },
    quantityReserved: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, field: "quantity_reserved" },
    status: {
      type: DataTypes.ENUM("ACTIVE", "RELEASED", "CONSUMED"),
      allowNull: false,
      defaultValue: "ACTIVE",
    },
  },
  { sequelize, modelName: "StockReservation", tableName: "stock_reservations" },
);
