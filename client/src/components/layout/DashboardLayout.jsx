
import React, { useState } from "react";
import { Outlet } from "react-router-dom";
import SideBar from "../SideBar";
import Header from "../Header";

const DashboardLayout = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <div className="relative min-h-screen flex text-zinc-100">
      {/* Mobile sidebar overlay */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <SideBar
        isOpen={isMobileMenuOpen}
        setIsOpen={setIsMobileMenuOpen}
      />

      {/* Right side */}
      <div className="flex min-w-0 flex-1 flex-col md:ml-64">
        <Header
          onMobileMenuToggle={() =>
            setIsMobileMenuOpen((prev) => !prev)
          }
        />

        {/* Page */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;