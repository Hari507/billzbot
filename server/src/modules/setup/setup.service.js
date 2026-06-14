import {
  configureDatabaseConnection,
  hasDatabaseConnectionConfig,
  sequelize,
} from "../../db/sequelize.js";
import mysql from "mysql2/promise";
import { Sequelize } from "sequelize";
import { createRequire } from "node:module";
import { execFile } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import { readdir } from "node:fs/promises";
import { HttpError } from "../../utils/http-error.js";
import { defaultSettings } from "../settings/settings.defaults.js";

const require = createRequire(import.meta.url);
const currentDirectory = dirname(fileURLToPath(import.meta.url));
const serverRoot = resolve(currentDirectory, "../../..");
const seederDirectory = resolve(serverRoot, "src/db/seeders");
const sequelizeCliPath = resolve(serverRoot, "node_modules/sequelize-cli/lib/sequelize");
const sequelizeCliOptions = [
  "--config",
  "sequelize.config.cjs",
  "--migrations-path",
  "src/db/migrations",
  "--seeders-path",
  "src/db/seeders",
];

export async function getSetupStatus() {
  if (!hasDatabaseConnectionConfig()) {
    return { initialized: false };
  }

  try {
    const [rows] = await sequelize.query(
      `
      SELECT COUNT(*) AS userCount
      FROM information_schema.tables
      WHERE table_schema = DATABASE()
        AND table_name = 'users'
      `,
    );

    if (!Number(rows[0]?.userCount || 0)) {
      return { initialized: false };
    }

    const [users] = await sequelize.query("SELECT COUNT(*) AS userCount FROM users");

    return {
      initialized: Number(users[0]?.userCount || 0) > 0,
    };
  } catch {
    return { initialized: false };
  }
}

export async function testDatabaseConnection({
  host,
  port,
  databaseName,
  username,
  password,
}) {
  let connection;

  try {
    connection = await mysql.createConnection({
      host,
      port,
      database: databaseName,
      user: username,
      password,
      connectTimeout: 5000,
    });

    await connection.query("SELECT 1");

    return { success: true, message: "Database connection successful" };
  } catch (error) {
    const connectionErrors = new Set([
      "ER_ACCESS_DENIED_ERROR",
      "ER_BAD_DB_ERROR",
      "ECONNREFUSED",
      "ENOTFOUND",
      "ETIMEDOUT",
      "EHOSTUNREACH",
    ]);

    if (connectionErrors.has(error.code)) {
      throw new HttpError(400, databaseConnectionErrorMessage(error));
    }

    throw new HttpError(400, "Unable to connect to the database with these details.");
  } finally {
    if (connection) {
      await connection.end().catch(() => {});
    }
  }
}

export async function completeSetup({ databaseDetails, businessDetails }) {
  const databaseResult = await prepareSetupDatabase(databaseDetails);
  const businessResult = await saveSetupBusinessDetails({
    databaseDetails,
    businessDetails,
  });

  return {
    success: true,
    message: "Setup completed successfully",
    migrations: databaseResult.migrations,
    seeders: databaseResult.seeders,
    businessDetails: businessResult,
  };
}

export async function prepareSetupDatabase(databaseDetails) {
  await testDatabaseConnection(databaseDetails);
  const migrationResult = await runMigrations(databaseDetails);
  const seedResult = await runSeeders(databaseDetails);
  process.env.JWT_SECRET = databaseDetails.jwtSecret;
  await configureDatabaseConnection(databaseDetails);

  return {
    success: true,
    message: "Database prepared successfully",
    migrations: migrationResult,
    seeders: seedResult,
  };
}

export async function saveSetupBusinessDetails({
  databaseDetails,
  businessDetails,
}) {
  await saveBusinessSettings(databaseDetails, businessDetails);
  process.env.JWT_SECRET = databaseDetails.jwtSecret;
  await configureDatabaseConnection(databaseDetails);

  return {
    success: true,
    message: "Business details saved successfully",
  };
}

function databaseConnectionErrorMessage(error) {
  switch (error.code) {
    case "ER_ACCESS_DENIED_ERROR":
      return "Database username or password is incorrect.";
    case "ER_BAD_DB_ERROR":
      return "Database name was not found.";
    case "ECONNREFUSED":
      return "Database server refused the connection.";
    case "ENOTFOUND":
      return "Database host was not found.";
    case "ETIMEDOUT":
    case "EHOSTUNREACH":
      return "Database server could not be reached.";
    default:
      return "Unable to connect to the database with these details.";
  }
}

function setupEnvironment(databaseDetails) {
  return {
    ...process.env,
    DB_HOST: databaseDetails.host,
    DB_PORT: String(databaseDetails.port),
    DB_NAME: databaseDetails.databaseName,
    DB_USER: databaseDetails.username,
    DB_PASSWORD: databaseDetails.password || "",
    JWT_SECRET: databaseDetails.jwtSecret,
  };
}

function runSequelizeCli(databaseDetails, args) {
  return new Promise((resolvePromise, rejectPromise) => {
    execFile(
      process.execPath,
      [sequelizeCliPath, ...sequelizeCliOptions, ...args],
      {
        cwd: serverRoot,
        env: setupEnvironment(databaseDetails),
        timeout: 120000,
      },
      (error, stdout, stderr) => {
        if (error) {
          rejectPromise(
            new HttpError(500, "Database migration failed", {
              command: args.join(" "),
              output: stderr || stdout || error.message,
            }, { expose: true }),
          );
          return;
        }

        resolvePromise({ output: stdout.trim() });
      },
    );
  });
}

async function runMigrations(databaseDetails) {
  return runSequelizeCli(databaseDetails, ["db:migrate"]);
}

function createSetupSequelize(databaseDetails) {
  return new Sequelize(
    databaseDetails.databaseName,
    databaseDetails.username,
    databaseDetails.password || "",
    {
      host: databaseDetails.host,
      port: Number(databaseDetails.port),
      dialect: "mysql",
      logging: false,
      define: {
        underscored: true,
      },
    },
  );
}

async function runSeeders(databaseDetails) {
  const setupSequelize = createSetupSequelize(databaseDetails);

  try {
    const queryInterface = setupSequelize.getQueryInterface();
    const seederFiles = (await readdir(seederDirectory))
      .filter((fileName) => fileName.endsWith(".js"))
      .sort();

    for (const seederFile of seederFiles) {
      const seeder = require(resolve(seederDirectory, seederFile));
      await seeder.up(queryInterface, Sequelize);
    }

    return { applied: seederFiles };
  } catch (error) {
    throw new HttpError(500, "Database seeding failed", {
      output: error.message,
    }, { expose: true });
  } finally {
    await setupSequelize.close().catch(() => {});
  }
}

function cleanBusinessDetails(businessDetails) {
  return {
    ...defaultSettings.businessDetails,
    shopName: businessDetails.shopName.trim(),
    branchName: businessDetails.branchName.trim(),
    phoneNumber: businessDetails.phoneNumber.trim(),
    address: businessDetails.address.trim(),
  };
}

async function saveBusinessSettings(databaseDetails, businessDetails) {
  const setupSequelize = createSetupSequelize(databaseDetails);
  const settings = {
    ...defaultSettings,
    businessDetails: cleanBusinessDetails(businessDetails),
  };

  try {
    await setupSequelize.query(
      `
      INSERT INTO settings (
        \`key\`,
        business_details,
        bill_format,
        bill_number,
        invoice_format,
        invoice_number,
        payment,
        footer,
        created_at,
        updated_at
      )
      VALUES (
        'app',
        :businessDetails,
        :billFormat,
        :billNumber,
        :invoiceFormat,
        :invoiceNumber,
        :payment,
        :footer,
        CURRENT_TIMESTAMP,
        CURRENT_TIMESTAMP
      )
      ON DUPLICATE KEY UPDATE
        business_details = VALUES(business_details),
        updated_at = CURRENT_TIMESTAMP
      `,
      {
        replacements: {
          businessDetails: JSON.stringify(settings.businessDetails),
          billFormat: JSON.stringify(settings.billFormat),
          billNumber: JSON.stringify(settings.billNumber),
          invoiceFormat: JSON.stringify(settings.invoiceFormat),
          invoiceNumber: JSON.stringify(settings.invoiceNumber),
          payment: JSON.stringify(settings.payment),
          footer: JSON.stringify(settings.footer),
        },
      },
    );
  } catch (error) {
    throw new HttpError(500, "Business details could not be saved", {
      output: error.message,
    }, { expose: true });
  } finally {
    await setupSequelize.close().catch(() => {});
  }
}
