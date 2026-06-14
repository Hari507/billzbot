"use strict";

module.exports = {
  async up(queryInterface) {
    const now = new Date();

    await queryInterface.sequelize.query(
      `
      INSERT IGNORE INTO role_permissions (role_id, permission_id, created_at, updated_at)
      SELECT roles.id, permissions.id, :now, :now
      FROM roles
      CROSS JOIN permissions
      WHERE roles.name = 'admin'
      `,
      { replacements: { now } },
    );
  },

  async down() {
    // Intentionally keep admin permissions. Other seeders own their specific rollback.
  },
};
