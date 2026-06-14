import { createCrudController } from "../../utils/crud-resource.js";
import { serializedItemsService } from "./serialized-items.service.js";

export const serializedItemsController = createCrudController(serializedItemsService);
