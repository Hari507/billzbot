import { DataTypes, Model } from "sequelize";
import { sequelize } from "../sequelize.js";

export class Category extends Model {}

Category.init(
  {
    id: {
      type: DataTypes.BIGINT.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },
    parentId: {
      type: DataTypes.BIGINT.UNSIGNED,
      field: "parent_id",
    },
    name: {
      type: DataTypes.STRING(80),
      allowNull: false,
    },
    description: DataTypes.TEXT,
    isActive: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
      field: "is_active",
    },
  },
  {
    sequelize,
    modelName: "Category",
    tableName: "categories",
  },
);
