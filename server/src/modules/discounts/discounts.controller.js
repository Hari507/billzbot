import { discountsService } from "./discounts.service.js";
import { createCrudController } from "../../utils/crud-resource.js";

export const discountsController = createCrudController(discountsService);
