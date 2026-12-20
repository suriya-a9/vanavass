import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import {
  Activity, ArrowDownRight, ArrowRight, ArrowUpRight, BedDouble, CalendarCheck,
  CalendarClock, CheckCircle2, MessageSquareText,
  RefreshCw, Users, Wallet, TentTree,
} from "lucide-react";
import { api, panel, muted, SectionTitle } from "../../admin/components/inventoryShared";

const money = (value) => `₹${Number(value || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;
const date = (value) => value ? new Date(value).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "—";
const dateTime = (value) => value ? new Date(value).toLocaleString("en-IN", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }) : "—";
const statusClass = {
  confirmed: "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300",
  completed: "bg-sky-50 text-sky-700 dark:bg-sky-900/30 dark:text-sky-300",
  pending: "bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300",
  cancelled: "bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-300",
  new: "bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300",
  read: "bg-stone-100 text-stone-600 dark:bg-stone-800 dark:text-stone-300",
  replied: "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300",
};

function StatCard({ label, value, note, icon: Icon, accent = "amber", onClick }) {
  const tones = {
    amber: "bg-amber-50 text-amber-700 dark:bg-amber-900/25 dark:text-amber-300",
    green: "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/25 dark:text-emerald-300",
    blue: "bg-sky-50 text-sky-700 dark:bg-sky-900/25 dark:text-sky-300",
    violet: "bg-violet-50 text-violet-700 dark:bg-violet-900/25 dark:text-violet-300",
  };
  return (
    <button type="button" onClick={onClick} className={`${panel} group min-w-0 p-5 text-left transition hover:-translate-y-0.5 hover:shadow-md sm:p-6`}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0"><p className={`text-sm ${muted}`}>{label}</p><p className="mt-3 truncate text-2xl font-semibold tracking-tight text-stone-900 dark:text-stone-100 sm:text-3xl">{value}</p></div>
        <span className={`rounded-2xl p-3 ${tones[accent]}`}><Icon size={21}/></span>
      </div>
      <p className={`mt-4 text-xs ${muted}`}>{note}</p>
    </button>
  );
}

function PanelHeading({ title, subtitle, to, onNavigate }) {
  return <div className="mb-5 flex items-center justify-between gap-3"><div><h2 className="font-serif text-xl text-stone-900 dark:text-stone-100">{title}</h2>{subtitle && <p className={`mt-1 text-xs ${muted}`}>{subtitle}</p>}</div>{to && <button onClick={() => onNavigate(to)} className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-amber-700 hover:text-amber-800 dark:text-amber-400">View all <ArrowRight size={14}/></button>}</div>;
}

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);

  const load = useCallback(async (quiet = false) => {
    if (quiet) setRefreshing(true); else setLoading(true);
    try {
      const result = await api("/admin/dashboard/overview");
      setData(result || null);
      setLastUpdated(new Date());
    } catch (error) {
      toast.error(error.message || "Unable to load dashboard data");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const stats = data?.stats || {};
  const maxRevenue = useMemo(() => Math.max(1, ...(data?.monthlyRevenue || []).map((item) => item.revenue || 0)), [data]);
  const revenueChange = Number(stats.previousMonthRevenue) > 0
    ? ((Number(stats.thisMonthRevenue || 0) - Number(stats.previousMonthRevenue)) / Number(stats.previousMonthRevenue)) * 100
    : null;

  if (loading && !data) {
    return <div className="grid min-h-[360px] place-items-center"><div className="text-center"><RefreshCw className="mx-auto animate-spin text-amber-600"/><p className={`mt-3 text-sm ${muted}`}>Loading resort performance…</p></div></div>;
  }

  return (
    <div className="animate-[vika-admin-pop_.35s_ease-out] space-y-7">
      <SectionTitle
        eyebrow="Vanavass Resort · Overview"
        title="Dashboard"
        description="A live overview of reservations, revenue, rooms and guest enquiries."
        action={<button onClick={() => load(true)} disabled={refreshing} className="inline-flex items-center justify-center gap-2 rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm font-semibold text-stone-700 shadow-sm transition hover:bg-stone-50 disabled:opacity-60 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200"><RefreshCw size={15} className={refreshing ? "animate-spin" : ""}/> Refresh</button>}
      />

      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#073f38] via-[#0b5a4d] to-[#a97835] p-6 text-white shadow-sm sm:p-8">
        <div className="relative z-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div><p className="text-[10px] font-bold uppercase tracking-[.28em] text-amber-200">Resort performance</p><h2 className="mt-3 max-w-2xl font-serif text-3xl leading-tight sm:text-4xl">Welcome back. Here's how your resort is doing.</h2><p className="mt-3 text-sm text-white/75">Your dashboard is connected to live booking and enquiry records.</p></div>
          <div className="flex flex-wrap gap-2"><button onClick={() => navigate("/admin/bookings")} className="rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-[#124b40] transition hover:bg-amber-50">Manage bookings</button><button onClick={() => navigate("/admin/contacts")} className="rounded-xl border border-white/30 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/20">View enquiries</button></div>
        </div>
        <div className="pointer-events-none absolute -right-8 -top-24 h-72 w-72 rounded-full border border-white/10"/><div className="pointer-events-none absolute -right-2 -top-16 h-56 w-56 rounded-full border border-white/10"/>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total bookings" value={Number(stats.totalBookings || 0).toLocaleString("en-IN")} note={`${stats.confirmedBookings || 0} confirmed · ${stats.pendingBookings || 0} awaiting confirmation`} icon={CalendarCheck} accent="amber" onClick={() => navigate("/admin/bookings")}/>
        <StatCard label="Collected revenue" value={money(stats.totalRevenue)} note={`${money(stats.thisMonthRevenue)} collected this month`} icon={Wallet} accent="green" onClick={() => navigate("/admin/bookings")}/>
        <StatCard label="Unique guests" value={Number(stats.totalGuests || 0).toLocaleString("en-IN")} note="Guests across non-cancelled bookings" icon={Users} accent="blue" onClick={() => navigate("/admin/bookings")}/>
        <StatCard label="Available room inventory" value={`${stats.activeRooms || 0} / ${stats.totalRooms || 0}`} note={`${stats.roomUnits || 0} total room units in active listings`} icon={BedDouble} accent="violet" onClick={() => navigate("/admin/rooms")}/>
      </section>

      <section className={`${panel} overflow-hidden`}>
        <div className="flex flex-col gap-4 border-b border-stone-100 p-5 dark:border-stone-800 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div><div className="flex items-center gap-2"><TentTree size={19} className="text-amber-700 dark:text-amber-400"/><h2 className="font-serif text-xl text-stone-900 dark:text-stone-100">Special Group Adventure</h2></div><p className={`mt-1 text-xs ${muted}`}>Package reservations, guest counts, payments and booking status.</p></div>
          <button onClick={() => navigate("/admin/group-adventure")} className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 hover:text-amber-800 dark:text-amber-400">Manage all group bookings <ArrowRight size={14}/></button>
        </div>
        <div className="grid gap-3 border-b border-stone-100 p-5 dark:border-stone-800 sm:grid-cols-2 xl:grid-cols-4 sm:p-6">
          <div className="rounded-2xl bg-stone-50 p-4 dark:bg-stone-900"><p className={`text-xs ${muted}`}>Total package bookings</p><p className="mt-1 text-2xl font-semibold">{stats.groupAdventureBookings || 0}</p><p className={`mt-1 text-[11px] ${muted}`}>{stats.confirmedGroupAdventureBookings || 0} confirmed</p></div>
          <div className="rounded-2xl bg-stone-50 p-4 dark:bg-stone-900"><p className={`text-xs ${muted}`}>Guests booked</p><p className="mt-1 text-2xl font-semibold">{Number(stats.groupAdventureGuests || 0).toLocaleString("en-IN")}</p><p className={`mt-1 text-[11px] ${muted}`}>Excludes cancelled reservations</p></div>
          <div className="rounded-2xl bg-stone-50 p-4 dark:bg-stone-900"><p className={`text-xs ${muted}`}>Collected package revenue</p><p className="mt-1 text-2xl font-semibold">{money(stats.groupAdventureRevenue)}</p><p className={`mt-1 text-[11px] ${muted}`}>Paid bookings, excluding cancellations</p></div>
          <div className="rounded-2xl bg-stone-50 p-4 dark:bg-stone-900"><p className={`text-xs ${muted}`}>Completed packages</p><p className="mt-1 text-2xl font-semibold">{stats.completedGroupAdventureBookings || 0}</p><p className={`mt-1 text-[11px] ${muted}`}>{stats.cancelledGroupAdventureBookings || 0} cancelled</p></div>
        </div>
        <div className="p-5 sm:p-6"><div className="mb-4 flex items-center justify-between gap-3"><div><h3 className="text-sm font-semibold">Latest group adventure reservations</h3><p className={`mt-1 text-xs ${muted}`}>Most recent package bookings with customer and payment details.</p></div></div>
          {(data?.recentGroupAdventureBookings || []).length ? <div className="overflow-x-auto"><table className="w-full min-w-[900px] text-left text-sm"><thead className="bg-stone-50 text-[10px] uppercase tracking-wider text-stone-500 dark:bg-stone-900"><tr>{["Reference / Customer", "Stay dates", "Group", "Amount", "Payment", "Status"].map((label) => <th key={label} className="px-4 py-3">{label}</th>)}</tr></thead><tbody className="divide-y divide-stone-100 dark:divide-stone-800">{data.recentGroupAdventureBookings.map((item) => <tr key={item._id} className="cursor-pointer hover:bg-stone-50/70 dark:hover:bg-stone-900/50" onClick={() => navigate("/admin/group-adventure")}><td className="px-4 py-3.5"><p className="font-semibold">{item.bookingReference || "Group Adventure"}</p><p className="mt-0.5 text-xs">{item.contact?.name || "Guest"}</p><p className={`text-[11px] ${muted}`}>{item.contact?.email || "—"} · {item.contact?.phone || "—"}</p></td><td className="px-4 py-3.5 whitespace-nowrap">{date(item.checkIn)} – {date(item.checkOut)}<p className={`mt-0.5 text-[11px] ${muted}`}>Booked {dateTime(item.createdAt)}</p></td><td className="px-4 py-3.5">{item.groupSize || 0} guests</td><td className="px-4 py-3.5 whitespace-nowrap font-semibold">{money(item.pricing?.total)}<p className={`mt-0.5 text-[11px] font-normal ${muted}`}>{money(item.pricing?.perPerson)} / person</p></td><td className="px-4 py-3.5"><span className="capitalize">{item.payment?.method || "—"}</span><p className={`mt-0.5 text-[11px] ${item.payment?.status === "paid" ? "text-emerald-700 dark:text-emerald-400" : muted}`}>{item.payment?.status || "unknown"}</p></td><td className="px-4 py-3.5"><span className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase ${statusClass[item.status] || statusClass.pending}`}>{item.status}</span><p className={`mt-1 text-[11px] ${muted}`}>{item.campfire ? "Campfire included" : "No campfire"}</p></td></tr>)}</tbody></table></div> : <div className={`rounded-2xl bg-stone-50 px-4 py-8 text-center text-sm dark:bg-stone-900 ${muted}`}>No Group Adventure reservations yet.</div>}
        </div>
      </section>

      <section className="grid gap-5 xl:grid-cols-[1.55fr_1fr]">
        <div className={`${panel} p-5 sm:p-6`}>
          <PanelHeading title="Revenue overview" subtitle="Successful payments · last six months"/>
          <div className="flex flex-wrap items-end justify-between gap-3"><div><p className={`text-xs ${muted}`}>This month's collections</p><p className="mt-1 text-3xl font-semibold">{money(stats.thisMonthRevenue)}</p></div><div className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${revenueChange === null ? "bg-stone-100 text-stone-600 dark:bg-stone-800 dark:text-stone-300" : revenueChange >= 0 ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300" : "bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-300"}`}>{revenueChange === null ? <Activity size={13}/> : revenueChange >= 0 ? <ArrowUpRight size={13}/> : <ArrowDownRight size={13}/>} {revenueChange === null ? "No previous-month baseline" : `${Math.abs(revenueChange).toFixed(1)}% vs last month`}</div></div>
          <div className="mt-7 grid h-48 grid-cols-6 items-end gap-3 border-b border-stone-100 pb-2 dark:border-stone-800 sm:gap-5">
            {(data?.monthlyRevenue || []).map((item) => <div key={item.label} className="flex h-full min-w-0 flex-col items-center justify-end gap-2"><div className="flex h-full w-full items-end justify-center"><div title={`${item.label}: ${money(item.revenue)}`} className="w-full max-w-12 rounded-t-lg bg-gradient-to-t from-[#0b5a4d] to-[#4e9b82] transition-all duration-500" style={{ height: `${item.revenue > 0 ? Math.max(5, (item.revenue / maxRevenue) * 100) : 2}%` }}/></div><span className={`text-[11px] ${muted}`}>{item.label}</span></div>)}
          </div>
          <div className={`mt-3 flex items-center justify-between text-xs ${muted}`}><span>Revenue is based on payments marked as paid.</span><span>{(data?.monthlyRevenue || []).reduce((sum, item) => sum + (item.bookings || 0), 0)} paid transactions</span></div>
        </div>

        <div className={`${panel} p-5 sm:p-6`}>
          <PanelHeading title="Booking status" subtitle="Current reservation breakdown" to="/admin/bookings" onNavigate={navigate}/>
          <div className="space-y-5">
            {(data?.bookingStatuses || []).map((item) => {
              const total = Number(stats.totalBookings || 0);
              const percent = total ? (item.value / total) * 100 : 0;
              const bar = { Confirmed: "bg-emerald-500", Pending: "bg-amber-500", Completed: "bg-sky-500", Cancelled: "bg-red-400" }[item.label];
              return <div key={item.label}><div className="mb-2 flex items-center justify-between text-sm"><span className="text-stone-600 dark:text-stone-300">{item.label}</span><span className="font-semibold">{item.value}</span></div><div className="h-2 overflow-hidden rounded-full bg-stone-100 dark:bg-stone-800"><div className={`h-full rounded-full ${bar} transition-all duration-500`} style={{ width: `${percent}%` }}/></div></div>;
            })}
          </div>
          <div className="mt-6 grid grid-cols-2 gap-3 border-t border-stone-100 pt-5 dark:border-stone-800"><div><p className={`text-xs ${muted}`}>Arrivals next 7 days</p><p className="mt-1 text-2xl font-semibold">{stats.upcomingArrivals || 0}</p></div><div><p className={`text-xs ${muted}`}>Completed stays</p><p className="mt-1 text-2xl font-semibold">{stats.completedBookings || 0}</p></div></div>
        </div>
      </section>

      <section className="grid items-start gap-5 xl:grid-cols-2">
        <div className={`${panel} overflow-hidden`}>
          <div className="p-5 sm:p-6"><PanelHeading title="Recent bookings" subtitle="Latest guest reservations" to="/admin/bookings" onNavigate={navigate}/></div>
          <div className="overflow-x-auto"><table className="w-full min-w-[570px] text-left text-sm"><thead className="bg-stone-50 text-[10px] uppercase tracking-wider text-stone-500 dark:bg-stone-900"><tr>{["Guest / reference", "Room", "Amount", "Status"].map((x) => <th key={x} className="px-5 py-3">{x}</th>)}</tr></thead><tbody className="divide-y divide-stone-100 dark:divide-stone-800">{(data?.recentBookings || []).map((item) => <tr key={item._id} className="hover:bg-stone-50/70 dark:hover:bg-stone-900/50"><td className="px-5 py-3.5"><p className="font-semibold">{item.guest?.name || "Guest"}</p><p className={`mt-0.5 text-[11px] ${muted}`}>{item.bookingReference || item._id?.slice(-8)}</p></td><td className="px-5 py-3.5">{item.room?.title || "—"}<p className={`mt-0.5 text-[11px] ${muted}`}>{date(item.checkIn)} – {date(item.checkOut)}</p></td><td className="whitespace-nowrap px-5 py-3.5 font-semibold">{money(item.totalAmount)}</td><td className="px-5 py-3.5"><span className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase ${statusClass[item.status] || statusClass.pending}`}>{item.status}</span></td></tr>)}</tbody></table></div>
          {!data?.recentBookings?.length && <p className={`px-6 py-10 text-center text-sm ${muted}`}>No bookings to display yet.</p>}
        </div>

        <div className={`${panel} overflow-hidden`}>
          <div className="p-5 sm:p-6"><PanelHeading title="Latest enquiries" subtitle="Messages from your website contact form" to="/admin/contacts" onNavigate={navigate}/></div>
          <div className="divide-y divide-stone-100 dark:divide-stone-800">{(data?.recentContacts || []).map((item) => <button key={item._id} onClick={() => navigate("/admin/contacts")} className="flex w-full items-start gap-3 px-5 py-4 text-left transition hover:bg-stone-50 dark:hover:bg-stone-900/50"><span className="mt-0.5 rounded-xl bg-amber-50 p-2.5 text-amber-700 dark:bg-amber-900/25 dark:text-amber-300"><MessageSquareText size={17}/></span><span className="min-w-0 flex-1"><span className="flex flex-wrap items-center justify-between gap-2"><span className="font-semibold">{item.firstName} {item.lastName}</span><span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${statusClass[item.status] || statusClass.new}`}>{item.status || "new"}</span></span><span className={`mt-1 block truncate text-xs ${muted}`}>{item.message}</span><span className={`mt-1.5 block text-[11px] ${muted}`}>{item.email} · {dateTime(item.createdAt)}</span></span></button>)}</div>
          {!data?.recentContacts?.length && <p className={`px-6 py-10 text-center text-sm ${muted}`}>No enquiries received yet.</p>}
          <div className="flex items-center justify-between border-t border-stone-100 px-5 py-4 dark:border-stone-800"><span className={`text-xs ${muted}`}>{stats.newContacts || 0} new enquiries need attention</span><button onClick={() => navigate("/admin/contacts")} className="text-xs font-semibold text-amber-700 dark:text-amber-400">Manage contacts <ArrowRight className="ml-1 inline" size={13}/></button></div>
        </div>
      </section>

      <section className={`${panel} p-5 sm:p-6`}>
        <PanelHeading title="Upcoming arrivals" subtitle="Confirmed guests checking in over the next seven days" to="/admin/bookings" onNavigate={navigate}/>
        {data?.upcomingArrivals?.length ? <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{data.upcomingArrivals.map((item) => <div key={item._id} className="flex items-center gap-3 rounded-2xl border border-stone-100 p-4 dark:border-stone-800"><span className="rounded-xl bg-emerald-50 p-3 text-emerald-700 dark:bg-emerald-900/25 dark:text-emerald-300"><CalendarClock size={19}/></span><div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{item.guest?.name || "Guest"}</p><p className={`mt-0.5 truncate text-xs ${muted}`}>{item.room?.title || "Room"} · {item.units || 1} unit(s)</p><p className="mt-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">Check-in {date(item.checkIn)}</p></div></div>)}</div> : <div className={`rounded-2xl bg-stone-50 px-4 py-8 text-center text-sm dark:bg-stone-900 ${muted}`}><CheckCircle2 className="mx-auto mb-2 opacity-50" size={22}/>No confirmed arrivals scheduled for the next seven days.</div>}
      </section>
      <div className={`flex flex-wrap items-center justify-between gap-2 text-[11px] ${muted}`}><span>Live data from Vanavass Resort records.</span><span>Last refreshed: {lastUpdated ? lastUpdated.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }) : "—"}</span></div>
    </div>
  );
}
