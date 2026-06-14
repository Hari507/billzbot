import { getSettings, updateSettings } from "./settings.service.js";
import {
  exportDatabaseBackup,
  importDatabaseBackup,
  resetDatabase,
} from "./database-maintenance.service.js";
import { previewBillNumber } from "../../utils/bill-number.js";

export async function getAppSettings(req, res) {
  res.json(await getSettings());
}

export async function putAppSettings(req, res) {
  res.json(await updateSettings(req.body));
}

export async function getNumberPreview(req, res) {
  const type = req.query.type === "invoice" ? "invoice" : "bill";
  res.json({ number: await previewBillNumber({ type }) });
}

export async function downloadDatabaseBackup(req, res) {
  const backup = await exportDatabaseBackup();
  const timestamp = new Date().toISOString().replaceAll(":", "-").slice(0, 19);

  res.setHeader("Content-Type", "application/json");
  res.setHeader(
    "Content-Disposition",
    `attachment; filename="billzbot-backup-${timestamp}.json"`,
  );
  res.json(backup);
}

export async function postDatabaseReset(req, res) {
  res.json(await resetDatabase(req.body));
}

export async function postDatabaseImport(req, res) {
  res.json(await importDatabaseBackup(req.body));
}
