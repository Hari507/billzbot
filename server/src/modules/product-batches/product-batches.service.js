import { ProductBatch } from "../../db/models/index.js";
import { createCrudService } from "../../utils/crud-resource.js";

export const productBatchesService = createCrudService({
  model: ProductBatch,
  required: ["productId", "batchNumber"],
});
