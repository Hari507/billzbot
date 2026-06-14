import { DataTypes, Model } from "sequelize";
import { sequelize } from "../sequelize.js";

export class RolePermission extends Model {}

RolePermission.init(
  {
    roleId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      primaryKey: true,
      field: "role_id",
    },
    permissionId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      primaryKey: true,
      field: "permission_id",
    },
  },
  {
    sequelize,
    modelName: "RolePermission",
    tableName: "role_permissions",
  },
);
