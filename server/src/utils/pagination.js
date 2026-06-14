import { Op } from "sequelize";

const defaultLimit = 20;
const maxLimit = 100;

export function parseListQuery(query = {}) {
  const page = Math.max(1, Number.parseInt(query.page, 10) || 1);
  const requestedLimit = Number.parseInt(query.limit, 10) || defaultLimit;
  const limit = Math.min(Math.max(1, requestedLimit), maxLimit);
  const offset = (page - 1) * limit;
  const search = String(query.search || query.q || "").trim();

  return { page, limit, offset, search };
}

export function buildSearchWhere(search, fields = []) {
  if (!search || fields.length === 0) {
    return {};
  }

  return {
    [Op.or]: fields.map((field) => ({
      [field]: { [Op.like]: `%${search}%` },
    })),
  };
}

export function paginationMeta({ count, page, limit, search }) {
  const total = Number(count) || 0;
  const totalPages = Math.max(1, Math.ceil(total / limit));

  return {
    page,
    limit,
    total,
    totalPages,
    hasNext: page < totalPages,
    hasPrev: page > 1,
    search,
  };
}

export function paginatedResponse({ rows, count, page, limit, search }) {
  return {
    data: rows,
    pagination: paginationMeta({ count, page, limit, search }),
  };
}

export function paginateArray(items, query = {}) {
  const { page, limit, offset, search } = parseListQuery(query);
  const filteredItems = search
    ? items.filter((item) =>
        Object.values(item)
          .filter((value) => value !== null && value !== undefined)
          .some((value) => String(value).toLowerCase().includes(search.toLowerCase())),
      )
    : items;
  const rows = filteredItems.slice(offset, offset + limit);

  return paginatedResponse({
    rows,
    count: filteredItems.length,
    page,
    limit,
    search,
  });
}

export function inferSearchFields(model) {
  return Object.entries(model.rawAttributes)
    .filter(([, attribute]) => {
      const key = attribute.type?.key || attribute.type?.constructor?.key || "";
      return ["STRING", "TEXT", "ENUM"].includes(key);
    })
    .map(([attributeName]) => attributeName);
}
