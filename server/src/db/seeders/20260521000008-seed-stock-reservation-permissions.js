"use strict";

const permissions = ["read", "create", "update", "delete"].map((action) => [
  `stock-reservations.${action}`,
  `${action} stock reservations`,
]);

module.exports = {
  async up(queryInterface) {
    const now = new Date();
    await queryInterface.bulkInsert(
      "permissions",
      permissions.map(([name, description]) => ({ name, description, created_at: now, updated_at: now })),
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
      { replacements: { now, permissionNames: permissions.map(([name]) => name) } },
    );
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete("permissions", {
      name: permissions.map(([name]) => name),
    });
  },
};
