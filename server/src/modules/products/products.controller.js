import { productsService } from "./products.service.js";
import { createCrudController } from "../../utils/crud-resource.js";

export const productsController = createCrudController(productsService);
