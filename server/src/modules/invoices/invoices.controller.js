import {
  addInvoiceItem,
  addInvoicePayment,
  confirmInvoice,
  createInvoice,
  deleteInvoice,
  getInvoice,
  holdInvoice,
  listInvoices,
  refundInvoice,
  updateInvoice,
} from "./invoices.service.js";

export async function getInvoices(req, res) {
  res.json(await listInvoices(req.query));
}

export async function getInvoiceById(req, res) {
  res.json(await getInvoice(req.params.id));
}

export async function postInvoice(req, res) {
  res.status(201).json(await createInvoice(req.body, req.user.id));
}

export async function putInvoice(req, res) {
  res.json(await updateInvoice(req.params.id, req.body));
}

export async function removeInvoice(req, res) {
  await deleteInvoice(req.params.id);
  res.status(204).send();
}

export async function postInvoiceItem(req, res) {
  res.status(201).json(await addInvoiceItem(req.params.id, req.body));
}

export async function postConfirmInvoice(req, res) {
  res.json(await confirmInvoice(req.params.id));
}

export async function postHoldInvoice(req, res) {
  res.json(await holdInvoice(req.params.id, req.body));
}

export async function postInvoicePayment(req, res) {
  res.status(201).json(await addInvoicePayment(req.params.id, req.body));
}

export async function postRefundInvoice(req, res) {
  res.json(await refundInvoice(req.params.id));
}
