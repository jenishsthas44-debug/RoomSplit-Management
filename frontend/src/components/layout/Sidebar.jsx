import { Link, NavLink } from "react-router-dom";
import Avatar from "../ui/Avatar";
import { formatRole } from "../../utils/formatters";

const workspaceLinks = [
  { label: "Overview", to: "/dashboard" },
  { label: "Rooms & Members", to: "/rooms" },
  { label: "Expenses", to: "/expenses" },
  { label: "Add Expense", to: "/expenses/new" },
  { label: "Balances", to: "/balances" },
  { label: "Settlements", to: "/settlements" },
  { label: "Monthly Reports", to: "/reports" },
  { label: "Bill Reminders", to: "/reminders" },
  { label: "Profile & Photo", to: "/profile" },
];

export default function Sidebar({ user, onNavigate, onLogout }) {
  return (
    <div className="flex h-full flex-col justify-between border-r border-stone-200 bg-white">
      <div>
        <div className="flex h-16 items-center justify-between border-b border-stone-200 px-6">
          <Link
            to="/dashboard"
            onClick={onNavigate}
            className="text-lg font-bold tracking-tight text-brand-700"
          >
            RoomSplit
          </Link>
          <span className="rounded border border-stone-200 bg-canvas px-2 py-0.5 text-[11px] font-medium text-stone-600">
            NPR Ledger
          </span>
        </div>

        <nav aria-label="Workspace navigation" className="flex flex-col gap-1 p-4">
          {workspaceLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/expenses"}
              onClick={onNavigate}
              className={({ isActive }) =>
                `rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-brand-600 text-white"
                    : "text-stone-700 hover:bg-sand/70 hover:text-stone-900"
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="border-t border-stone-200 p-4">
        <Link
          to="/profile"
          onClick={onNavigate}
          className="flex items-center gap-3 rounded-lg p-2 transition-colors hover:bg-canvas"
        >
          <Avatar src={user?.profile_picture} name={user?.full_name} size="md" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-stone-900">
              {user?.full_name}
            </p>
            <p className="truncate text-xs text-stone-500">
              {formatRole(user?.role)}
            </p>
          </div>
        </Link>

        <button
          type="button"
          onClick={onLogout}
          className="mt-2 w-full rounded-lg border border-stone-300 px-3 py-2 text-left text-xs font-semibold text-stone-700 transition-colors hover:bg-stone-100"
        >
          Log out
        </button>
      </div>
    </div>
  );
}
