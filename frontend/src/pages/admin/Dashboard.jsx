import { Users, CalendarDays, IndianRupee } from "lucide-react";

export default function AdminDashboard() {
  const cards = [
    ["Guests", Users],
    ["Bookings", CalendarDays],
    ["Total revenue", IndianRupee],
  ];
  return (
    <div className="space-y-7 animate-[vika-admin-pop_.35s_ease-out_both]">
      <div className="rounded-3xl bg-gradient-to-r from-[#241b13] via-[#51371e] to-[#a97835] p-7 text-white sm:p-9">
        <p className="text-xs uppercase tracking-[.3em] text-amber-200">Vanavass Resort · Overview</p>
        <h1 className="mt-3 font-serif text-3xl sm:text-4xl">Your resort, beautifully managed.</h1>
        <p className="mt-3 text-sm text-amber-100">Guests, bookings and resort performance in one place.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        {cards.map(([label, Icon]) => (
          <div
            key={label}
            className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-amber-300 hover:shadow-xl dark:border-stone-800 dark:bg-[#1b1a19]"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-stone-500 dark:text-stone-400">{label}</p>
              <span className="rounded-xl bg-amber-50 p-2.5 text-[#a97835] dark:bg-stone-800">
                <Icon size={21} />
              </span>
            </div>
            <p className="mt-4 text-3xl font-semibold sm:text-4xl">—</p>
            <p className="mt-4 text-xs text-stone-500">Awaiting backend integration</p>
          </div>
        ))}
      </div>
      <div className="grid items-start gap-5 xl:grid-cols-2">
        {["Recent bookings", "Latest enquiries"].map((title) => (
          <section
            key={title}
            className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm dark:border-stone-800 dark:bg-[#1b1a19]"
          >
            <h2 className="text-lg font-semibold">{title}</h2>
            <p className="py-8 text-center text-sm text-stone-500">Data source not connected yet.</p>
          </section>
        ))}
      </div>
    </div>
  );
}