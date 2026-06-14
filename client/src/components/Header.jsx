import { LogOut, Menu } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { revokeRefreshToken } from "../api/axiosInstance";
import { appRoutes } from "@/config/appRoutes";

function getPageTitle(pathname) {
  for (const route of appRoutes) {
    if (route.path === pathname && !route.children) {
      return route.label;
    }

    const matchedChild = route.children?.find(
      (child) => child.path === pathname,
    );

    if (matchedChild) {
      return matchedChild.label;
    }

    if (route.path !== "/" && pathname.startsWith(`${route.path}/`)) {
      return route.label;
    }
  }

  return "Dashboard";
}

export default function Header({ isSidebarCollapsed, onMenuClick }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [profileOpen, setProfileOpen] = useState(false);
  const profileMenuRef = useRef(null);
  const pageTitle = useMemo(
    () => getPageTitle(location.pathname),
    [location.pathname],
  );

  async function handleLogout() {
    await revokeRefreshToken();
    navigate("/login", { replace: true });
  }

  useEffect(() => {
    function handleClickOutside(event) {
      if (
        profileMenuRef.current &&
        !profileMenuRef.current.contains(event.target)
      ) {
        setProfileOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <header className="sticky top-0 z-10 border-b border-gray-200 bg-white px-4 py-4 dark:border-gray-800 dark:bg-gray-950 sm:px-6">
      <div className="flex items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onMenuClick}
            className="rounded-sm border border-gray-300 p-2 hover:bg-gray-100 dark:border-gray-700 dark:hover:bg-gray-900"
            aria-label={
              isSidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"
            }
            title={isSidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            <Menu size={20} />
          </button>

          <div className="min-w-0">
            <h2 className="truncate text-xl  text-gray-900 dark:text-white ">
              {pageTitle}
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/*<div className="hidden items-center gap-2 rounded-sm border border-gray-300 px-3 py-2 dark:border-gray-700 sm:flex">
             <Search size={16} className="text-gray-400" />
            <input
              type="search"
              placeholder="Search..."
              className="w-48 bg-transparent text-sm outline-none placeholder:text-gray-400 lg:w-64"
            />
          </div>

          <button
            className="rounded-sm border border-gray-300 p-2 hover:bg-gray-100 dark:border-gray-700 dark:hover:bg-gray-900"
            aria-label="Notifications"
          >
            <Bell size={18} />
          </button> */}

          <div ref={profileMenuRef} className="relative">
            <button
              type="button"
              onClick={() => setProfileOpen((open) => !open)}
              className="h-10 w-10 rounded-full bg-gray-900 text-sm font-medium text-white dark:bg-white dark:text-gray-900"
              aria-haspopup="menu"
              aria-expanded={profileOpen}
              title="Account menu"
            >
              HM
            </button>

            {profileOpen && (
              <div className="absolute right-0 mt-2 w-44 overflow-hidden rounded-sm border border-gray-200 bg-white shadow-lg dark:border-gray-800 dark:bg-gray-950">
                {/* <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    navigate("/profile");
                  }}
                  className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-900"
                >
                  <User size={16} />
                  Profile
                </button> */}

                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-500/10"
                >
                  <LogOut size={16} />
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
