import { createCrudController } from "../../utils/crud-resource.js";
import { brandsService } from "./brands.service.js";

export const brandsController = createCrudController(brandsService);
