import {
  addSalesOrderItem,
  confirmSalesOrder,
  createSalesOrder,
  deleteSalesOrder,
  getSalesOrder,
  listSalesOrders,
  releaseSalesOrderStock,
  reserveSalesOrderStock,
  updateSalesOrder,
} from "./sales-orders.service.js";

export async function getSalesOrders(req, res) {
  res.json(await listSalesOrders(req.query));
}

export async function getSalesOrderById(req, res) {
  res.json(await getSalesOrder(req.params.id));
}

export async function postSalesOrder(req, res) {
  res.status(201).json(await createSalesOrder(req.body));
}

export async function putSalesOrder(req, res) {
  res.json(await updateSalesOrder(req.params.id, req.body));
}

export async function removeSalesOrder(req, res) {
  await deleteSalesOrder(req.params.id);
  res.status(204).send();
}

export async function postSalesOrderItem(req, res) {
  res.status(201).json(await addSalesOrderItem(req.params.id, req.body));
}

export async function postConfirmSalesOrder(req, res) {
  res.json(await confirmSalesOrder(req.params.id));
}

export async function postReserveSalesOrder(req, res) {
  res.json(await reserveSalesOrderStock(req.params.id, req.body));
}

export async function postReleaseSalesOrder(req, res) {
  res.json(await releaseSalesOrderStock(req.params.id));
}
