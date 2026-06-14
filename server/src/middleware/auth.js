import jwt from "jsonwebtoken";
import { User } from "../db/models/index.js";

export async function requireAuth(req, res, next) {
  const header = req.headers.authorization;
  const token = header?.replace("Bearer ", "");

  if (!token) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);

    if (payload.type && payload.type !== "access") {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const user = await User.findByPk(payload.userId, {
      attributes: ["id", "name", "email", "status"],
    });

    if (!user) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    req.user = user;
    next();
  } catch {
    res.status(401).json({ message: "Unauthorized" });
  }
}
