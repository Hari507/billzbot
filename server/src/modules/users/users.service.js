import bcrypt from "bcrypt";
import { sequelize } from "../../db/sequelize.js";
import { Role, User, UserRole } from "../../db/models/index.js";
import { HttpError } from "../../utils/http-error.js";
import { isMainAdminEmail } from "../../utils/main-admin.js";
import {
  buildSearchWhere,
  paginatedResponse,
  parseListQuery,
} from "../../utils/pagination.js";

function toUserResponse(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    status: user.status,
    isProtected: isMainAdminEmail(user.email),
    roles: (user.roles || []).map((role) => ({
      id: role.id,
      name: role.name,
      description: role.description,
    })),
    created_at: user.createdAt,
  };
}

export async function listUsers(query = {}) {
  const { page, limit, offset, search } = parseListQuery(query);
  const { rows, count } = await User.findAndCountAll({
    attributes: ["id", "name", "email", "status", "createdAt"],
    where: buildSearchWhere(search, ["name", "email", "status"]),
    include: [
      {
        model: Role,
        as: "roles",
        attributes: ["id", "name", "description"],
        through: { attributes: [] },
      },
    ],
    distinct: true,
    order: [["id", "DESC"]],
    limit,
    offset,
  });

  return paginatedResponse({
    rows: rows.map(toUserResponse),
    count,
    page,
    limit,
    search,
  });
}

export async function createUser({ name, email, password, status = "active", roleId }) {
  if (!name || !email || !password) {
    throw new HttpError(400, "Name, email and password are required");
  }

  return sequelize.transaction(async (transaction) => {
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create(
      { name, email, passwordHash, status },
      { transaction },
    );

    if (roleId) {
      await UserRole.create(
        { userId: user.id, roleId },
        { transaction },
      );
    }

    await user.reload({
      include: [
        {
          model: Role,
          as: "roles",
          attributes: ["id", "name", "description"],
          through: { attributes: [] },
        },
      ],
      transaction,
    });

    return toUserResponse(user);
  });
}

export async function updateUser(id, { name, email, status, roleId }) {
  return sequelize.transaction(async (transaction) => {
    const user = await User.findByPk(id, { transaction });

    if (!user) {
      throw new HttpError(404, "User not found");
    }

    if (isMainAdminEmail(user.email)) {
      throw new HttpError(403, "Protected admin user cannot be edited");
    }

    const updates = {};
    if (name !== undefined) updates.name = name;
    if (email !== undefined) updates.email = email;
    if (status !== undefined) updates.status = status;

    await user.update(updates, { transaction });

    if (roleId !== undefined) {
      if (roleId === null || roleId === "") {
        await user.setRoles([], { transaction });
      } else {
        const role = await Role.findByPk(roleId, { transaction });

        if (!role) {
          throw new HttpError(400, "roleId is invalid");
        }

        await user.setRoles([role], { transaction });
      }
    }

    await user.reload({
      include: [
        {
          model: Role,
          as: "roles",
          attributes: ["id", "name", "description"],
          through: { attributes: [] },
        },
      ],
      transaction,
    });

    return toUserResponse(user);
  });
}

export async function deleteUser(id) {
  const user = await User.findByPk(id);

  if (!user) {
    throw new HttpError(404, "User not found");
  }

  if (isMainAdminEmail(user.email)) {
    throw new HttpError(403, "Protected admin user cannot be deleted");
  }

  await user.destroy();
}
