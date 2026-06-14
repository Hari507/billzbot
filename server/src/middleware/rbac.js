import { Permission, Role, User } from "../db/models/index.js";

export function requirePermission(permission) {
  return async (req, res, next) => {
    const user = await User.findOne({
      where: { id: req.user.id },
      attributes: ["id"],
      include: [
        {
          model: Role,
          as: "roles",
          attributes: ["id"],
          required: true,
          through: { attributes: [] },
          include: [
            {
              model: Permission,
              as: "permissions",
              attributes: ["id", "name"],
              where: { name: permission },
              required: true,
              through: { attributes: [] },
            },
          ],
        },
      ],
    });

    if (!user) {
      return res.status(403).json({ message: "Forbidden" });
    }

    next();
  };
}
