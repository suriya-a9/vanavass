import { NavLink } from "react-router-dom";
import { X, LogOut } from "lucide-react";
import { logo, menu, btn } from "../components/shared";

export default function AdminSidebar({ mobile, setMobile, collapsed, signout }) {
  return (
    <aside
      className={`${mobile ? "translate-x-0" : "-translate-x-full lg:translate-x-0"} ${collapsed ? "lg:w-20" : "lg:w-64"} fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-stone-200 bg-white transition-all duration-300 dark:border-stone-800 dark:bg-[#1b1a19] lg:sticky lg:h-screen`}
    >
      <div className="flex h-24 items-center justify-center border-b border-stone-100 px-3 dark:border-stone-800">
        <img
          src={logo}
          alt="Vanavass"
          className={`${collapsed ? "lg:h-12 lg:w-12" : "lg:h-18 lg:w-20"} h-18 w-20 rounded-xl bg-black object-contain p-1 transition-all`}
        />
        <button onClick={() => setMobile(false)} className="absolute right-3 top-4 lg:hidden">
          <X />
        </button>
      </div>
      <div
        className={`${collapsed ? "lg:hidden" : ""} px-6 pt-7 pb-3 text-[10px] font-bold uppercase tracking-[.24em] text-stone-400`}
      >
        Workspace
      </div>
      <nav className="min-h-0 flex-1 space-y-1 overflow-y-auto overscroll-contain px-3 pb-4 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
        {menu.map(([key, label, Icon]) => (
          <NavLink
            key={key}
            to={"/admin/" + key}
            title={label}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${isActive ? "bg-[#a97835] text-white shadow-md shadow-amber-800/10" : "text-stone-600 hover:bg-stone-100 dark:text-stone-300 dark:hover:bg-stone-800"}`
            }
          >
            <Icon size={19} className="shrink-0" />
            <span className={collapsed ? "lg:hidden" : ""}>{label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="border-t border-stone-100 p-3 dark:border-stone-800">
        <button
          onClick={signout}
          className={btn + " w-full justify-start text-stone-500 hover:bg-stone-100 dark:hover:bg-stone-800"}
        >
          <LogOut size={18} />
          <span className={collapsed ? "lg:hidden" : ""}>Sign out</span>
        </button>
      </div>
    </aside>
  );
}