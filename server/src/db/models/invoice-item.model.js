import { DataTypes, Model } from "sequelize";
import { sequelize } from "../sequelize.js";

export class InvoiceItem extends Model {}

InvoiceItem.init(
  {
    id: { type: DataTypes.BIGINT.UNSIGNED, autoIncrement: true, primaryKey: true },
    invoiceId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, field: "invoice_id" },
    productId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, field: "product_id" },
    warehouseId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, field: "warehouse_id" },
    batchId: { type: DataTypes.BIGINT.UNSIGNED, field: "batch_id" },
    serialId: { type: DataTypes.BIGINT.UNSIGNED, field: "serial_id" },
    quantity: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    mrp: { type: DataTypes.DECIMAL(12, 2), allowNull: false },
    unitPrice: { type: DataTypes.DECIMAL(12, 2), allowNull: false, field: "unit_price" },
    discountType: {
      type: DataTypes.ENUM("NONE", "PERCENTAGE", "FLAT"),
      allowNull: false,
      defaultValue: "NONE",
      field: "discount_type",
    },
    discountValue: { type: DataTypes.DECIMAL(12, 2), allowNull: false, defaultValue: 0, field: "discount_value" },
    calculatedDiscountAmount: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
      defaultValue: 0,
      field: "calculated_discount_amount",
    },
    taxableAmount: { type: DataTypes.DECIMAL(14, 2), allowNull: false, defaultValue: 0, field: "taxable_amount" },
    taxRate: { type: DataTypes.DECIMAL(5, 2), allowNull: false, defaultValue: 0, field: "tax_rate" },
    taxAmount: { type: DataTypes.DECIMAL(12, 2), allowNull: false, defaultValue: 0, field: "tax_amount" },
    lineTotal: { type: DataTypes.DECIMAL(14, 2), allowNull: false, field: "line_total" },
  },
  { sequelize, modelName: "InvoiceItem", tableName: "invoice_items", timestamps: false },
);
