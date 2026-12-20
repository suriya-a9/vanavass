import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { RefreshCw, Save } from "lucide-react";
import { input, btn } from "../../admin/components/shared";
import { api, panel, muted, SectionTitle } from "../../admin/components/inventoryShared";

const money = (n) => `₹${Number(n || 0).toLocaleString("en-IN")}`;
const date = (v) => v ? new Date(v).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" }) : "—";
const defaults = { isActive: true, pricePerPerson: 2700, accommodationCapacity: 30, jeepCapacity: 30, maxGuestsPerBooking: 50, campfireAvailable: false, campfirePrice: 0 };

export default function AdminGroupAdventure() {
  const [settings, setSettings] = useState(defaults);
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadSettings = useCallback(async () => {
    try { setSettings({ ...defaults, ...(await api("/group-adventure/admin/settings")) }); }
    catch (e) { toast.error(e.message || "Unable to load package settings."); }
  }, []);
  const loadBookings = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({ page: String(page), limit: "20" });
      if (status) qs.set("status", status);
      const result = await api(`/group-adventure/admin/bookings?${qs}`);
      setItems(result.items || []);
      setPagination(result.pagination || { page: 1, pages: 1, total: 0 });
    } catch (e) { toast.error(e.message || "Unable to load package bookings."); }
    finally { setLoading(false); }
  }, [page, status]);

  useEffect(() => { loadSettings(); }, [loadSettings]);
  useEffect(() => { loadBookings(); }, [loadBookings]);

  const save = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      const saved = await api("/group-adventure/admin/settings", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(settings) });
      setSettings({ ...defaults, ...saved });
      toast.success("Group adventure settings saved.");
    } catch (e) { toast.error(e.message); }
    finally { setSaving(false); }
  };
  const updateStatus = async (item, next) => {
    try {
      await api(`/group-adventure/admin/bookings/${item._id}/status`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: next }) });
      toast.success("Package booking updated."); loadBookings();
    } catch (e) { toast.error(e.message); }
  };
  const field = (key, value) => setSettings((s) => ({ ...s, [key]: value }));

  return <div className="animate-[vika-admin-pop_.35s_ease-out] space-y-7">
    <SectionTitle eyebrow="Reservations · Special experiences" title="Group Adventure Package" description="Configure per-person tariff, accommodation and jeep safari capacity, and manage instant package bookings." action={<button onClick={() => { loadSettings(); loadBookings(); }} className={btn + " border border-stone-200 dark:border-stone-700"}><RefreshCw size={15}/>Refresh</button>}/>
    <form onSubmit={save} className={`${panel} p-5 sm:p-7`}>
      <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-lg font-semibold">Package configuration</h2><p className={`mt-1 text-sm ${muted}`}>Per-person tariff must remain between ₹2,700 and ₹3,200.</p></div><label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={Boolean(settings.isActive)} onChange={(e) => field("isActive", e.target.checked)} className="size-4 accent-amber-700"/>Accept bookings</label></div>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <label className="text-sm font-medium">Price per person (₹)<input required type="number" min="2700" max="3200" step="50" value={settings.pricePerPerson} onChange={(e) => field("pricePerPerson", e.target.value)} className={input + " mt-1.5"}/></label>
        <label className="text-sm font-medium">Accommodation capacity (guests / date)<input required type="number" min="1" value={settings.accommodationCapacity} onChange={(e) => field("accommodationCapacity", e.target.value)} className={input + " mt-1.5"}/></label>
        <label className="text-sm font-medium">Jeep safari capacity (guests / date)<input required type="number" min="1" value={settings.jeepCapacity} onChange={(e) => field("jeepCapacity", e.target.value)} className={input + " mt-1.5"}/></label>
        <label className="text-sm font-medium">Maximum guests per booking<input required type="number" min="1" max="100" value={settings.maxGuestsPerBooking} onChange={(e) => field("maxGuestsPerBooking", e.target.value)} className={input + " mt-1.5"}/></label>
        <label className="text-sm font-medium">Campfire add-on price (₹)<input required type="number" min="0" value={settings.campfirePrice} onChange={(e) => field("campfirePrice", e.target.value)} className={input + " mt-1.5"}/></label>
        <label className="flex items-center gap-2 self-end pb-3 text-sm font-medium"><input type="checkbox" checked={Boolean(settings.campfireAvailable)} onChange={(e) => field("campfireAvailable", e.target.checked)} className="size-4 accent-amber-700"/>Offer campfire add-on</label>
      </div>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-stone-50 p-4 dark:bg-stone-900"><div className="text-sm"><p className="font-semibold">Package duration: 1 Night / 2 Days</p><p className={`mt-1 ${muted}`}>Accommodation and jeep safari capacities are checked independently for each check-in date.</p></div><button disabled={saving} className={btn + " bg-[#0b5a4d] text-white hover:bg-[#073f38]"}><Save size={16}/>{saving ? "Saving…" : "Save settings"}</button></div>
    </form>

    <section className={`${panel} overflow-hidden`}>
      <div className="flex flex-wrap items-center justify-between gap-3 p-5 sm:p-6"><div><h2 className="text-lg font-semibold">Package reservations</h2><p className={`mt-1 text-sm ${muted}`}>{pagination.total} total group bookings</p></div><select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className={input + " w-auto py-2.5"}><option value="">All statuses</option><option value="confirmed">Confirmed</option><option value="cancelled">Cancelled</option><option value="completed">Completed</option></select></div>
      {loading ? <div className={`p-10 text-center ${muted}`}>Loading package bookings…</div> : <div className="overflow-x-auto"><table className="w-full min-w-[850px] text-left text-sm"><thead className="bg-stone-50 text-xs uppercase tracking-wider text-stone-500 dark:bg-stone-900"><tr>{["Reference","Contact","Date","Group","Amount","Payment","Status"].map((x) => <th key={x} className="px-5 py-4">{x}</th>)}</tr></thead><tbody className="divide-y divide-stone-100 dark:divide-stone-800">{items.map((item) => <tr key={item._id}><td className="px-5 py-4 font-semibold">{item.bookingReference}</td><td className="px-5 py-4"><p className="font-medium">{item.contact?.name}</p><p className={muted + " text-xs"}>{item.contact?.email}</p><p className={muted + " text-xs"}>{item.contact?.phone}</p></td><td className="px-5 py-4">{date(item.checkIn)} – {date(item.checkOut)}</td><td className="px-5 py-4">{item.groupSize} guests</td><td className="px-5 py-4 font-semibold">{money(item.pricing?.total)}</td><td className="px-5 py-4"><span className="capitalize">{item.payment?.method || "Razorpay"}</span><p className="text-xs text-emerald-700">Paid</p></td><td className="px-5 py-4"><select value={item.status} onChange={(e) => updateStatus(item, e.target.value)} className={input + " min-w-32 py-2 capitalize"}><option value="confirmed">Confirmed</option><option value="completed">Completed</option><option value="cancelled">Cancelled</option></select></td></tr>)}</tbody></table>{!items.length && <div className={`p-10 text-center ${muted}`}>No group package bookings found.</div>}</div>}
      <div className="flex items-center justify-between border-t border-stone-100 px-5 py-4 text-sm dark:border-stone-800"><span className={muted}>Page {pagination.page || page} of {pagination.pages || 1}</span><div className="flex gap-2"><button disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className={btn + " border border-stone-200 dark:border-stone-700"}>Previous</button><button disabled={page >= (pagination.pages || 1)} onClick={() => setPage((p) => p + 1)} className={btn + " border border-stone-200 dark:border-stone-700"}>Next</button></div></div>
    </section>
  </div>;
}
