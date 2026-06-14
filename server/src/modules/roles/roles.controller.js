import {
  createRole,
  deleteRole,
  listRoles,
  updateRole,
} from "./roles.service.js";

export async function getRoles(req, res) {
  const roles = await listRoles(req.query);
  res.json(roles);
}

export async function postRole(req, res) {
  const role = await createRole(req.body);
  res.status(201).json(role);
}

export async function putRole(req, res) {
  const role = await updateRole(req.params.id, req.body);
  res.json(role);
}

export async function removeRole(req, res) {
  await deleteRole(req.params.id);
  res.status(204).send();
}
