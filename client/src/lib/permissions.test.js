import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  getPermissionNames,
  hasPermission,
  canAccessRoute,
  filterRoutesByPermissions,
} from "./permissions.js";

describe("permissions helpers", () => {
  it("should extract names from a profile object", () => {
    const names = getPermissionNames({ permissions: [{ name: "READ" }, "WRITE", null] });
    assert.deepEqual(names, ["READ", "WRITE"]);
  });

  it("should return true when checking an empty permission", () => {
    assert.equal(hasPermission([], ""), true);
    assert.equal(hasPermission([], null), true);
  });

  it("should return false when missing required permission", () => {
    assert.equal(hasPermission(["READ"], "WRITE"), false);
  });

  it("should validate route access recursively", () => {
    const route = {
      permission: "ADMIN",
      children: [
        { path: "/view", permission: "READ" },
        { path: "/edit", permission: "WRITE" },
      ],
    };

    assert.equal(canAccessRoute(route, ["READ"]), false);
    assert.equal(canAccessRoute(route, ["ADMIN"]), false);
  });

  it("should allow child access when parent has no permission requirement", () => {
    const route = {
      children: [
        { path: "/view", permission: "READ" },
        { path: "/edit", permission: "WRITE" },
      ],
    };

    assert.equal(canAccessRoute(route, ["READ"]), true);
    assert.equal(canAccessRoute(route, ["WRITE"]), true);
  });

  it("should filter nested routes by permissions", () => {
    const routes = [
      { path: "/public" },
      {
        path: "/admin",
        permission: "ADMIN",
        children: [
          { path: "/admin/view", permission: "READ" },
          { path: "/admin/edit", permission: "WRITE", hidden: true },
        ],
      },
    ];

    const filtered = filterRoutesByPermissions(routes, ["READ"]);

    assert.equal(filtered.length, 2);
    assert.equal(filtered[0].path, "/public");
    assert.equal(filtered[1].path, "/admin");
    assert.equal(filtered[1].children.length, 1);
    assert.equal(filtered[1].children[0].path, "/admin/view");
  });
});
