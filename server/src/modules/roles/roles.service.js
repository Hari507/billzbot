import { sequelize } from "../../db/sequelize.js";
import { Permission, Role } from "../../db/models/index.js";
import { HttpError } from "../../utils/http-error.js";
import {
  buildSearchWhere,
  paginatedResponse,
  parseListQuery,
} from "../../utils/pagination.js";

const roleInclude = [
  {
    model: Permission,
    as: "permissions",
    attributes: ["id", "name", "description"],
    through: { attributes: [] },
  },
];

function toRoleResponse(role) {
  return {
    id: role.id,
    name: role.name,
    description: role.description,
    permissions: (role.permissions || []).map((permission) => ({
      id: permission.id,
      name: permission.name,
      description: permission.description,
    })),
    created_at: role.createdAt,
  };
}

async function findPermissionsByIds(permissionIds, transaction) {
  if (!Array.isArray(permissionIds)) {
    throw new HttpError(400, "permissionIds must be an array");
  }

  if (permissionIds.length === 0) {
    return [];
  }

  const permissions = await Permission.findAll({
    where: { id: permissionIds },
    transaction,
  });

  if (permissions.length !== new Set(permissionIds).size) {
    throw new HttpError(400, "One or more permissionIds are invalid");
  }

  return permissions;
}

export async function listRoles(query = {}) {
  const { page, limit, offset, search } = parseListQuery(query);
  const { rows, count } = await Role.findAndCountAll({
    where: buildSearchWhere(search, ["name", "description"]),
    include: roleInclude,
    distinct: true,
    order: [["id", "DESC"]],
    limit,
    offset,
  });

  return paginatedResponse({
    rows: rows.map(toRoleResponse),
    count,
    page,
    limit,
    search,
  });
}

export async function createRole({ name, description = null, permissionIds = [] }) {
  if (!name) {
    throw new HttpError(400, "Role name is required");
  }

  return sequelize.transaction(async (transaction) => {
    const permissions = await findPermissionsByIds(permissionIds, transaction);
    const role = await Role.create({ name, description }, { transaction });

    await role.setPermissions(permissions, { transaction });
    await role.reload({ include: roleInclude, transaction });

    return toRoleResponse(role);
  });
}

export async function updateRole(id, { name, description, permissionIds }) {
  return sequelize.transaction(async (transaction) => {
    const role = await Role.findByPk(id, { transaction });

    if (!role) {
      throw new HttpError(404, "Role not found");
    }

    const updates = {};
    if (name !== undefined) updates.name = name;
    if (description !== undefined) updates.description = description;

    await role.update(updates, { transaction });

    if (permissionIds !== undefined) {
      const permissions = await findPermissionsByIds(permissionIds, transaction);
      await role.setPermissions(permissions, { transaction });
    }

    await role.reload({ include: roleInclude, transaction });

    return toRoleResponse(role);
  });
}

export async function deleteRole(id) {
  const role = await Role.findByPk(id);

  if (!role) {
    throw new HttpError(404, "Role not found");
  }

  if (role.name === "admin") {
    throw new HttpError(400, "The admin role cannot be deleted");
  }

  await role.destroy();
}
