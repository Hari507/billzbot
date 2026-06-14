"use strict";

const bcrypt = require("bcrypt");

module.exports = {
  async up(queryInterface) {
    const name = process.env.ADMIN_NAME || "Admin";
    const email = process.env.ADMIN_EMAIL;
    const password = process.env.ADMIN_PASSWORD;

    if (!email || !password) {
      console.log("Skipping admin user seed: ADMIN_EMAIL and ADMIN_PASSWORD are required.");
      return;
    }

    const now = new Date();
    const passwordHash = await bcrypt.hash(password, 10);

    await queryInterface.sequelize.query(
      `
      INSERT INTO users (name, email, password_hash, status, created_at, updated_at)
      VALUES (:name, :email, :passwordHash, 'active', :now, :now)
      ON DUPLICATE KEY UPDATE
        name = VALUES(name),
        status = VALUES(status),
        updated_at = VALUES(updated_at)
      `,
      {
        replacements: {
          name,
          email,
          passwordHash,
          now,
        },
      },
    );

    await queryInterface.sequelize.query(
      `
      INSERT IGNORE INTO user_roles (user_id, role_id, created_at, updated_at)
      SELECT users.id, roles.id, :now, :now
      FROM users
      JOIN roles ON roles.name = 'admin'
      WHERE users.email = :email
      `,
      {
        replacements: {
          email,
          now,
        },
      },
    );
  },

  async down(queryInterface) {
    const email = process.env.ADMIN_EMAIL;

    if (!email) {
      return;
    }

    await queryInterface.sequelize.query(
      `
      DELETE user_roles FROM user_roles
      JOIN users ON users.id = user_roles.user_id
      WHERE users.email = :email
      `,
      {
        replacements: { email },
      },
    );

    await queryInterface.bulkDelete("users", { email });
  },
};
