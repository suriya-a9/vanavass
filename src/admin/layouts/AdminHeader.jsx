import { Menu, Sun, Moon, ChevronLeft, ChevronRight } from "lucide-react";

export default function AdminHeader({ collapsed, setCollapsed, setMobile, dark, setDark, loc, name }) {
  return (
    <header className="sticky top-0 z-20 flex h-20 items-center justify-between border-b border-stone-200 bg-white/95 px-4 backdrop-blur lg:px-8 dark:border-stone-800 dark:bg-[#1b1a19]/95">
      <div className="flex items-center gap-3">
        <button
          className="cursor-pointer rounded-xl p-2 hover:bg-stone-100 dark:hover:bg-stone-800 lg:hidden"
          onClick={() => setMobile(true)}
        >
          <Menu />
        </button>
        <button
          className="hidden cursor-pointer rounded-xl p-2 hover:bg-stone-100 dark:hover:bg-stone-800 lg:block"
          onClick={() => setCollapsed(!collapsed)}
        >
          {collapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
        </button>
        <div>
          <p className="text-xs uppercase tracking-widest text-amber-600">Vanavass Resort</p>
          <h2 className="text-lg font-semibold capitalize">{loc.pathname.split("/").pop()}</h2>
        </div>
      </div>
      <div className="flex min-w-0 items-center gap-3">
        <button
          onClick={() => setDark(!dark)}
          title="Toggle theme"
          className="cursor-pointer rounded-xl border border-stone-200 p-2.5 dark:border-stone-700"
        >
          {dark ? <Sun size={18} /> : <Moon size={18} />}
        </button>
        <div className="hidden rounded-full bg-amber-100 px-3 py-2 text-xs font-semibold text-amber-800 sm:block">
          {name || "Administrator"}
        </div>
      </div>
    </header>
  );
}