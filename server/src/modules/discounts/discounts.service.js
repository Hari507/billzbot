import { Discount } from "../../db/models/index.js";
import { createCrudService } from "../../utils/crud-resource.js";

export const discountsService = createCrudService({
  model: Discount,
  required: ["code", "name", "discountType", "discountValue", "validFrom", "validTo"],
});
