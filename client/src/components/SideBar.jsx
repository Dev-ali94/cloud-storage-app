
import {
  HardDrive,
  Share2,
  Trash2,
  CloudUpload,
  ChevronRight,
  X,
  Sparkles,
} from "lucide-react";

import { Link, useLocation } from "react-router-dom";
import { useApp } from "../context/AppContext";
import { formatBytes } from "../assets/assets";

const SideBar = ({ isOpen, setIsOpen }) => {
  const { user } = useApp();
  const location = useLocation();

  const storageUsed = Math.max(0, Number(user?.storage_used ?? 0));
  const storageLimit = Math.max(0, Number(user?.storage_limit ?? 0));

  const usedPercentage =
    storageLimit > 0
      ? Math.min(100, Math.round((storageUsed / storageLimit) * 100))
      : 0;

  const getProgressColor = () => {
    if (usedPercentage >= 90) return "bg-red-500";
    if (usedPercentage >= 75) return "bg-orange-500";
    return "bg-purple-600";
  };

  const menuItems = [
    {
      name: "My Drive",
      description: "Your personal files",
      icon: HardDrive,
      path: "/",
    },
    {
      name: "Shared Files",
      description: "Files shared with you",
      icon: Share2,
      path: "/shared",
    },
    {
      name: "Trash",
      description: "Deleted files",
      icon: Trash2,
      path: "/trash",
    },
  ];

  const isItemActive = (path) => {
    if (path === "/") return location.pathname === "/";

    return (
      location.pathname === path ||
      location.pathname.startsWith(`${path}/`)
    );
  };

  const handleNavigation = () => setIsOpen(false);

  return (
    <>
      {/* Mobile backdrop */}
      <div
        onClick={handleNavigation}
        className={`fixed inset-0 z-40 bg-black/60 backdrop-blur-sm transition-opacity duration-300 md:hidden ${
          isOpen
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0"
        }`}
      />

      <aside
        className={`
          fixed inset-y-0 left-0 z-50
          flex w-60 flex-col
          border-r border-zinc-800
          bg-[#0A0A0A]
          shadow-2xl shadow-black/20
          transition-transform duration-300 ease-in-out
          md:translate-x-0
          ${isOpen ? "translate-x-0" : "-translate-x-full"}
        `}
      >
        {/* 1. Logo section */}
        <div className="shrink-0 border-b border-zinc-800 px-4 py-4">
          <div className="flex items-center gap-2.5">
            <Link
              to="/"
              onClick={handleNavigation}
              className="group flex min-w-0 flex-1 items-center gap-2.5"
            >
              <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-purple-500/20 bg-purple-600/10 transition-colors group-hover:bg-purple-600/20">
                <CloudUpload
                  size={20}
                  strokeWidth={2}
                  className="text-purple-500"
                />
              </div>

              <div className="min-w-0">
                <h1 className="font-logo text-sm font-bold tracking-[0.14em] text-zinc-100">
                  CLOUDEE
                </h1>

                <p className="mt-0.5 truncate text-[10px] text-zinc-500">
                  Your personal cloud
                </p>
              </div>
            </Link>

            {/* Close button: mobile only */}
            <button
              type="button"
              onClick={handleNavigation}
              aria-label="Close sidebar"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-zinc-800 text-zinc-400 transition-all hover:border-purple-500/30 hover:bg-zinc-900 hover:text-purple-500 md:hidden"
            >
              {isOpen ? (
                <X size={17} />
              ) : (
                <ChevronRight size={17} />
              )}
            </button>
          </div>
        </div>

        {/* 2. Navigation section */}
        <nav className="min-h-0 flex-1 overflow-y-auto px-3 py-6">
          <div className="mb-4 flex items-center justify-between px-2">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-zinc-500">
              Workspace
            </p>

            <Sparkles size={13} className="text-purple-600" />
          </div>

          <div className="space-y-2">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = isItemActive(item.path);

              return (
                <Link
                  key={item.name}
                  to={item.path}
                  onClick={handleNavigation}
                  aria-current={isActive ? "page" : undefined}
                  className={`group relative flex items-center gap-3 overflow-hidden rounded-xl border px-3 py-3 transition-all duration-200 ${
                    isActive
                      ? "border-purple-500/20 bg-purple-600/10 text-zinc-100"
                      : "border-transparent text-zinc-400 hover:border-zinc-800 hover:bg-zinc-900 hover:text-zinc-100"
                  }`}
                >
                  {isActive && (
                    <span className="absolute bottom-2.5 left-0 top-2.5 w-[3px] rounded-r-full bg-purple-600" />
                  )}

                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                      isActive
                        ? "border-purple-500/20 bg-purple-600/15 text-purple-500"
                        : "border-zinc-800 bg-zinc-900 text-zinc-500 group-hover:text-purple-500"
                    }`}
                  >
                    <Icon size={18} strokeWidth={1.8} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p
                      className={`text-xs font-semibold ${
                        isActive ? "text-zinc-100" : "text-zinc-300"
                      }`}
                    >
                      {item.name}
                    </p>

                    <p className="mt-1 truncate text-[10px] text-zinc-500">
                      {item.description}
                    </p>
                  </div>

                  {isActive && (
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-purple-600" />
                  )}
                </Link>
              );
            })}
          </div>
        </nav>

        {/* 3. Storage section */}
        <div className="shrink-0 border-t border-zinc-800 p-3">
          <div className="mb-3 px-1">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-zinc-500">
              Storage
            </p>
          </div>

          <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-3 transition-colors hover:border-zinc-700">
            <div className="mb-3 flex items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-purple-500/20 bg-purple-600/10">
                <HardDrive size={17} className="text-purple-500" />
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-zinc-100">
                  Cloud storage
                </p>

                <p className="mt-1 text-[10px] text-zinc-500">
                  Space utilization
                </p>
              </div>

              <span
                className={`text-xs font-bold ${
                  usedPercentage >= 90
                    ? "text-red-400"
                    : usedPercentage >= 75
                      ? "text-orange-400"
                      : "text-purple-500"
                }`}
              >
                {usedPercentage}%
              </span>
            </div>

            <div
              className="h-1.5 overflow-hidden rounded-full bg-zinc-800"
              role="progressbar"
              aria-label="Storage used"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={usedPercentage}
            >
              <div
                className={`h-full rounded-full transition-all duration-700 ${getProgressColor()}`}
                style={{ width: `${usedPercentage}%` }}
              />
            </div>

            <div className="mt-3 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate text-[11px] font-semibold text-zinc-200">
                  {formatBytes(storageUsed)}
                </p>
                <p className="mt-1 text-[10px] text-zinc-500">
                  Used
                </p>
              </div>

              <div className="min-w-0 text-right">
                <p className="truncate text-[11px] font-semibold text-zinc-300">
                  {formatBytes(storageLimit)}
                </p>
                <p className="mt-1 text-[10px] text-zinc-500">
                  Total
                </p>
              </div>
            </div>

            {usedPercentage >= 90 && (
              <p className="mt-3 rounded-lg border border-red-500/20 bg-red-500/5 px-2.5 py-2 text-[10px] leading-4 text-red-400">
                Your storage is almost full.
              </p>
            )}
          </div>

          <p className="mt-3 text-center text-[9px] tracking-wide text-zinc-600">
            CLOUDEE · YOUR SPACE, YOUR WAY
          </p>
        </div>
      </aside>
    </>
  );
};

export default SideBar;
