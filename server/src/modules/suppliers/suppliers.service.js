import { Supplier } from "../../db/models/index.js";
import { createCrudService } from "../../utils/crud-resource.js";

export const suppliersService = createCrudService({
  model: Supplier,
  required: ["companyName"],
});
