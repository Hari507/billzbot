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
    if (!(await tableExists(queryInterface, "brands"))) {
      await queryInterface.createTable("brands", {
        id: {
          type: Sequelize.BIGINT.UNSIGNED,
          autoIncrement: true,
          primaryKey: true,
        },
        name: {
          type: Sequelize.STRING(120),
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

    if (!(await columnExists(queryInterface, "products", "brand_id"))) {
      await queryInterface.addColumn("products", "brand_id", {
        type: Sequelize.BIGINT.UNSIGNED,
        allowNull: true,
        after: "category_id",
      });

      await queryInterface.addIndex("products", ["brand_id"], {
        name: "idx_products_brand_id",
      });

      await queryInterface.addConstraint("products", {
        fields: ["brand_id"],
        type: "foreign key",
        name: "fk_products_brand",
        references: {
          table: "brands",
          field: "id",
        },
        onDelete: "SET NULL",
        onUpdate: "CASCADE",
      });
    }
  },

  async down(queryInterface) {
    if (await columnExists(queryInterface, "products", "brand_id")) {
      await queryInterface.removeConstraint("products", "fk_products_brand").catch(() => {});
      await queryInterface.removeIndex("products", "idx_products_brand_id").catch(() => {});
      await queryInterface.removeColumn("products", "brand_id");
    }

    if (await tableExists(queryInterface, "brands")) {
      await queryInterface.dropTable("brands");
    }
  },
};
