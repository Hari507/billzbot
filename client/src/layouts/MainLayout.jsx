import { useState } from "react";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";

export default function DashboardLayout({ children }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(true);

  const handleMenuClick = () => {
    if (window.matchMedia("(min-width: 768px)").matches) {
      setIsSidebarCollapsed((collapsed) => !collapsed);
      return;
    }

    setIsSidebarOpen(true);
  };

  return (
    <div className="min-h-screen bg-gray-100 text-gray-900 dark:bg-gray-950 dark:text-white border-t border-gray-200">
      <Sidebar
        isCollapsed={isSidebarCollapsed}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      <main
        className={
          isSidebarCollapsed
            ? "transition-[padding] duration-300 min-h-screen overflow-x-hidden md:pl-20"
            : "transition-[padding] duration-300 min-h-screen overflow-x-hidden md:pl-64"
        }
      >
        <Header
          isSidebarCollapsed={isSidebarCollapsed}
          onMenuClick={handleMenuClick}
        />

        <section className="p-4 sm:p-6">{children}</section>
      </main>
    </div>
  );
}
