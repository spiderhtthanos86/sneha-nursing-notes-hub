import React, { useState } from "react";
import { FaBars } from "react-icons/fa";
import { HiMiniXMark } from "react-icons/hi2";
import AdminsideBar from "./AdminsideBar";
import { Outlet } from "react-router-dom";

const AdminLayout = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const toggleSidebar = () => setIsSidebarOpen((prev) => !prev);

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-gray-50 relative">
      {/* Mobile top bar */}
      <div className="flex md:hidden items-center justify-between px-4 h-16 bg-gray-950 text-white sticky top-0 z-30 shadow">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={toggleSidebar}
            className="p-2 rounded-lg hover:bg-gray-800"
            aria-label="Toggle admin menu"
          >
            {isSidebarOpen ? (
              <HiMiniXMark className="h-6 w-6" />
            ) : (
              <FaBars className="h-5 w-5" />
            )}
          </button>
          <h1 className="text-lg font-bold tracking-tight">Admin Dashboard</h1>
        </div>
      </div>

      {/* Overlay for mobile sidebar */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 backdrop-blur-[1px] md:hidden"
          onClick={toggleSidebar}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`bg-gray-950 w-64 h-dvh md:h-auto md:min-h-screen text-white fixed md:static inset-y-0 left-0 overflow-y-auto transform ${
          isSidebarOpen
            ? "translate-x-0 visible pointer-events-auto"
            : "-translate-x-full invisible pointer-events-none"
        } transition-transform duration-300 md:visible md:pointer-events-auto md:translate-x-0 z-40 shrink-0 shadow-xl md:shadow-none`}
      >
        <AdminsideBar onNavigate={() => setIsSidebarOpen(false)} />
      </aside>

      {/* Main content */}
      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 overflow-x-clip">
        <Outlet />
      </main>
    </div>
  );
};

export default AdminLayout;
