import {
  addPurchaseOrderItem,
  createPurchaseOrder,
  deletePurchaseOrder,
  getPurchaseOrder,
  listPurchaseOrders,
  receivePurchaseOrder,
  updatePurchaseOrder,
} from "./purchase-orders.service.js";

export async function getPurchaseOrders(req, res) {
  res.json(await listPurchaseOrders(req.query));
}

export async function getPurchaseOrderById(req, res) {
  res.json(await getPurchaseOrder(req.params.id));
}

export async function postPurchaseOrder(req, res) {
  res.status(201).json(await createPurchaseOrder(req.body));
}

export async function putPurchaseOrder(req, res) {
  res.json(await updatePurchaseOrder(req.params.id, req.body));
}

export async function removePurchaseOrder(req, res) {
  await deletePurchaseOrder(req.params.id);
  res.status(204).send();
}

export async function postPurchaseOrderItem(req, res) {
  res.status(201).json(await addPurchaseOrderItem(req.params.id, req.body));
}

export async function postReceivePurchaseOrder(req, res) {
  res.json(await receivePurchaseOrder(req.params.id, req.body));
}
