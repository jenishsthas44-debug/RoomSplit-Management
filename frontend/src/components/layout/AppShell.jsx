import { useState } from "react";
import { Link, Outlet, useNavigate } from "react-router-dom";
import Sidebar from "./Sidebar";
import Avatar from "../ui/Avatar";
import Button from "../ui/Button";
import { useAuth } from "../../context/useAuth";

export default function AppShell() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  async function handleLogout() {
    setMobileOpen(false);
    await logout();
    navigate("/login");
  }

  return (
    <div className="min-h-screen w-full bg-canvas text-ink lg:grid lg:grid-cols-[260px_minmax(0,1fr)] xl:grid-cols-[280px_minmax(0,1fr)]">
      <aside className="hidden lg:sticky lg:top-0 lg:block lg:h-screen">
        <Sidebar user={user} onLogout={handleLogout} />
      </aside>

      <div className="flex min-w-0 flex-col">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-stone-200 bg-white/95 px-4 backdrop-blur sm:px-6 lg:px-10">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="rounded-lg border border-stone-300 px-3 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-100 lg:hidden"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? "Close" : "Menu"}
            </button>
            <Link
              to="/dashboard"
              className="text-lg font-bold tracking-tight text-brand-700 lg:hidden"
            >
              RoomSplit
            </Link>
            <span className="hidden text-sm font-medium text-stone-500 lg:inline">
              Shared Flat Expense &amp; Settlement Ledger
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Button
              as={Link}
              to="/expenses/new"
              className="min-h-9 px-3.5 text-xs sm:text-sm"
            >
              + Log expense
            </Button>
            <Link
              to="/profile"
              className="hidden items-center gap-2 rounded-lg border border-stone-200 px-2.5 py-1.5 hover:bg-canvas sm:flex"
            >
              <Avatar
                src={user?.profile_picture}
                name={user?.full_name}
                size="sm"
              />
              <span className="text-xs font-semibold text-stone-800">
                {user?.full_name}
              </span>
            </Link>
          </div>
        </header>

        {mobileOpen && (
          <div className="fixed inset-0 z-30 flex lg:hidden">
            <div className="w-72 max-w-[85vw] bg-white shadow-xl">
              <Sidebar
                user={user}
                onNavigate={() => setMobileOpen(false)}
                onLogout={handleLogout}
              />
            </div>
            <button
              type="button"
              aria-label="Close navigation drawer"
              className="flex-1 bg-stone-900/35"
              onClick={() => setMobileOpen(false)}
            />
          </div>
        )}

        <main className="w-full flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
