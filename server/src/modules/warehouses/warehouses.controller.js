import { warehousesService } from "./warehouses.service.js";
import { createCrudController } from "../../utils/crud-resource.js";

export const warehousesController = createCrudController(warehousesService);
