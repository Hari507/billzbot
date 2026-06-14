import { suppliersService } from "./suppliers.service.js";
import { createCrudController } from "../../utils/crud-resource.js";

export const suppliersController = createCrudController(suppliersService);
