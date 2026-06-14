"use strict";

const crudResources = [
  "product-batches",
  "serialized-items",
  "purchase-orders",
  "sales-orders",
  "invoices",
  "stock-reservations",
];

const crudActions = ["read", "create", "update", "delete"];

const workflowPermissions = [
  ["inventory.read", "Read inventory"],
  ["inventory.adjust", "Adjust inventory"],
  ["inventory.receive", "Receive inventory"],
  ["inventory.reserve", "Reserve inventory"],
  ["inventory.transfer", "Transfer inventory"],
  ["inventory-transactions.read", "Read inventory transactions"],
  ["purchase-orders.receive", "Receive purchase orders"],
  ["sales-orders.confirm", "Confirm sales orders"],
  ["sales-orders.reserve-stock", "Reserve sales order stock"],
  ["sales-orders.release-stock", "Release sales order stock"],
  ["invoices.confirm", "Confirm invoices"],
  ["invoices.hold", "Hold invoices"],
  ["invoices.refund", "Refund invoices"],
  ["invoice-payments.create", "Create invoice payments"],
  ["reports.read", "Read reports"],
];

const permissions = [
  ...crudResources.flatMap((resource) =>
    crudActions.map((action) => [`${resource}.${action}`, `${action} ${resource}`]),
  ),
  ...workflowPermissions,
];

module.exports = {
  async up(queryInterface) {
    const now = new Date();

    await queryInterface.bulkInsert(
      "permissions",
      permissions.map(([name, description]) => ({
        name,
        description,
        created_at: now,
        updated_at: now,
      })),
      { ignoreDuplicates: true },
    );

    await queryInterface.sequelize.query(
      `
      INSERT IGNORE INTO role_permissions (role_id, permission_id, created_at, updated_at)
      SELECT roles.id, permissions.id, :now, :now
      FROM roles
      JOIN permissions ON permissions.name IN (:permissionNames)
      WHERE roles.name = 'admin'
      `,
      {
        replacements: {
          now,
          permissionNames: permissions.map(([name]) => name),
        },
      },
    );
  },

  async down(queryInterface) {
    await queryInterface.sequelize.query(
      `
      DELETE role_permissions FROM role_permissions
      JOIN roles ON roles.id = role_permissions.role_id
      JOIN permissions ON permissions.id = role_permissions.permission_id
      WHERE roles.name = 'admin'
        AND permissions.name IN (:permissionNames)
      `,
      {
        replacements: {
          permissionNames: permissions.map(([name]) => name),
        },
      },
    );

    await queryInterface.bulkDelete("permissions", {
      name: permissions.map(([name]) => name),
    });
  },
};
