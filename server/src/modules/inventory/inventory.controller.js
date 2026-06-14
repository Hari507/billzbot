import {
  adjustStock,
  consumeStock,
  listInventory,
  receiveStock,
  releaseStock,
  reserveStock,
  transferStock,
} from "./inventory.service.js";

export async function getInventory(req, res) {
  res.json(await listInventory(req.query));
}

export async function postAdjustment(req, res) {
  res.status(201).json(await adjustStock(req.body));
}

export async function postReceive(req, res) {
  res.status(201).json(await receiveStock({ ...req.body, sourceType: "MANUAL" }));
}

export async function postReserve(req, res) {
  res.status(201).json(await reserveStock(req.body));
}

export async function postRelease(req, res) {
  res.status(201).json(await releaseStock(req.body));
}

export async function postConsume(req, res) {
  res.status(201).json(await consumeStock(req.body));
}

export async function postTransfer(req, res) {
  res.status(201).json(await transferStock(req.body));
}
