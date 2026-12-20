import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Search, RefreshCw, Eye, Plus, Pencil } from "lucide-react";
import { input, btn } from "../../admin/components/shared";
import Pagination from "../../admin/components/Pagination";
import { api, panel, muted, SectionTitle } from "../../admin/components/inventoryShared";

const money = (n) => `₹${Number(n || 0).toLocaleString("en-IN")}`;
const date = (v) =>
  v
    ? new Date(v).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" })
    : "—";

export default function AdminBookings() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ pages: 1, total: 0 });
  const [selected, setSelected] = useState(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [rooms, setRooms] = useState([]);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({ room: "", checkIn: "", checkOut: "", adults: 1, children: 0, units: 1, name: "", email: "", phone: "", specialRequests: "" });
  const [editOpen, setEditOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({});

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({ page, limit: 20 });
      if (status) qs.set("status", status);
      if (search.trim()) qs.set("search", search.trim());
      const result = await api(`/booking/admin/list?${qs}`);
      const rows = Array.isArray(result) ? result : result?.items || [];
      setItems(rows);
      setPagination(
        result?.pagination || {
          page: 1,
          pages: 1,
          total: rows.length,
        }
      );
    } catch (error) {
      setItems([]);
      setPagination({ page: 1, pages: 1, total: 0 });
      toast.error(error.message || "Unable to load bookings");
    } finally {
      setLoading(false);
    }
  }, [page, status, search]);

  useEffect(() => {
    load();
  }, [load]);

  async function openCreate() {
    try {
      const data = await api("/room/admin/list");
      setRooms(Array.isArray(data) ? data : data?.items || []);
      setCreateOpen(true);
    } catch (error) {
      toast.error(error.message || "Unable to load rooms");
    }
  }

  async function createBooking(e) {
    e.preventDefault();
    setCreating(true);
    try {
      await api("/booking/admin/manual", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      toast.success("Booking created successfully");
      setCreateOpen(false);
      setForm({ room: "", checkIn: "", checkOut: "", adults: 1, children: 0, units: 1, name: "", email: "", phone: "", specialRequests: "" });
      load();
    } catch (error) {
      toast.error(error.message || "Unable to create booking");
    } finally {
      setCreating(false);
    }
  }

  async function openEdit(item) {
    try {
      const data = await api("/room/admin/list");
      setRooms(Array.isArray(data) ? data : data?.items || []);
      setEditForm({
        room: item.room?._id || item.room || "", checkIn: item.checkIn?.slice(0,10) || "",
        checkOut: item.checkOut?.slice(0,10) || "", adults: item.adults || 1, children: item.children || 0,
        units: item.units || 1, name: item.guest?.name || "", email: item.guest?.email || "",
        phone: item.guest?.phone || "", specialRequests: item.guest?.specialRequests || "",
      });
      setSelected(item);
      setEditOpen(true);
    } catch (error) { toast.error(error.message || "Unable to load rooms"); }
  }

  async function saveEdit(e) {
    e.preventDefault(); if (!selected) return; setEditing(true);
    try {
      await api(`/booking/admin/${selected._id}/edit`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(editForm) });
      toast.success("Booking details updated"); setEditOpen(false); setSelected(null); load();
    } catch (error) { toast.error(error.message || "Unable to update booking"); }
    finally { setEditing(false); }
  }

  async function updateStatus(item, nextStatus) {
    try {
      await api(`/booking/admin/${item._id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      toast.success("Booking updated");
      setSelected(null);
      load();
    } catch (error) {
      toast.error(error.message);
    }
  }

  async function updateVisitStatus(item, nextVisitStatus) {
    try {
      await api(`/booking/admin/${item._id}/visit-status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ visitStatus: nextVisitStatus }),
      });
      toast.success(nextVisitStatus === "visited" ? "Guest marked as visited" : "Guest marked as not visited");
      setSelected((current) => current ? { ...current, visitStatus: nextVisitStatus } : current);
      load();
    } catch (error) {
      toast.error(error.message || "Unable to update guest visit status");
    }
  }

  async function updateCodPaymentStatus(item, paymentStatus) {
    try {
      const updated = await api(`/booking/admin/${item._id}/payment-status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paymentStatus }),
      });
      toast.success("COD payment status updated");
      setSelected((current) => current ? { ...current, ...(updated || {}), paymentStatus } : current);
      load();
    } catch (error) {
      toast.error(error.message || "Unable to update COD payment status");
    }
  }

  return (
    <div className="animate-[vika-admin-pop_.35s_ease-out] space-y-7">
      <SectionTitle
        eyebrow="Reservations"
        title="Bookings"
        description="Review guest reservations, stay details and booking status."
      />
      <div className="flex justify-end">
        <button
          type="button"
          onClick={openCreate}
          className={btn + " inline-flex items-center gap-2 bg-[#0b5a4d] px-4 py-2.5 text-white hover:bg-[#08483e]"}
        >
          <Plus size={16} />
          Create booking
        </button>
      </div>
      <div className={`${panel} p-3 sm:p-4`}>
        <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
          <div className="relative min-w-0 flex-1 sm:max-w-xs">
            <Search size={16} className="absolute left-3 top-3.5 text-stone-400" />
            <input
              className={input + " pl-9 py-2.5"}
              placeholder="Reference, guest, email or phone"
              value={search}
              onChange={(e) => {
                setPage(1);
                setSearch(e.target.value);
              }}
            />
          </div>
          <select
            className={input + " sm:w-48 py-2.5"}
            value={status}
            onChange={(e) => {
              setPage(1);
              setStatus(e.target.value);
            }}
          >
            <option value="">All statuses</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="cancelled">Cancelled</option>
            <option value="completed">Completed</option>
          </select>
          <button onClick={load} className={btn + " border border-stone-200 px-3 dark:border-stone-700"}>
            <RefreshCw size={16} />
          </button>
        </div>
      </div>
      <div className={`${panel} overflow-hidden`}>
        {loading ? (
          <div className={`p-12 text-center ${muted}`}>Loading bookings…</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="bg-stone-50 text-xs uppercase tracking-wider text-stone-500 dark:bg-stone-900">
                <tr>
                  {[
                    "Reference",
                    "Primary guest",
                    "Room",
                    "Stay dates",
                    "Guests",
                    "Amount",
                    "Payment",
                    "Status",
                    "",
                  ].map((x) => (
                    <th key={x} className="px-5 py-4">
                      {x}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 dark:divide-stone-800">
                {items.map((item) => (
                  <tr key={item._id} className="hover:bg-stone-50/70 dark:hover:bg-stone-900/50">
                    <td className="px-5 py-4 font-semibold">
                      {item.bookingReference || item._id.slice(-8).toUpperCase()}
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-medium">{item.guest?.name || "—"}</p>
                      <p className={`text-xs ${muted}`}>{item.guest?.email}</p>
                      <p className={`text-xs ${muted}`}>{item.guest?.phone}</p>
                    </td>
                    <td className="px-5 py-4">{item.room?.title || "—"}</td>
                    <td className="px-5 py-4 whitespace-nowrap">
                      {date(item.checkIn)} – {date(item.checkOut)}
                    </td>
                    <td className="px-5 py-4">
                      {item.adults} adult · {item.children} child
                    </td>
                    <td className="px-5 py-4 font-semibold">{money(item.totalAmount)}</td>
                    <td className="px-5 py-4">
                      <p className="text-xs font-medium uppercase">{item.paymentMethod === "cod" ? "COD" : item.paymentMethod === "online" ? "Online" : item.paymentMethod?.replaceAll("_", " ")}</p>
                      <p className={`text-xs capitalize ${muted}`}>{item.paymentStatus || "pending"}</p>
                    </td>
                    <td className="px-5 py-4">
                      <span className="rounded-full bg-stone-100 px-3 py-1 text-[10px] font-bold uppercase dark:bg-stone-800">
                        {item.status}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <button
                        onClick={() => setSelected(item)}
                        className="rounded-lg p-2 text-stone-500 hover:bg-stone-100"
                      >
                        <Eye size={17} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!items.length && <div className={`p-12 text-center ${muted}`}>No bookings found.</div>}
          </div>
        )}
        <Pagination
          page={page}
          pages={pagination.pages || 1}
          total={pagination.total || 0}
          pageSize={20}
          onChange={setPage}
        />
      </div>
      {createOpen && (
        <div className="fixed inset-0 z-[110] grid place-items-center bg-black/50 p-4" onClick={() => setCreateOpen(false)}>
          <form onSubmit={createBooking} onClick={(e) => e.stopPropagation()} className={`${panel} max-h-[90vh] w-full max-w-2xl space-y-4 overflow-y-auto p-6`}>
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Create room booking</h2>
              <button type="button" onClick={() => setCreateOpen(false)}>✕</button>
            </div>
            <p className={`${muted} text-sm`}>Created manually by admin. Payment is recorded as pending / pay at property.</p>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="text-sm">Room<select required className={input + " mt-1"} value={form.room} onChange={(e) => setForm({ ...form, room: e.target.value })}><option value="">Select room</option>{rooms.map((r) => <option key={r._id} value={r._id}>{r.title}</option>)}</select></label>
              <label className="text-sm">Check-in<input required type="date" className={input + " mt-1"} value={form.checkIn} onChange={(e) => setForm({ ...form, checkIn: e.target.value })}/></label>
              <label className="text-sm">Check-out<input required type="date" min={form.checkIn} className={input + " mt-1"} value={form.checkOut} onChange={(e) => setForm({ ...form, checkOut: e.target.value })}/></label>
              <label className="text-sm">Adults<input required type="number" min="1" className={input + " mt-1"} value={form.adults} onChange={(e) => setForm({ ...form, adults: e.target.value })}/></label>
              <label className="text-sm">Children<input type="number" min="0" className={input + " mt-1"} value={form.children} onChange={(e) => setForm({ ...form, children: e.target.value })}/></label>
              <label className="text-sm">Room units<input type="number" min="1" className={input + " mt-1"} value={form.units} onChange={(e) => setForm({ ...form, units: e.target.value })}/></label>
              <label className="text-sm">Customer name *<input required className={input + " mt-1"} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}/></label>
              <label className="text-sm">Mobile number *<input required type="tel" className={input + " mt-1"} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })}/></label>
              <label className="text-sm sm:col-span-2">Email (optional)<input type="email" className={input + " mt-1"} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}/></label>
              <label className="text-sm sm:col-span-2">Special requests<textarea className={input + " mt-1"} value={form.specialRequests} onChange={(e) => setForm({ ...form, specialRequests: e.target.value })}/></label>
            </div>
            <div className="flex justify-end gap-2"><button type="button" onClick={() => setCreateOpen(false)} className={btn + " border border-stone-200 dark:border-stone-700"}>Cancel</button><button disabled={creating} className={btn + " bg-[#0b5a4d] text-white"}>{creating ? "Creating…" : "Create booking"}</button></div>
          </form>
        </div>
      )}
      {editOpen && (
        <div className="fixed inset-0 z-[120] grid place-items-center bg-black/50 p-4" onClick={() => setEditOpen(false)}>
          <form onSubmit={saveEdit} onClick={(e) => e.stopPropagation()} className={`${panel} max-h-[90vh] w-full max-w-2xl space-y-4 overflow-y-auto p-6`}>
            <h2 className="text-xl font-semibold">Edit room booking</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="text-sm">Room<select required className={input+" mt-1"} value={editForm.room||""} onChange={e=>setEditForm({...editForm,room:e.target.value})}><option value="">Select room</option>{rooms.map(r=><option key={r._id} value={r._id}>{r.title}</option>)}</select></label>
              <label className="text-sm">Check-in<input required type="date" className={input+" mt-1"} value={editForm.checkIn||""} onChange={e=>setEditForm({...editForm,checkIn:e.target.value})}/></label>
              <label className="text-sm">Check-out<input required type="date" min={editForm.checkIn} className={input+" mt-1"} value={editForm.checkOut||""} onChange={e=>setEditForm({...editForm,checkOut:e.target.value})}/></label>
              <label className="text-sm">Adults<input required type="number" min="1" className={input+" mt-1"} value={editForm.adults||1} onChange={e=>setEditForm({...editForm,adults:e.target.value})}/></label>
              <label className="text-sm">Children<input type="number" min="0" className={input+" mt-1"} value={editForm.children??0} onChange={e=>setEditForm({...editForm,children:e.target.value})}/></label>
              <label className="text-sm">Room units<input type="number" min="1" className={input+" mt-1"} value={editForm.units||1} onChange={e=>setEditForm({...editForm,units:e.target.value})}/></label>
              <label className="text-sm">Customer name *<input required className={input+" mt-1"} value={editForm.name||""} onChange={e=>setEditForm({...editForm,name:e.target.value})}/></label>
              <label className="text-sm">Mobile number *<input required type="tel" className={input+" mt-1"} value={editForm.phone||""} onChange={e=>setEditForm({...editForm,phone:e.target.value})}/></label>
              <label className="text-sm sm:col-span-2">Email (optional)<input type="email" className={input+" mt-1"} value={editForm.email||""} onChange={e=>setEditForm({...editForm,email:e.target.value})}/></label>
              <label className="text-sm sm:col-span-2">Special requests<textarea className={input+" mt-1"} value={editForm.specialRequests||""} onChange={e=>setEditForm({...editForm,specialRequests:e.target.value})}/></label>
            </div>
            <div className="flex justify-end gap-2"><button type="button" onClick={()=>setEditOpen(false)} className={btn+" border border-stone-200 dark:border-stone-700"}>Cancel</button><button disabled={editing} className={btn+" bg-[#0b5a4d] text-white"}>{editing?"Saving…":"Save changes"}</button></div>
          </form>
        </div>
      )}
      {selected && (
        <div
          className="fixed inset-0 z-[100] grid place-items-center bg-black/50 p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className={`${panel} max-h-[90vh] w-full max-w-2xl overflow-y-auto p-6`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs uppercase tracking-widest text-amber-600">Reservation</p>
                <h2 className="mt-1 text-xl font-semibold">{selected.bookingReference}</h2>
              </div>
              <button onClick={() => setSelected(null)}>✕</button>
            </div>
            <div className="mt-5 grid gap-4 sm:grid-cols-2 text-sm">
              <div>
                <p className={muted}>Primary contact</p>
                <p>{selected.guest?.name}</p>
                <p>{selected.guest?.email}</p>
                <p>{selected.guest?.phone}</p>
              </div>
              <div>
                <p className={muted}>Room and dates</p>
                <p>{selected.room?.title}</p>
                <p>
                  {date(selected.checkIn)} – {date(selected.checkOut)}
                </p>
                <p>{selected.units} room(s)</p>
              </div>
              <div>
                <p className={muted}>Payment</p>
                <p>{selected.paymentMethod?.replaceAll("_", " ")}</p>
                <p className="capitalize">Status: {selected.paymentStatus}</p>
                <p>{money(selected.totalAmount)}</p>
                {selected.payment?.razorpayOrderId && (
                  <p className="mt-2 break-all text-xs">Razorpay order: {selected.payment.razorpayOrderId}</p>
                )}
                {selected.payment?.razorpayPaymentId && (
                  <p className="break-all text-xs">Razorpay payment: {selected.payment.razorpayPaymentId}</p>
                )}
                {selected.payment?.paidAt && (
                  <p className="text-xs">Paid at: {new Date(selected.payment.paidAt).toLocaleString("en-IN")}</p>
                )}
                {selected.paymentMethod === "cod" && (
                  <label className="mt-3 block text-xs font-semibold">
                    COD collection status
                    <select
                      className={input + " mt-2 w-full py-2"}
                      value={selected.paymentStatus === "paid" ? "paid" : "pending"}
                      onChange={(e) => updateCodPaymentStatus(selected, e.target.value)}
                    >
                      <option value="pending">Pending collection</option>
                      <option value="paid">Collected / Paid</option>
                    </select>
                  </label>
                )}
              </div>
              <div>
                <p className={muted}>Special requests</p>
                <p>{selected.guest?.specialRequests || "None"}</p>
              </div>
              <div>
                <p className={muted}>Guest visit status</p>
                <p className="font-medium capitalize">{(selected.visitStatus || "pending").replace("_", " ")}</p>
              </div>
            </div>
            <h3 className="mt-6 font-semibold">Guest details</h3>
            <div className="mt-2 divide-y divide-stone-100 dark:divide-stone-800">
              {(selected.guests || []).map((g, i) => (
                <div key={i} className="flex justify-between py-2 text-sm">
                  <span>
                    {g.name} <span className={muted}>({g.type})</span>
                  </span>
                  <span>
                    {g.age} yrs · {g.gender}
                  </span>
                </div>
              ))}
            </div>
            <div className="mt-6 flex flex-wrap gap-2">
              <button onClick={() => openEdit(selected)} className={btn + " inline-flex items-center gap-2 border border-stone-200 dark:border-stone-700"}><Pencil size={15}/>Edit booking</button>
              {selected.status === "pending" && (
                <button
                  onClick={() => updateStatus(selected, "confirmed")}
                  className={btn + " bg-emerald-700 text-white"}
                >
                  Confirm
                </button>
              )}
              {["pending", "confirmed"].includes(selected.status) && (
                <button
                  onClick={() => updateStatus(selected, "cancelled")}
                  className={btn + " bg-red-600 text-white"}
                >
                  Cancel booking
                </button>
              )}
              {selected.status === "confirmed" && (
                <>
                  <button
                    onClick={() => updateVisitStatus(selected, "visited")}
                    disabled={selected.visitStatus === "visited"}
                    className={btn + " bg-emerald-700 text-white disabled:opacity-50"}
                  >
                    Customer visited
                  </button>
                  <button
                    onClick={() => updateVisitStatus(selected, "not_visited")}
                    disabled={selected.visitStatus === "not_visited"}
                    className={btn + " border border-stone-200 disabled:opacity-50"}
                  >
                    Did not visit
                  </button>
                </>
              )}
              {selected.status === "completed" && (
                <span className="rounded-full bg-stone-100 px-3 py-2 text-sm font-medium text-stone-600">
                  Stay completed
                </span>
              )}
              {selected.status === "cancelled" && (
                <span className="rounded-full bg-red-50 px-3 py-2 text-sm font-medium text-red-700">
                  Booking cancelled
                </span>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}