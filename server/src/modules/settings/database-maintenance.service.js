import bcrypt from "bcrypt";
import { DatabaseError } from "sequelize";
import { sequelize } from "../../db/sequelize.js";
import { Permission, Role, User, UserRole } from "../../db/models/index.js";
import { HttpError } from "../../utils/http-error.js";
import { getMainAdminEmail } from "../../utils/main-admin.js";

const backupTables = [
  "users",
  "roles",
  "permissions",
  "user_roles",
  "role_permissions",
  "settings",
  "brands",
  "categories",
  "units",
  "products",
  "product_batches",
  "warehouses",
  "inventory",
  "inventory_transactions",
  "serialized_items",
  "suppliers",
  "purchase_orders",
  "purchase_order_items",
  "customers",
  "sales_orders",
  "sales_order_items",
  "stock_reservations",
  "invoices",
  "invoice_items",
  "invoice_payments",
  "discounts",
  "audit_logs",
  "refresh_tokens",
];

const resetTables = [
  "invoice_payments",
  "invoice_items",
  "invoices",
  "stock_reservations",
  "sales_order_items",
  "sales_orders",
  "purchase_order_items",
  "purchase_orders",
  "inventory_transactions",
  "serialized_items",
  "inventory",
  "product_batches",
  "products",
  "discounts",
  "customers",
  "suppliers",
  "warehouses",
  "categories",
  "brands",
  "units",
  "audit_logs",
  "refresh_tokens",
  "settings",
];

const generatedColumnsByTable = {
  inventory: new Set(["available_quantity"]),
  invoices: new Set(["balance_due"]),
};
const importBatchSize = 200;

function quoteIdentifier(identifier) {
  return `\`${String(identifier).replaceAll("`", "``")}\``;
}

async function ensureMainAdmin(transaction) {
  const email = getMainAdminEmail();
  const name = process.env.ADMIN_NAME || "Admin";
  const password = process.env.ADMIN_PASSWORD;

  const [adminRole] = await Role.findOrCreate({
    where: { name: "admin" },
    defaults: { description: "Full system administrator" },
    transaction,
  });
  const permissions = await Permission.findAll({ transaction });
  await adminRole.setPermissions(permissions, { transaction });

  let admin = await User.findOne({ where: { email }, transaction });

  if (!admin) {
    if (!password) {
      throw new HttpError(
        400,
        "Main admin user is missing. Set ADMIN_EMAIL and ADMIN_PASSWORD before resetting the database.",
      );
    }

    admin = await User.create(
      {
        name,
        email,
        passwordHash: await bcrypt.hash(password, 10),
        status: "active",
      },
      { transaction },
    );
  } else {
    await admin.update({ name, status: "active" }, { transaction });
  }

  await UserRole.findOrCreate({
    where: { userId: admin.id, roleId: adminRole.id },
    defaults: { userId: admin.id, roleId: adminRole.id },
    transaction,
  });

  return admin;
}

export async function exportDatabaseBackup() {
  const tables = {};

  for (const table of backupTables) {
    const [rows] = await sequelize.query(`SELECT * FROM ${quoteIdentifier(table)}`);
    tables[table] = rows;
  }

  return {
    generatedAt: new Date().toISOString(),
    format: "billzbot-json-backup-v1",
    tables,
  };
}

function normalizeBackupValue(value) {
  if (
    typeof value === "string" &&
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3})?Z$/.test(value)
  ) {
    return value.replace("T", " ").replace(/\.\d{3}Z$/, "").replace("Z", "");
  }

  if (value && typeof value === "object" && !Array.isArray(value)) {
    return JSON.stringify(value);
  }

  if (Array.isArray(value)) {
    return JSON.stringify(value);
  }

  return value;
}

function validateBackup(backup) {
  if (!backup || typeof backup !== "object") {
    throw new HttpError(400, "Upload a valid JSON backup file");
  }

  if (backup.format !== "billzbot-json-backup-v1") {
    throw new HttpError(400, "Backup format is not supported");
  }

  if (!backup.tables || typeof backup.tables !== "object") {
    throw new HttpError(400, "Backup file is missing table data");
  }

  for (const table of backupTables) {
    if (!Array.isArray(backup.tables[table])) {
      throw new HttpError(400, `Backup file is missing ${table} data`);
    }
  }
}

async function insertRows(table, rows, transaction) {
  if (rows.length === 0) return 0;

  const generatedColumns = generatedColumnsByTable[table] || new Set();
  const columns = Object.keys(rows[0]).filter(
    (column) => !generatedColumns.has(column),
  );
  if (columns.length === 0) return 0;

  for (const row of rows) {
    const rowColumns = Object.keys(row).filter(
      (column) => !generatedColumns.has(column),
    );
    const hasSameColumns =
      rowColumns.length === columns.length &&
      columns.every((column) => rowColumns.includes(column));

    if (!hasSameColumns) {
      throw new HttpError(400, `Backup rows for ${table} do not match`);
    }
  }

  try {
    for (let offset = 0; offset < rows.length; offset += importBatchSize) {
      const batch = rows.slice(offset, offset + importBatchSize);
      const replacements = {};
      const values = batch.map((row, rowIndex) => {
        const placeholders = columns.map((column, columnIndex) => {
          const key = `row${rowIndex}col${columnIndex}`;
          replacements[key] = normalizeBackupValue(row[column]);
          return `:${key}`;
        });

        return `(${placeholders.join(", ")})`;
      });

      await sequelize.query(
        `
        INSERT INTO ${quoteIdentifier(table)}
        (${columns.map(quoteIdentifier).join(", ")})
        VALUES ${values.join(", ")}
        `,
        { replacements, transaction },
      );
    }
  } catch (error) {
    if (error instanceof DatabaseError) {
      throw new HttpError(
        400,
        `Could not import ${table}: ${error.parent?.sqlMessage || error.message}`,
      );
    }

    throw error;
  }

  return rows.length;
}

export async function importDatabaseBackup({ backup, confirmation }) {
  if (confirmation !== "IMPORT DATABASE") {
    throw new HttpError(400, "Type IMPORT DATABASE to confirm database import");
  }

  validateBackup(backup);

  return sequelize.transaction(async (transaction) => {
    await sequelize.query("SET FOREIGN_KEY_CHECKS = 0", { transaction });

    try {
      for (const table of [...backupTables].reverse()) {
        await sequelize.query(`DELETE FROM ${quoteIdentifier(table)}`, {
          transaction,
        });
      }

      let importedRows = 0;

      for (const table of backupTables) {
        importedRows += await insertRows(table, backup.tables[table], transaction);
      }

      return {
        message: "Database import completed",
        tablesImported: backupTables.length,
        rowsImported: importedRows,
      };
    } finally {
      await sequelize.query("SET FOREIGN_KEY_CHECKS = 1", { transaction });
    }
  });
}

export async function resetDatabase({ confirmation }) {
  if (confirmation !== "RESET DATABASE") {
    throw new HttpError(400, "Type RESET DATABASE to confirm database reset");
  }

  return sequelize.transaction(async (transaction) => {
    const admin = await ensureMainAdmin(transaction);

    await sequelize.query("SET FOREIGN_KEY_CHECKS = 0", { transaction });

    try {
      for (const table of resetTables) {
        await sequelize.query(`DELETE FROM ${quoteIdentifier(table)}`, { transaction });
      }

      await sequelize.query(
        `
        DELETE user_roles
        FROM user_roles
        JOIN users ON users.id = user_roles.user_id
        WHERE users.id <> :adminId
        `,
        { replacements: { adminId: admin.id }, transaction },
      );

      await sequelize.query("DELETE FROM users WHERE id <> :adminId", {
        replacements: { adminId: admin.id },
        transaction,
      });
    } finally {
      await sequelize.query("SET FOREIGN_KEY_CHECKS = 1", { transaction });
    }

    await ensureMainAdmin(transaction);

    return {
      message: "Database reset completed",
      admin: {
        id: admin.id,
        email: admin.email,
      },
    };
  });
}
