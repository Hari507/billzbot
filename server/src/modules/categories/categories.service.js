import { Category } from "../../db/models/index.js";
import { createCrudService } from "../../utils/crud-resource.js";

export const categoriesService = createCrudService({
  model: Category,
  required: ["name"],
});
