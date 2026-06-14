"use strict";

const resources = [
  ["suppliers", "suppliers"],
  ["customers", "customers"],
  ["categories", "categories"],
  ["warehouses", "warehouses"],
  ["discounts", "discounts"],
  ["products", "products"],
];

const actions = [
  ["read", "Read"],
  ["create", "Create"],
  ["update", "Update"],
  ["delete", "Delete"],
];

const permissions = resources.flatMap(([resource, label]) =>
  actions.map(([action, actionLabel]) => [
    `${resource}.${action}`,
    `${actionLabel} ${label}`,
  ]),
);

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
      {
        ignoreDuplicates: true,
      },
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
