import { Permission } from "../../db/models/index.js";
import { HttpError } from "../../utils/http-error.js";
import {
  buildSearchWhere,
  paginatedResponse,
  parseListQuery,
} from "../../utils/pagination.js";

function toPermissionResponse(permission) {
  return {
    id: permission.id,
    name: permission.name,
    description: permission.description,
    created_at: permission.createdAt,
  };
}

export async function listPermissions(query = {}) {
  const { page, limit, offset, search } = parseListQuery(query);
  const { rows, count } = await Permission.findAndCountAll({
    where: buildSearchWhere(search, ["name", "description"]),
    order: [["id", "DESC"]],
    limit,
    offset,
  });

  return paginatedResponse({
    rows: rows.map(toPermissionResponse),
    count,
    page,
    limit,
    search,
  });
}

export async function createPermission({ name, description = null }) {
  if (!name) {
    throw new HttpError(400, "Permission name is required");
  }

  const permission = await Permission.create({ name, description });

  return toPermissionResponse(permission);
}

export async function updatePermission(id, { name, description }) {
  const permission = await Permission.findByPk(id);

  if (!permission) {
    throw new HttpError(404, "Permission not found");
  }

  const updates = {};
  if (name !== undefined) updates.name = name;
  if (description !== undefined) updates.description = description;

  await permission.update(updates);

  return toPermissionResponse(permission);
}

export async function deletePermission(id) {
  const deletedCount = await Permission.destroy({ where: { id } });

  if (!deletedCount) {
    throw new HttpError(404, "Permission not found");
  }
}
