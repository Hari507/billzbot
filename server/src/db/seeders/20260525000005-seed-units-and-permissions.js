"use strict";

const units = [
  ["PIECE", "Piece"],
  ["BOX", "Box"],
  ["PACKET", "Packet"],
  ["KG", "Kilogram"],
  ["GRAM", "Gram"],
  ["LITER", "Liter"],
  ["ML", "Milliliter"],
  ["METER", "Meter"],
  ["PAIR", "Pair"],
  ["DOZEN", "Dozen"],
];

const permissions = ["read", "create", "update", "delete"].map((action) => [
  `units.${action}`,
  `${action[0].toUpperCase()}${action.slice(1)} units`,
]);

module.exports = {
  async up(queryInterface) {
    const now = new Date();

    await queryInterface.bulkInsert(
      "units",
      units.map(([code, name]) => ({
        code,
        name,
        description: `${name} unit`,
        is_active: true,
        created_at: now,
        updated_at: now,
      })),
      {
        ignoreDuplicates: true,
      },
    );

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

    await queryInterface.bulkDelete("units", {
      code: units.map(([code]) => code),
    });
  },
};
