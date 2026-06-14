import { createCrudController } from "../../utils/crud-resource.js";
import { productBatchesService } from "./product-batches.service.js";

export const productBatchesController = createCrudController(productBatchesService);
