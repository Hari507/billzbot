import { Customer } from "../../db/models/index.js";
import { createCrudService } from "../../utils/crud-resource.js";

export const customersService = createCrudService({
  model: Customer,
  required: ["firstName", "lastName"],
});
