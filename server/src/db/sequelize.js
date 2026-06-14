import { Sequelize } from "sequelize";

const unconfiguredDatabaseName = "billzbot_unconfigured";
const unconfiguredDatabaseUser = "billzbot_unconfigured";

function normalizeDatabaseConfig(input = {}) {
  const name = input.name || input.databaseName || input.database;
  const user = input.user || input.username;

  if (!name || !user) {
    return null;
  }

  return {
    host: input.host || "127.0.0.1",
    port: Number(input.port || 3306),
    user,
    password: input.password || "",
    name,
    logging: input.logging === true || input.logging === "true",
  };
}

function databaseConfigFromEnv() {
  return normalizeDatabaseConfig({
    host: process.env.DB_HOST || "127.0.0.1",
    port: process.env.DB_PORT || 3306,
    username: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    databaseName: process.env.DB_NAME,
    logging: process.env.DB_LOGGING,
  });
}

const databaseConfig = databaseConfigFromEnv();

export const sequelize = new Sequelize(
  databaseConfig?.name || unconfiguredDatabaseName,
  databaseConfig?.user || unconfiguredDatabaseUser,
  databaseConfig?.password || "",
  {
    host: databaseConfig?.host || "127.0.0.1",
    port: databaseConfig?.port || 3306,
    dialect: "mysql",
    logging: databaseConfig?.logging ? console.log : false,
    pool: {
      max: 10,
      min: 0,
      acquire: 30000,
      idle: 10000,
    },
    define: {
      underscored: true,
    },
  },
);

export async function assertDatabaseConnection() {
  await sequelize.authenticate();
}

export function hasDatabaseConnectionConfig() {
  return Boolean(process.env.DB_USER && process.env.DB_NAME);
}

export async function configureDatabaseConnection(databaseDetails) {
  const config = normalizeDatabaseConfig(databaseDetails);

  if (!config) {
    throw new Error("Database name and username are required.");
  }

  Object.assign(process.env, {
    DB_HOST: config.host,
    DB_PORT: String(config.port),
    DB_USER: config.user,
    DB_PASSWORD: config.password,
    DB_NAME: config.name,
    DB_LOGGING: String(config.logging),
  });

  Object.assign(sequelize.config, {
    database: config.name,
    username: config.user,
    password: config.password,
    host: config.host,
    port: config.port,
  });

  Object.assign(sequelize.connectionManager.config, {
    database: config.name,
    username: config.user,
    password: config.password,
    host: config.host,
    port: config.port,
  });
  const currentPool = sequelize.connectionManager.pool;

  if (currentPool) {
    await currentPool.drain().catch(() => {});
    await currentPool.destroyAllNow().catch(() => {});
    sequelize.connectionManager.pool = null;
  }

  Object.assign(sequelize.options, {
    host: config.host,
    port: config.port,
    logging: config.logging ? console.log : false,
  });

  if (!sequelize.connectionManager.pool && sequelize.connectionManager.initPools) {
    sequelize.connectionManager.initPools();
  }

  await sequelize.authenticate();

  return config;
}
