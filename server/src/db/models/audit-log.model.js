import { DataTypes, Model } from "sequelize";
import { sequelize } from "../sequelize.js";

export class AuditLog extends Model {}

AuditLog.init(
  {
    id: {
      type: DataTypes.BIGINT.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.INTEGER.UNSIGNED,
      field: "user_id",
    },
    action: {
      type: DataTypes.STRING(80),
      allowNull: false,
    },
    method: {
      type: DataTypes.STRING(10),
      allowNull: false,
    },
    path: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    statusCode: {
      type: DataTypes.INTEGER.UNSIGNED,
      field: "status_code",
    },
    ipAddress: {
      type: DataTypes.STRING(80),
      field: "ip_address",
    },
    userAgent: {
      type: DataTypes.STRING(255),
      field: "user_agent",
    },
    metadata: DataTypes.JSON,
  },
  {
    sequelize,
    modelName: "AuditLog",
    tableName: "audit_logs",
    timestamps: true,
    updatedAt: false,
  },
);
