import { Op } from "sequelize";
import { Invoice } from "../db/models/index.js";
import { getSettings } from "../modules/settings/settings.service.js";

export function padNumber(value) {
  return String(value).padStart(6, "0");
}

export function periodPrefix(prefix, resetNumbering, date = new Date()) {
  const year = String(date.getFullYear());
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  if (resetNumbering === "DAILY") return `${prefix}-${year}${month}${day}`;
  if (resetNumbering === "MONTHLY") return `${prefix}-${year}${month}`;
  if (resetNumbering === "YEARLY") return `${prefix}-${year}`;
  return prefix;
}

async function nextBillNumber({ date = new Date(), type = "bill", transaction } = {}) {
  const settings = await getSettings();
  const config = type === "invoice" ? settings.invoiceNumber : settings.billNumber;
  const { prefix, resetNumbering, startingNumber } = config;
  const billPrefix = periodPrefix(prefix, resetNumbering, date);
  const invoices = await Invoice.findAll({
    attributes: ["invoiceNumber"],
    where: {
      invoiceNumber: {
        [Op.like]: `${billPrefix}-%`,
      },
    },
    order: [["id", "DESC"]],
    limit: 100,
    transaction,
  });

  const currentMax = invoices.reduce((max, invoice) => {
    const suffix = String(invoice.invoiceNumber || "").split("-").at(-1);
    const number = Number(suffix);
    return Number.isInteger(number) ? Math.max(max, number) : max;
  }, Number(startingNumber) - 1);

  return `${billPrefix}-${padNumber(currentMax + 1)}`;
}

export async function previewBillNumber(options = {}) {
  return nextBillNumber(options);
}

export async function generateBillNumber({
  date = new Date(),
  type = "bill",
  transaction,
} = {}) {
  return nextBillNumber({ date, type, transaction });
}
