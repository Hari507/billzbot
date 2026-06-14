import { customersService } from "./customers.service.js";
import { createCrudController } from "../../utils/crud-resource.js";

export const customersController = createCrudController(customersService);
