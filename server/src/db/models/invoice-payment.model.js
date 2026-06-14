import { DataTypes, Model } from "sequelize";
import { sequelize } from "../sequelize.js";

export class InvoicePayment extends Model {}

InvoicePayment.init(
  {
    id: { type: DataTypes.BIGINT.UNSIGNED, autoIncrement: true, primaryKey: true },
    invoiceId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, field: "invoice_id" },
    paymentMethod: {
      type: DataTypes.ENUM("CASH", "CREDIT_CARD", "DEBIT_CARD", "UPI", "STORE_CREDIT", "NET_BANKING", "CHEQUE"),
      allowNull: false,
      field: "payment_method",
    },
    amountPaid: { type: DataTypes.DECIMAL(14, 2), allowNull: false, field: "amount_paid" },
    transactionReference: { type: DataTypes.STRING(120), field: "transaction_reference" },
    paymentDate: { type: DataTypes.DATE, allowNull: false, field: "payment_date" },
  },
  { sequelize, modelName: "InvoicePayment", tableName: "invoice_payments", timestamps: true, updatedAt: false },
);
