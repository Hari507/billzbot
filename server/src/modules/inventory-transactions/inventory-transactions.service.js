import { InventoryTransaction, Product, Warehouse } from "../../db/models/index.js";
import {
  buildSearchWhere,
  paginatedResponse,
  parseListQuery,
} from "../../utils/pagination.js";

export async function listInventoryTransactions(query = {}) {
  const { page, limit, offset, search } = parseListQuery(query);
  const { rows, count } = await InventoryTransaction.findAndCountAll({
    where: buildSearchWhere(search, [
      "transactionType",
      "sourceType",
      "notes",
      "$product.sku$",
      "$product.name$",
      "$warehouse.code$",
      "$warehouse.name$",
    ]),
    include: [
      { model: Product, as: "product", attributes: ["id", "sku", "name"], required: false },
      { model: Warehouse, as: "warehouse", attributes: ["id", "code", "name"], required: false },
    ],
    distinct: true,
    subQuery: false,
    order: [["id", "DESC"]],
    limit,
    offset,
  });

  return paginatedResponse({ rows, count, page, limit, search });
}
