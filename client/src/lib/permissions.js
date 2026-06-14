export function getPermissionNames(profileOrPermissions) {
  const permissions = Array.isArray(profileOrPermissions)
    ? profileOrPermissions
    : profileOrPermissions?.permissions || [];

  return permissions
    .map((permission) =>
      typeof permission === "string" ? permission : permission?.name,
    )
    .filter(Boolean);
}

export function hasPermission(profileOrPermissions, permission) {
  if (!permission) return true;
  return getPermissionNames(profileOrPermissions).includes(permission);
}

export function canAccessRoute(route, permissions) {
  if (route.permission && !hasPermission(permissions, route.permission)) {
    return false;
  }

  if (route.children?.length) {
    return route.children.some((child) => canAccessRoute(child, permissions));
  }

  return true;
}

export function filterRoutesByPermissions(routes, permissions) {
  return routes
    .map((route) => {
      if (!route.children?.length) {
        return canAccessRoute(route, permissions) ? route : null;
      }

      const children = route.children.filter(
        (child) => !child.hidden && canAccessRoute(child, permissions),
      );

      if (children.length === 0) return null;
      return { ...route, children };
    })
    .filter(Boolean);
}
