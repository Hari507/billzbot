import { Warehouse } from "../../db/models/index.js";
import { createCrudService } from "../../utils/crud-resource.js";

export const warehousesService = createCrudService({
  model: Warehouse,
  required: ["code", "name"],
});
