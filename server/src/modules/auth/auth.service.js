import bcrypt from "bcrypt";
import crypto from "node:crypto";
import jwt from "jsonwebtoken";
import { Permission, RefreshToken, Role, User } from "../../db/models/index.js";
import { HttpError } from "../../utils/http-error.js";

const accessTokenTtl = "15m";
const refreshTokenDays = 30;

function signAccessToken(user) {
  return jwt.sign({ userId: user.id, type: "access" }, process.env.JWT_SECRET, {
    expiresIn: accessTokenTtl,
  });
}

function createRefreshTokenValue() {
  return crypto.randomBytes(48).toString("base64url");
}

function hashRefreshToken(refreshToken) {
  return crypto.createHash("sha256").update(refreshToken).digest("hex");
}

function refreshExpiresAt() {
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + refreshTokenDays);
  return expiresAt;
}

async function issueRefreshToken(userId) {
  const refreshToken = createRefreshTokenValue();
  await RefreshToken.create({
    userId,
    tokenHash: hashRefreshToken(refreshToken),
    expiresAt: refreshExpiresAt(),
  });
  return refreshToken;
}

function toAuthResponse({ user, accessToken, refreshToken }) {
  return {
    accessToken,
    refreshToken,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      status: user.status,
    },
  };
}

export async function loginUser({ email, password }) {
  if (!email || !password) {
    throw new HttpError(400, "Email and password are required");
  }

  const user = await User.findOne({ where: { email } });

  if (!user) {
    throw new HttpError(401, "Invalid credentials");
  }

  const isValid = await bcrypt.compare(password, user.passwordHash);

  if (!isValid) {
    throw new HttpError(401, "Invalid credentials");
  }

  const accessToken = signAccessToken(user);
  const refreshToken = await issueRefreshToken(user.id);

  return toAuthResponse({ user, accessToken, refreshToken });
}

export async function refreshLogin({ refreshToken }) {
  if (!refreshToken) {
    throw new HttpError(400, "refreshToken is required");
  }

  const tokenRecord = await RefreshToken.findOne({
    where: { tokenHash: hashRefreshToken(refreshToken) },
    include: [
      {
        model: User,
        as: "user",
        attributes: ["id", "name", "email", "status"],
      },
    ],
  });

  if (
    !tokenRecord ||
    tokenRecord.revokedAt ||
    tokenRecord.expiresAt <= new Date() ||
    !tokenRecord.user
  ) {
    throw new HttpError(401, "Invalid refresh token");
  }

  await tokenRecord.update({ revokedAt: new Date() });

  const accessToken = signAccessToken(tokenRecord.user);
  const nextRefreshToken = await issueRefreshToken(tokenRecord.user.id);

  return toAuthResponse({
    user: tokenRecord.user,
    accessToken,
    refreshToken: nextRefreshToken,
  });
}

export async function logoutUser({ refreshToken }) {
  if (!refreshToken) {
    return;
  }

  await RefreshToken.update(
    { revokedAt: new Date() },
    {
      where: {
        tokenHash: hashRefreshToken(refreshToken),
        revokedAt: null,
      },
    },
  );
}

export async function getCurrentUserProfile(userId) {
  const user = await User.findByPk(userId, {
    attributes: ["id", "name", "email", "status"],
    include: [
      {
        model: Role,
        as: "roles",
        attributes: ["id", "name", "description"],
        through: { attributes: [] },
        include: [
          {
            model: Permission,
            as: "permissions",
            attributes: ["id", "name", "description"],
            through: { attributes: [] },
          },
        ],
      },
    ],
  });

  if (!user) {
    throw new HttpError(404, "User not found");
  }

  const roles = user.roles || [];
  const permissionMap = new Map();

  roles.forEach((role) => {
    (role.permissions || []).forEach((permission) => {
      permissionMap.set(permission.name, {
        id: permission.id,
        name: permission.name,
        description: permission.description,
      });
    });
  });

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    status: user.status,
    roles: roles.map((role) => ({
      id: role.id,
      name: role.name,
      description: role.description,
    })),
    permissions: [...permissionMap.values()].sort((a, b) =>
      a.name.localeCompare(b.name),
    ),
  };
}
