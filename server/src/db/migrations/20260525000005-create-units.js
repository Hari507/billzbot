"use strict";

async function tableExists(queryInterface, tableName) {
  const tables = await queryInterface.showAllTables();
  return tables.map((table) => (typeof table === "string" ? table : table.tableName)).includes(tableName);
}

async function columnExists(queryInterface, tableName, columnName) {
  const table = await queryInterface.describeTable(tableName);
  return Boolean(table[columnName]);
}

module.exports = {
  async up(queryInterface, Sequelize) {
    if (!(await tableExists(queryInterface, "units"))) {
      await queryInterface.createTable("units", {
        id: {
          type: Sequelize.BIGINT.UNSIGNED,
          autoIncrement: true,
          primaryKey: true,
        },
        name: {
          type: Sequelize.STRING(80),
          allowNull: false,
          unique: true,
        },
        code: {
          type: Sequelize.STRING(30),
          allowNull: false,
          unique: true,
        },
        description: Sequelize.TEXT,
        is_active: {
          type: Sequelize.BOOLEAN,
          allowNull: false,
          defaultValue: true,
        },
        created_at: {
          type: Sequelize.DATE,
          allowNull: false,
          defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
        },
        updated_at: {
          type: Sequelize.DATE,
          allowNull: false,
          defaultValue: Sequelize.literal("CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP"),
        },
      });
    }

    if (!(await columnExists(queryInterface, "products", "unit_id"))) {
      await queryInterface.addColumn("products", "unit_id", {
        type: Sequelize.BIGINT.UNSIGNED,
        allowNull: true,
        after: "brand_id",
      });

      await queryInterface.addIndex("products", ["unit_id"], {
        name: "idx_products_unit_id",
      });

      await queryInterface.addConstraint("products", {
        fields: ["unit_id"],
        type: "foreign key",
        name: "fk_products_unit",
        references: {
          table: "units",
          field: "id",
        },
        onDelete: "SET NULL",
        onUpdate: "CASCADE",
      });
    }
  },

  async down(queryInterface) {
    if (await columnExists(queryInterface, "products", "unit_id")) {
      await queryInterface.removeConstraint("products", "fk_products_unit").catch(() => {});
      await queryInterface.removeIndex("products", "idx_products_unit_id").catch(() => {});
      await queryInterface.removeColumn("products", "unit_id");
    }

    if (await tableExists(queryInterface, "units")) {
      await queryInterface.dropTable("units");
    }
  },
};
