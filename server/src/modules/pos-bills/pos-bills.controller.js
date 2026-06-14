import {
  cancelExistingPosBill,
  cancelPosBillDraft,
  createPosBill,
  discardHeldPosBill,
  holdPosBill,
  listHeldPosBills,
  listPosBills,
} from "./pos-bills.service.js";

export async function getPosBills(req, res) {
  res.json(await listPosBills());
}

export async function getHeldPosBills(req, res) {
  res.json(await listHeldPosBills());
}

export async function postPosBill(req, res) {
  res.status(201).json(await createPosBill(req.body, req.user.id));
}

export async function postCancelPosBillDraft(req, res) {
  res.status(201).json(await cancelPosBillDraft(req.body, req.user.id));
}

export async function postCancelPosBill(req, res) {
  res.json(await cancelExistingPosBill(req.params.id));
}

export async function postHoldPosBill(req, res) {
  res.status(201).json(await holdPosBill(req.body, req.user.id));
}

export async function removeHeldPosBill(req, res) {
  await discardHeldPosBill(req.params.id);
  res.status(204).send();
}
