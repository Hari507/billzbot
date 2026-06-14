import { Unit } from "../../db/models/index.js";
import { createCrudService } from "../../utils/crud-resource.js";

export const unitsService = createCrudService({
  model: Unit,
  required: ["name", "code"],
});
