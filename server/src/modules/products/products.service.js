import { Product } from "../../db/models/index.js";
import { createCrudService } from "../../utils/crud-resource.js";

export const productsService = createCrudService({
  model: Product,
  required: ["sku", "name", "costPrice", "mrp", "sellingPrice"],
});
