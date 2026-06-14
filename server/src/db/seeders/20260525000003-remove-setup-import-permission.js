"use strict";

const permissionName = "setup.database.import";

module.exports = {
  async up(queryInterface) {
    await queryInterface.sequelize.query(
      `
      DELETE role_permissions FROM role_permissions
      JOIN permissions ON permissions.id = role_permissions.permission_id
      WHERE permissions.name = :permissionName
      `,
      {
        replacements: { permissionName },
      },
    );

    await queryInterface.bulkDelete("permissions", {
      name: permissionName,
    });
  },

  async down() {
    // Raw SQL database imports are intentionally removed from production.
  },
};
