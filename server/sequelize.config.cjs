const baseConfig = {
  username: process.env.DB_USER,
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME,
  host: process.env.DB_HOST || "127.0.0.1",
  port: Number(process.env.DB_PORT || 3306),
  dialect: "mysql",
  logging: process.env.DB_LOGGING === "true",
  migrationStorageTableName: "sequelize_meta",
  seederStorage: "sequelize",
  seederStorageTableName: "sequelize_data",
};

module.exports = {
  development: baseConfig,
  test: {
    ...baseConfig,
    database:
      process.env.DB_NAME_TEST || `${process.env.DB_NAME || "billzbot"}_test`,
  },
  production: {
    ...baseConfig,
    logging: false,
  },
};
