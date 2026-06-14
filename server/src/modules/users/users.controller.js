import {
  createUser,
  deleteUser,
  listUsers,
  updateUser,
} from "./users.service.js";

export async function getUsers(req, res) {
  const users = await listUsers(req.query);
  res.json(users);
}

export async function postUser(req, res) {
  const user = await createUser(req.body);
  res.status(201).json(user);
}

export async function putUser(req, res) {
  const user = await updateUser(req.params.id, req.body);
  res.json(user);
}

export async function removeUser(req, res) {
  await deleteUser(req.params.id);
  res.status(204).send();
}
