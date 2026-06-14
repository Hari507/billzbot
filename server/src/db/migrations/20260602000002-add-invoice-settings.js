"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn("settings", "invoice_format", {
      type: Sequelize.JSON,
      allowNull: true,
    });
    await queryInterface.addColumn("settings", "invoice_number", {
      type: Sequelize.JSON,
      allowNull: true,
    });

    await queryInterface.sequelize.query(
      `
      UPDATE settings
      SET invoice_format = JSON_OBJECT(
            'showLogo', true,
            'showCustomerName', true,
            'showCustomerPhone', true,
            'showSku', true,
            'showHsnCode', true,
            'showTaxBreakup', true,
            'showDiscount', true,
            'showPaymentMethod', true,
            'showPaidAmount', true,
            'showBalanceAmount', true
          ),
          invoice_number = JSON_OBJECT(
            'prefix', 'INV',
            'startingNumber', 1,
            'resetNumbering', 'YEARLY'
          )
      WHERE invoice_format IS NULL OR invoice_number IS NULL
      `,
    );
  },

  async down(queryInterface) {
    await queryInterface.removeColumn("settings", "invoice_number");
    await queryInterface.removeColumn("settings", "invoice_format");
  },
};
