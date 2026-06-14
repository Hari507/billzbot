import { DataTypes, Model } from "sequelize";
import { sequelize } from "../sequelize.js";

export class Invoice extends Model {}

Invoice.init(
  {
    id: { type: DataTypes.BIGINT.UNSIGNED, autoIncrement: true, primaryKey: true },
    invoiceNumber: { type: DataTypes.STRING(50), allowNull: false, unique: true, field: "invoice_number" },
    salesOrderId: { type: DataTypes.BIGINT.UNSIGNED, field: "sales_order_id" },
    customerId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, field: "customer_id" },
    invoiceDate: { type: DataTypes.DATE, allowNull: false, field: "invoice_date" },
    subTotal: { type: DataTypes.DECIMAL(14, 2), allowNull: false, defaultValue: 0, field: "sub_total" },
    discountId: { type: DataTypes.BIGINT.UNSIGNED, field: "discount_id" },
    discountAmount: { type: DataTypes.DECIMAL(14, 2), allowNull: false, defaultValue: 0, field: "discount_amount" },
    taxAmount: { type: DataTypes.DECIMAL(14, 2), allowNull: false, defaultValue: 0, field: "tax_amount" },
    roundOff: { type: DataTypes.DECIMAL(10, 2), allowNull: false, defaultValue: 0, field: "round_off" },
    grandTotal: { type: DataTypes.DECIMAL(14, 2), allowNull: false, defaultValue: 0, field: "grand_total" },
    amountPaid: { type: DataTypes.DECIMAL(14, 2), allowNull: false, defaultValue: 0, field: "amount_paid" },
    balanceDue: { type: DataTypes.DECIMAL(14, 2), field: "balance_due" },
    paymentStatus: {
      type: DataTypes.ENUM("HELD", "UNPAID", "PARTIAL", "PAID", "REFUNDED", "CANCELLED"),
      allowNull: false,
      defaultValue: "UNPAID",
      field: "payment_status",
    },
    holdNotes: { type: DataTypes.STRING(255), field: "hold_notes" },
    billedByUserId: { type: DataTypes.INTEGER.UNSIGNED, field: "billed_by_user_id" },
  },
  { sequelize, modelName: "Invoice", tableName: "invoices" },
);
