import {
  cancelStockReservation,
  consumeStockReservation,
  getStockReservation,
  listStockReservations,
  releaseStockReservation,
} from "./stock-reservations.service.js";

export async function listStockReservationRecords(req, res) {
  res.json(await listStockReservations(req.query));
}

export async function getStockReservationRecord(req, res) {
  res.json(await getStockReservation(req.params.id));
}

export async function postReleaseStockReservation(req, res) {
  res.json(await releaseStockReservation(req.params.id, req.body));
}

export async function postConsumeStockReservation(req, res) {
  res.json(await consumeStockReservation(req.params.id, req.body));
}

export async function postCancelStockReservation(req, res) {
  res.json(await cancelStockReservation(req.params.id, req.body));
}
