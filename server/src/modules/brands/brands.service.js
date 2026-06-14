import { Brand } from "../../db/models/index.js";
import { createCrudService } from "../../utils/crud-resource.js";

export const brandsService = createCrudService({
  model: Brand,
  required: ["name"],
});
