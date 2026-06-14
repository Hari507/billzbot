import {
  completeSetup,
  getSetupStatus,
  prepareSetupDatabase,
  saveSetupBusinessDetails,
  testDatabaseConnection,
} from "./setup.service.js";

export async function setupStatus(req, res) {
  const status = await getSetupStatus();
  res.json(status);
}

export async function setupDatabaseConnectionTest(req, res) {
  const result = await testDatabaseConnection(req.body);
  res.json(result);
}

export async function setupDatabasePrepare(req, res) {
  const result = await prepareSetupDatabase(req.body);
  res.json(result);
}

export async function setupBusinessDetails(req, res) {
  const result = await saveSetupBusinessDetails(req.body);
  res.json(result);
}

export async function setupComplete(req, res) {
  const result = await completeSetup(req.body);
  res.json(result);
}
