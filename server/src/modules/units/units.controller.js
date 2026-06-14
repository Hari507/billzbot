import { createCrudController } from "../../utils/crud-resource.js";
import { unitsService } from "./units.service.js";

export const unitsController = createCrudController(unitsService);
