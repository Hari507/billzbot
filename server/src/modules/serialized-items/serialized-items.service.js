import { SerializedItem } from "../../db/models/index.js";
import { createCrudService } from "../../utils/crud-resource.js";

export const serializedItemsService = createCrudService({
  model: SerializedItem,
  required: ["productId", "warehouseId", "serialNumber"],
});
