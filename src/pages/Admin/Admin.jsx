import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  Palette,
  Layers,
  Users,
  Settings,
  Bell,
  Home,
} from "lucide-react";

import { Link, NavLink, Outlet } from "react-router-dom";
import { LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { supabase } from "../../lib/supabase";
const menuItems = [
  { label: "Dashboard", path: "/admin", icon: LayoutDashboard, end: true },
  { label: "Products", path: "/admin/products", icon: Package },
  { label: "Orders", path: "/admin/orders", icon: ShoppingBag },
  { label: "Collections", path: "/admin/collections", icon: Layers },
  { label: "Colors", path: "/admin/colors", icon: Palette },
  { label: "Customers", path: "/admin/customers", icon: Users },
  { label: "Settings", path: "/admin/settings", icon: Settings },
];

function Admin() {
  const navigate = useNavigate();

  async function handleLogout() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      toast.error("Unable to sign out.");
      return;
    }

    toast.success("Logged out successfully.");
    navigate("/admin/login", { replace: true });
  }
  return (
    <div className="min-h-screen bg-[#F8F8F5] text-[#766C51] md:flex">

      {/* Sidebar */}
      <aside className="w-full border-r border-[#EDEFE3] bg-white md:min-h-screen md:w-64 md:shrink-0">

        <div className="border-b border-[#EDEFE3] px-6 py-6">
          <h1 className="text-2xl font-serif tracking-[0.2em]">
            AURA
          </h1>

          <p className="mt-1 text-[10px] tracking-[0.3em] text-[#A5A77D]">
            ADMIN PANEL
          </p>
        </div>

        <nav className="flex gap-2 overflow-x-auto p-4 md:flex-col">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.end}
                className={({ isActive }) =>
                  `flex shrink-0 items-center gap-3 rounded-xl px-4 py-3 text-sm transition ${isActive
                    ? "bg-[#EDEFE3] font-medium text-[#766C51]"
                    : "text-[#8D897B] hover:bg-[#F8F8F5]"
                  }`
                }
              >
                <Icon size={18} />
                {item.label}
              </NavLink>
            );
          })}
        </nav>
        <Link
          to="/"
          className="mx-4 mt-4 flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-[#8D897B] transition hover:bg-[#F8F8F5] hover:text-[#766C51]"
        >
          <Home size={18} />
          View Site / Home
        </Link>
        <button
          onClick={handleLogout}
          className="mx-4 mt-4 flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-red-500 transition hover:bg-red-50"
        >
          <LogOut size={18} />
          Logout
        </button>
        <div className="hidden px-6 py-8 md:block">
          <p className="text-xs text-[#A5A77D]">
            AURA HANDBAGS
          </p>

          <p className="mt-2 text-xs text-[#AAA69B]">
            Store Management
          </p>
        </div>
      </aside>

      {/* Main Area */}
      <main className="min-w-0 flex-1">

        <header className="flex items-center justify-between border-b border-[#EDEFE3] bg-white px-5 py-5 md:px-10">
          <div>
            <h2 className="text-xl font-medium">
              Store Management
            </h2>

            <p className="mt-1 text-xs text-[#A5A77D]">
              Manage your AURA store
            </p>
          </div>

          <button className="rounded-full p-2 hover:bg-[#F8F8F5]">
            <Bell size={19} />
          </button>
        </header>

        <Outlet />

      </main>
    </div>
  );
}

export default Admin;