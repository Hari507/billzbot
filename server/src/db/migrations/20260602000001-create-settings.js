"use strict";

const permissions = [
  ["settings.read", "Read settings"],
  ["settings.update", "Update settings"],
];

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("settings", {
      id: {
        type: Sequelize.BIGINT.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
      },
      key: {
        type: Sequelize.STRING(80),
        allowNull: false,
        unique: true,
      },
      business_details: {
        type: Sequelize.JSON,
        allowNull: false,
      },
      bill_format: {
        type: Sequelize.JSON,
        allowNull: false,
      },
      bill_number: {
        type: Sequelize.JSON,
        allowNull: false,
      },
      payment: {
        type: Sequelize.JSON,
        allowNull: false,
      },
      footer: {
        type: Sequelize.JSON,
        allowNull: false,
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
      },
    });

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

    await queryInterface.dropTable("settings");
  },
};
