import { NavLink, useLocation } from "react-router-dom";
import { appRoutes } from "@/config/appRoutes";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { filterRoutesByPermissions } from "@/lib/permissions";
import { useAuthStore } from "@/store/useAuthStore";
import { useState } from "react";

export default function Sidebar({ isCollapsed = false, isOpen, onClose }) {
  const location = useLocation();
  const permissions = useAuthStore((state) => state.permissions);
  const [openSection, setOpenSection] = useState(null);
  const [isHovering, setIsHovering] = useState(false);
  const isExpanded = isOpen || !isCollapsed || isHovering;
  const navItems = filterRoutesByPermissions(appRoutes, permissions).filter(
    (item) => !item.hidden,
  );

  const toggleSection = (path) => {
    if (!isExpanded) return;
    setOpenSection((current) => (current === path ? "" : path));
  };

  return (
    <aside
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
      className={cn(
        "fixed inset-y-0 left-0 z-50 h-screen max-h-screen min-h-0 flex min-w-0 flex-col overflow-hidden border-r border-t border-gray-200 bg-white py-6 transition-[transform,width,padding] duration-300 dark:border-gray-800 dark:bg-gray-950 md:block md:translate-x-0",
        isExpanded ? "w-64 px-4" : "w-20 px-3",
        isOpen ? "translate-x-0" : "-translate-x-full",
      )}
    >
      <div
        className={cn(
          "flex h-8 items-center text-xl font-bold text-gray-900 dark:text-white",
          isExpanded ? "px-3" : "justify-center",
        )}
      >
        {isExpanded ? "BillzBot" : "BB"}
      </div>

      <nav className="mt-8 flex-1 min-h-0 max-h-screen overflow-y-auto pr-1 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const hasChildren = item.children?.length > 0;
          const isSectionActive =
            item.path === "/"
              ? location.pathname === item.path
              : location.pathname === item.path ||
                location.pathname.startsWith(`${item.path}/`);
          const isSectionOpen = hasChildren
            ? openSection === null
              ? isSectionActive
              : openSection === item.path
            : false;

          return (
            <div key={item.path}>
              {hasChildren ? (
                <button
                  type="button"
                  onClick={() => toggleSection(item.path)}
                  className={cn(
                    "flex w-full items-center rounded-sm py-3 text-left text-sm font-medium transition",
                    isExpanded ? "gap-3 px-3" : "justify-center px-0",
                    isSectionActive
                      ? "bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-300"
                      : "text-gray-600 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-900 dark:hover:text-white",
                  )}
                  title={isExpanded ? undefined : item.label}
                >
                  <Icon className="shrink-0" size={24} />
                  {isExpanded && (
                    <>
                      <span className="flex-1">{item.label}</span>
                      <ChevronDown
                        size={16}
                        className={cn(
                          "transition-transform",
                          isSectionOpen ? "rotate-0" : "-rotate-90",
                        )}
                      />
                    </>
                  )}
                </button>
              ) : (
                <NavLink
                  to={item.path}
                  end={item.path === "/"}
                  onClick={() => {
                    setOpenSection(null);
                    onClose?.();
                  }}
                  className={() =>
                    cn(
                      "flex items-center rounded-sm py-2 text-sm font-medium transition",
                      isExpanded ? "gap-3 px-3" : "justify-center px-0",
                      isSectionActive
                        ? "bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-300"
                        : "text-gray-600 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-900 dark:hover:text-white",
                    )
                  }
                  title={isExpanded ? undefined : item.label}
                >
                  <Icon className="shrink-0" size={24} />
                  {isExpanded && <span className="flex-1">{item.label}</span>}
                </NavLink>
              )}

              {hasChildren && isExpanded && isSectionOpen && (
                <div className="mt-1 space-y-1 pl-9">
                  {item.children.map((child) => (
                    <NavLink
                      key={child.path}
                      to={child.path}
                      end
                      onClick={onClose}
                      className={({ isActive }) =>
                        cn(
                          "block rounded-sm px-3 py-2 text-sm transition",
                          isActive
                            ? "bg-gray-100 font-medium text-gray-900 dark:bg-gray-900 dark:text-white"
                            : "text-gray-500 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-900 dark:hover:text-white",
                        )
                      }
                    >
                      {child.label}
                    </NavLink>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </nav>
    </aside>
  );
}
