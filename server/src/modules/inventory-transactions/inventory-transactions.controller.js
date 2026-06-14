import { listInventoryTransactions } from "./inventory-transactions.service.js";

export async function getInventoryTransactions(req, res) {
  res.json(await listInventoryTransactions(req.query));
}
