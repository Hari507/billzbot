import { HttpError } from "./http-error.js";

function isInactive(row) {
  if (!row) return false;

  if ("isActive" in row && row.isActive === false) {
    return true;
  }

  if ("status" in row && row.status === "INACTIVE") {
    return true;
  }

  return false;
}

export async function findActiveByPk(model, id, label, options = {}) {
  const row = await model.findByPk(id, options);

  if (!row) {
    throw new HttpError(400, `${label} not found`);
  }

  if (isInactive(row)) {
    throw new HttpError(400, `${label} is inactive`);
  }

  return row;
}
