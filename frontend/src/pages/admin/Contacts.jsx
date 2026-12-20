import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Search, RefreshCw, Eye, Mail, Phone, Trash2, MessageSquareText } from "lucide-react";
import { input, btn } from "../../admin/components/shared";
import Pagination from "../../admin/components/Pagination";
import { api, panel, muted, SectionTitle } from "../../admin/components/inventoryShared";

const dateTime = (value) => value ? new Date(value).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }) : "—";
const statusStyle = {
  new: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300",
  read: "bg-stone-100 text-stone-700 dark:bg-stone-800 dark:text-stone-300",
  replied: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300",
};

export default function AdminContacts() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ pages: 1, total: 0 });
  const [selected, setSelected] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({ page: String(page), limit: "20" });
      if (search.trim()) qs.set("search", search.trim());
      if (status) qs.set("status", status);
      const result = await api(`/contact/admin/list?${qs}`);
      setItems(result.items || []);
      setPagination(result.pagination || { page: 1, pages: 1, total: (result.items || []).length });
    } catch (error) {
      toast.error(error.message || "Unable to load contact enquiries");
      setItems([]);
      setPagination({ page: 1, pages: 1, total: 0 });
    } finally {
      setLoading(false);
    }
  }, [page, search, status]);

  useEffect(() => { load(); }, [load]);

  async function updateStatus(item, nextStatus) {
    try {
      const updated = await api(`/contact/admin/${item._id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      setSelected(updated);
      toast.success("Enquiry status updated");
      load();
    } catch (error) {
      toast.error(error.message || "Unable to update status");
    }
  }

  async function remove(item) {
    if (!window.confirm("Delete this contact enquiry permanently?")) return;
    try {
      await api(`/contact/admin/${item._id}`, { method: "DELETE" });
      toast.success("Enquiry deleted");
      setSelected(null);
      if (items.length === 1 && page > 1) setPage((current) => current - 1);
      else load();
    } catch (error) {
      toast.error(error.message || "Unable to delete enquiry");
    }
  }

  return (
    <div className="animate-[vika-admin-pop_.35s_ease-out] space-y-7">
      <SectionTitle eyebrow="Guest enquiries" title="Contacts" description="View and manage messages submitted through the website contact form." />

      <div className={`${panel} p-3 sm:p-4`}>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-end">
          <div className="relative min-w-0 flex-1 sm:max-w-sm">
            <Search size={16} className="absolute left-3 top-3.5 text-stone-400" />
            <input className={input + " py-2.5 pl-9"} placeholder="Search name, phone, email or message" value={search} onChange={(e) => { setPage(1); setSearch(e.target.value); }} />
          </div>
          <select className={input + " py-2.5 sm:w-44"} value={status} onChange={(e) => { setPage(1); setStatus(e.target.value); }}>
            <option value="">All enquiries</option>
            <option value="new">New</option>
            <option value="read">Read</option>
            <option value="replied">Replied</option>
          </select>
          <button onClick={load} className={btn + " border border-stone-200 px-3 dark:border-stone-700"} title="Refresh"><RefreshCw size={16} /></button>
        </div>
      </div>

      <div className={`${panel} overflow-hidden`}>
        {loading ? <div className={`p-12 text-center ${muted}`}>Loading enquiries…</div> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead className="bg-stone-50 text-xs uppercase tracking-wider text-stone-500 dark:bg-stone-900">
                <tr>{["Name", "Contact", "Message", "Received", "Status", ""].map((heading) => <th key={heading} className="px-5 py-4">{heading}</th>)}</tr>
              </thead>
              <tbody className="divide-y divide-stone-100 dark:divide-stone-800">
                {items.map((item) => (
                  <tr key={item._id} className="hover:bg-stone-50/70 dark:hover:bg-stone-900/50">
                    <td className="px-5 py-4 font-medium">{item.firstName} {item.lastName}</td>
                    <td className="px-5 py-4"><p>{item.email}</p><p className={`text-xs ${muted}`}>{item.phone}</p></td>
                    <td className="max-w-[260px] px-5 py-4"><p className="line-clamp-2">{item.message}</p></td>
                    <td className={`whitespace-nowrap px-5 py-4 text-xs ${muted}`}>{dateTime(item.createdAt)}</td>
                    <td className="px-5 py-4"><span className={`rounded-full px-3 py-1 text-[10px] font-bold uppercase ${statusStyle[item.status] || statusStyle.new}`}>{item.status || "new"}</span></td>
                    <td className="px-5 py-4 text-right"><button onClick={() => setSelected(item)} className="rounded-lg p-2 text-stone-500 hover:bg-stone-100 dark:hover:bg-stone-800" aria-label="View enquiry"><Eye size={17}/></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!items.length && <div className={`p-12 text-center ${muted}`}><MessageSquareText className="mx-auto mb-3 opacity-40" size={28}/>{search || status ? "No matching enquiries found." : "No contact enquiries yet."}</div>}
          </div>
        )}
        <Pagination page={page} pages={pagination.pages || 1} total={pagination.total || 0} pageSize={20} onChange={setPage}/>
      </div>

      {selected && (
        <div className="fixed inset-0 z-[100] grid place-items-center bg-black/50 p-4" onClick={() => setSelected(null)}>
          <div className={`${panel} max-h-[90vh] w-full max-w-xl overflow-y-auto p-6`} onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between gap-4">
              <div><p className="text-xs uppercase tracking-widest text-amber-600">Website enquiry</p><h2 className="mt-1 text-2xl font-semibold">{selected.firstName} {selected.lastName}</h2><p className={`mt-1 text-xs ${muted}`}>Received {dateTime(selected.createdAt)}</p></div>
              <button onClick={() => setSelected(null)} aria-label="Close">✕</button>
            </div>
            <div className="mt-6 grid gap-3 rounded-2xl bg-stone-50 p-4 text-sm dark:bg-stone-900 sm:grid-cols-2">
              <a href={`mailto:${selected.email}`} className="flex min-w-0 items-center gap-2 break-all"><Mail size={16} className="shrink-0 text-amber-600"/>{selected.email}</a>
              <a href={`tel:${selected.phone}`} className="flex items-center gap-2"><Phone size={16} className="shrink-0 text-amber-600"/>{selected.phone}</a>
            </div>
            <div className="mt-6"><p className={`text-xs font-semibold uppercase tracking-wider ${muted}`}>Message</p><p className="mt-2 whitespace-pre-wrap text-sm leading-7">{selected.message}</p></div>
            <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-stone-200 pt-5 dark:border-stone-800">
              <label className="flex items-center gap-2 text-xs font-semibold"><span className={muted}>Status</span><select className={input + " py-2"} value={selected.status || "new"} onChange={(e) => updateStatus(selected, e.target.value)}><option value="new">New</option><option value="read">Read</option><option value="replied">Replied</option></select></label>
              <div className="flex gap-2"><button onClick={() => remove(selected)} className={btn + " border border-red-200 text-red-600 hover:bg-red-50 dark:border-red-900/60 dark:hover:bg-red-950/30"}><Trash2 size={15}/> Delete</button><a href={`mailto:${selected.email}?subject=${encodeURIComponent("Your enquiry to Vanavass Resort")}`} className={btn + " bg-forest text-white"}>Reply by email</a></div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
