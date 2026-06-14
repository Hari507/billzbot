"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    const table = await queryInterface.describeTable("invoices");

    if (!table.billed_by_user_id) {
      await queryInterface.addColumn("invoices", "billed_by_user_id", {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: true,
        references: {
          model: "users",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "SET NULL",
        after: "hold_notes",
      });
    }

    const indexes = await queryInterface.showIndex("invoices");
    const hasBilledByUserIndex = indexes.some(
      (index) => index.name === "idx_invoices_billed_by_user",
    );

    if (!hasBilledByUserIndex) {
      await queryInterface.addIndex("invoices", ["billed_by_user_id"], {
        name: "idx_invoices_billed_by_user",
      });
    }
  },

  async down(queryInterface) {
    const indexes = await queryInterface.showIndex("invoices");
    const hasBilledByUserIndex = indexes.some(
      (index) => index.name === "idx_invoices_billed_by_user",
    );

    if (hasBilledByUserIndex) {
      await queryInterface.removeIndex("invoices", "idx_invoices_billed_by_user");
    }

    const table = await queryInterface.describeTable("invoices");

    if (table.billed_by_user_id) {
      await queryInterface.removeColumn("invoices", "billed_by_user_id");
    }
  },
};
