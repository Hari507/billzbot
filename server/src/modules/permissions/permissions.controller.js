import {
  createPermission,
  deletePermission,
  listPermissions,
  updatePermission,
} from "./permissions.service.js";

export async function getPermissions(req, res) {
  const permissions = await listPermissions(req.query);
  res.json(permissions);
}

export async function postPermission(req, res) {
  const permission = await createPermission(req.body);
  res.status(201).json(permission);
}

export async function putPermission(req, res) {
  const permission = await updatePermission(req.params.id, req.body);
  res.json(permission);
}

export async function removePermission(req, res) {
  await deletePermission(req.params.id);
  res.status(204).send();
}
