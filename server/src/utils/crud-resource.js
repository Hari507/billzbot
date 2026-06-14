import { HttpError } from "./http-error.js";
import { Op } from "sequelize";
import {
  buildSearchWhere,
  inferSearchFields,
  paginatedResponse,
  parseListQuery,
} from "./pagination.js";

function isActiveOnlyQuery(query = {}) {
  return ["true", "1", "yes"].includes(String(query.activeOnly || "").toLowerCase());
}

function buildActiveWhere(model, query = {}) {
  if (!isActiveOnlyQuery(query)) return {};

  if (model.rawAttributes.isActive) {
    return { isActive: true };
  }

  if (model.rawAttributes.status) {
    return { status: "ACTIVE" };
  }

  return {};
}

export function createCrudService({ model, required = [], searchFields }) {
  const modelSearchFields = searchFields || inferSearchFields(model);

  function assertRequired(payload) {
    for (const field of required) {
      if (payload[field] === undefined || payload[field] === null || payload[field] === "") {
        throw new HttpError(400, `${field} is required`);
      }
    }
  }

  async function list(query = {}) {
    const { page, limit, offset, search } = parseListQuery(query);
    const searchWhere = buildSearchWhere(search, modelSearchFields);
    const activeWhere = buildActiveWhere(model, query);
    const where =
      Object.keys(searchWhere).length && Object.keys(activeWhere).length
        ? { [Op.and]: [searchWhere, activeWhere] }
        : { ...searchWhere, ...activeWhere };

    const { rows, count } = await model.findAndCountAll({
      where,
      order: [["id", "DESC"]],
      limit,
      offset,
    });

    return paginatedResponse({ rows, count, page, limit, search });
  }

  async function getById(id) {
    const row = await model.findByPk(id);

    if (!row) {
      throw new HttpError(404, "Record not found");
    }

    return row;
  }

  async function create(payload) {
    assertRequired(payload);
    return model.create(payload);
  }

  async function update(id, payload) {
    const row = await getById(id);
    await row.update(payload);
    return row;
  }

  async function remove(id) {
    const row = await getById(id);
    await row.destroy();
  }

  return { list, getById, create, update, remove };
}

export function createCrudController(service) {
  return {
    async list(req, res) {
      res.json(await service.list(req.query));
    },

    async get(req, res) {
      res.json(await service.getById(req.params.id));
    },

    async create(req, res) {
      res.status(201).json(await service.create(req.body));
    },

    async update(req, res) {
      res.json(await service.update(req.params.id, req.body));
    },

    async remove(req, res) {
      await service.remove(req.params.id);
      res.status(204).send();
    },
  };
}
