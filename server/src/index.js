import { app } from "./app.js";
import {
  assertDatabaseConnection,
  hasDatabaseConnectionConfig,
} from "./db/sequelize.js";
import "./db/models/index.js";

const port = Number(process.env.PORT || 3001);

async function startServer() {
  if (hasDatabaseConnectionConfig()) {
    await assertDatabaseConnection();
  } else {
    console.log("API running without database config. Setup is required.");
  }

  app.listen(port, () => {
    console.log(`API running on http://localhost:${port}`);
  });
}

startServer().catch((error) => {
  console.error("Failed to start API", error);
  process.exit(1);
});
