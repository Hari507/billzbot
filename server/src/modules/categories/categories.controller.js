import { categoriesService } from "./categories.service.js";
import { createCrudController } from "../../utils/crud-resource.js";

export const categoriesController = createCrudController(categoriesService);
