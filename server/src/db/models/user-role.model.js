import { DataTypes, Model } from "sequelize";
import { sequelize } from "../sequelize.js";

export class UserRole extends Model {}

UserRole.init(
  {
    userId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      primaryKey: true,
      field: "user_id",
    },
    roleId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      primaryKey: true,
      field: "role_id",
    },
  },
  {
    sequelize,
    modelName: "UserRole",
    tableName: "user_roles",
  },
);
