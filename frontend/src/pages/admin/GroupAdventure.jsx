import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { RefreshCw, Save, Plus, Pencil } from "lucide-react";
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
  const [createOpen, setCreateOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [newBooking, setNewBooking] = useState({ checkIn: "", groupSize: 1, name: "", phone: "", campfire: false, requests: "" });
  const [editOpen, setEditOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editId, setEditId] = useState("");
  const [editForm, setEditForm] = useState({});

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

  const startEdit = (item) => {
    setEditId(item._id);
    setEditForm({ checkIn: item.checkIn?.slice(0,10) || "", groupSize: item.groupSize || 1, name: item.contact?.name || "", email: item.contact?.email || "", phone: item.contact?.phone || "", campfire: Boolean(item.campfire), requests: item.requests || "" });
    setEditOpen(true);
  };
  const saveEdit = async (e) => {
    e.preventDefault(); setEditing(true);
    try {
      await api(`/group-adventure/admin/bookings/${editId}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(editForm) });
      toast.success("Group Adventure booking updated."); setEditOpen(false); loadBookings();
    } catch (e) { toast.error(e.message || "Unable to update Group Adventure booking."); }
    finally { setEditing(false); }
  };

  const createBooking = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      await api("/group-adventure/admin/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newBooking),
      });
      toast.success("Group Adventure booking created.");
      setCreateOpen(false);
      setNewBooking({ checkIn: "", groupSize: 1, name: "", phone: "", campfire: false, requests: "" });
      loadBookings();
    } catch (e) {
      toast.error(e.message || "Unable to create Group Adventure booking.");
    } finally {
      setCreating(false);
    }
  };

  return <div className="animate-[vika-admin-pop_.35s_ease-out] space-y-7">
    <SectionTitle eyebrow="Reservations · Special experiences" title="Group Adventure Package" description="Configure per-person tariff, accommodation and jeep safari capacity, and manage instant package bookings." action={<button onClick={() => { loadSettings(); loadBookings(); }} className={btn + " border border-stone-200 dark:border-stone-700"}><RefreshCw size={15}/>Refresh</button>}/>
    <div className="flex justify-end">
      <button type="button" onClick={() => setCreateOpen(true)} className={btn + " inline-flex items-center gap-2 bg-[#0b5a4d] px-4 py-2.5 text-white hover:bg-[#08483e]"}>
        <Plus size={16}/> Add Group Adventure
      </button>
    </div>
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
      {loading ? <div className={`p-10 text-center ${muted}`}>Loading package bookings…</div> : <div className="overflow-x-auto"><table className="w-full min-w-[850px] text-left text-sm"><thead className="bg-stone-50 text-xs uppercase tracking-wider text-stone-500 dark:bg-stone-900"><tr>{["Reference","Contact","Date","Group","Amount","Payment","Status",""].map((x) => <th key={x} className="px-5 py-4">{x}</th>)}</tr></thead><tbody className="divide-y divide-stone-100 dark:divide-stone-800">{items.map((item) => <tr key={item._id}><td className="px-5 py-4 font-semibold">{item.bookingReference}</td><td className="px-5 py-4"><p className="font-medium">{item.contact?.name}</p><p className={muted + " text-xs"}>{item.contact?.email}</p><p className={muted + " text-xs"}>{item.contact?.phone}</p></td><td className="px-5 py-4">{date(item.checkIn)} – {date(item.checkOut)}</td><td className="px-5 py-4">{item.groupSize} guests</td><td className="px-5 py-4 font-semibold">{money(item.pricing?.total)}</td><td className="px-5 py-4"><span className="capitalize">{item.payment?.method || "Razorpay"}</span><p className="text-xs text-emerald-700">Paid</p></td><td className="px-5 py-4"><select value={item.status} onChange={(e) => updateStatus(item, e.target.value)} className={input + " min-w-32 py-2 capitalize"}><option value="confirmed">Confirmed</option><option value="completed">Completed</option><option value="cancelled">Cancelled</option></select></td><td className="px-5 py-4"><button type="button" onClick={() => startEdit(item)} className={btn + " inline-flex items-center gap-1 border border-stone-200 dark:border-stone-700"}><Pencil size={14}/>Edit</button></td></tr>)}</tbody></table>{!items.length && <div className={`p-10 text-center ${muted}`}>No group package bookings found.</div>}</div>}
      <div className="flex items-center justify-between border-t border-stone-100 px-5 py-4 text-sm dark:border-stone-800"><span className={muted}>Page {pagination.page || page} of {pagination.pages || 1}</span><div className="flex gap-2"><button disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className={btn + " border border-stone-200 dark:border-stone-700"}>Previous</button><button disabled={page >= (pagination.pages || 1)} onClick={() => setPage((p) => p + 1)} className={btn + " border border-stone-200 dark:border-stone-700"}>Next</button></div></div>
    </section>
    {editOpen && <div className="fixed inset-0 z-[120] grid place-items-center bg-black/50 p-4" onClick={() => setEditOpen(false)}>
      <form onSubmit={saveEdit} onClick={(e) => e.stopPropagation()} className={`${panel} max-h-[90vh] w-full max-w-xl space-y-4 overflow-y-auto p-6`}>
        <div className="flex items-center justify-between"><h2 className="text-xl font-semibold">Edit Group Adventure booking</h2><button type="button" onClick={() => setEditOpen(false)}>✕</button></div>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="text-sm font-medium">Check-in date *<input required type="date" min={new Date().toISOString().slice(0,10)} value={editForm.checkIn||""} onChange={e=>setEditForm({...editForm,checkIn:e.target.value})} className={input+" mt-1.5"}/></label>
          <label className="text-sm font-medium">Group size *<input required type="number" min="1" max={settings.maxGuestsPerBooking} value={editForm.groupSize||1} onChange={e=>setEditForm({...editForm,groupSize:e.target.value})} className={input+" mt-1.5"}/></label>
          <label className="text-sm font-medium">Customer name *<input required value={editForm.name||""} onChange={e=>setEditForm({...editForm,name:e.target.value})} className={input+" mt-1.5"}/></label>
          <label className="text-sm font-medium">Mobile number *<input required type="tel" value={editForm.phone||""} onChange={e=>setEditForm({...editForm,phone:e.target.value})} className={input+" mt-1.5"}/></label>
          <label className="text-sm font-medium sm:col-span-2">Email (optional)<input type="email" value={editForm.email||""} onChange={e=>setEditForm({...editForm,email:e.target.value})} className={input+" mt-1.5"}/></label>
          <label className="flex items-center gap-2 text-sm sm:col-span-2"><input type="checkbox" checked={Boolean(editForm.campfire)} disabled={!settings.campfireAvailable} onChange={e=>setEditForm({...editForm,campfire:e.target.checked})} className="size-4 accent-amber-700"/>Campfire add-on</label>
          <label className="text-sm font-medium sm:col-span-2">Special requests<textarea value={editForm.requests||""} onChange={e=>setEditForm({...editForm,requests:e.target.value})} className={input+" mt-1.5"}/></label>
        </div>
        <div className="rounded-xl bg-stone-50 p-4 text-sm dark:bg-stone-900"><div className="flex justify-between"><span className={muted}>Updated total</span><strong>{money(Number(settings.pricePerPerson||0)*Number(editForm.groupSize||0)+(editForm.campfire?Number(settings.campfirePrice||0):0))}</strong></div></div>
        <div className="flex justify-end gap-2"><button type="button" onClick={()=>setEditOpen(false)} className={btn+" border border-stone-200 dark:border-stone-700"}>Cancel</button><button disabled={editing} className={btn+" bg-[#0b5a4d] text-white"}>{editing?"Saving…":"Save changes"}</button></div>
      </form>
    </div>}
    {createOpen && <div className="fixed inset-0 z-[110] grid place-items-center bg-black/50 p-4" onClick={() => setCreateOpen(false)}>
      <form onSubmit={createBooking} onClick={(e) => e.stopPropagation()} className={`${panel} max-h-[90vh] w-full max-w-xl space-y-4 overflow-y-auto p-6`}>
        <div className="flex items-center justify-between"><h2 className="text-xl font-semibold">Add Group Adventure booking</h2><button type="button" onClick={() => setCreateOpen(false)}>✕</button></div>
        <p className={muted + " text-sm"}>Admin-created reservation. Payment will remain pending / pay at property.</p>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="text-sm font-medium">Check-in date *<input required type="date" min={new Date().toISOString().slice(0,10)} value={newBooking.checkIn} onChange={(e) => setNewBooking({ ...newBooking, checkIn: e.target.value })} className={input + " mt-1.5"}/></label>
          <label className="text-sm font-medium">Group size *<input required type="number" min="1" max={settings.maxGuestsPerBooking} value={newBooking.groupSize} onChange={(e) => setNewBooking({ ...newBooking, groupSize: e.target.value })} className={input + " mt-1.5"}/></label>
          <label className="text-sm font-medium">Customer name *<input required value={newBooking.name} onChange={(e) => setNewBooking({ ...newBooking, name: e.target.value })} className={input + " mt-1.5"}/></label>
          <label className="text-sm font-medium">Mobile number *<input required type="tel" value={newBooking.phone} onChange={(e) => setNewBooking({ ...newBooking, phone: e.target.value })} className={input + " mt-1.5"}/></label>
          <label className="flex items-center gap-2 text-sm sm:col-span-2"><input type="checkbox" checked={newBooking.campfire} disabled={!settings.campfireAvailable} onChange={(e) => setNewBooking({ ...newBooking, campfire: e.target.checked })} className="size-4 accent-amber-700"/>Include campfire add-on {settings.campfireAvailable ? `(${money(settings.campfirePrice)})` : "(currently unavailable)"}</label>
          <label className="text-sm font-medium sm:col-span-2">Special requests<textarea value={newBooking.requests} onChange={(e) => setNewBooking({ ...newBooking, requests: e.target.value })} className={input + " mt-1.5"}/></label>
        </div>
        <div className="rounded-xl bg-stone-50 p-4 text-sm dark:bg-stone-900"><div className="flex justify-between"><span className={muted}>Price per person</span><strong>{money(settings.pricePerPerson)}</strong></div><div className="mt-1 flex justify-between"><span className={muted}>Estimated total</span><strong>{money(Number(settings.pricePerPerson || 0) * Number(newBooking.groupSize || 0) + (newBooking.campfire ? Number(settings.campfirePrice || 0) : 0))}</strong></div></div>
        <div className="flex justify-end gap-2"><button type="button" onClick={() => setCreateOpen(false)} className={btn + " border border-stone-200 dark:border-stone-700"}>Cancel</button><button disabled={creating} className={btn + " bg-[#0b5a4d] text-white"}>{creating ? "Creating…" : "Create booking"}</button></div>
      </form>
    </div>}
  </div>;
}
