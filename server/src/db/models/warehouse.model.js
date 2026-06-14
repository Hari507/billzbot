import { DataTypes, Model } from "sequelize";
import { sequelize } from "../sequelize.js";

export class Warehouse extends Model {}

Warehouse.init(
  {
    id: {
      type: DataTypes.BIGINT.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },
    code: {
      type: DataTypes.STRING(30),
      allowNull: false,
      unique: true,
    },
    name: {
      type: DataTypes.STRING(120),
      allowNull: false,
      unique: true,
    },
    location: DataTypes.STRING(255),
    isActive: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
      field: "is_active",
    },
  },
  {
    sequelize,
    modelName: "Warehouse",
    tableName: "warehouses",
  },
);
