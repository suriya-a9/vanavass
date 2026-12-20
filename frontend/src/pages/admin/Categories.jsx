import { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { Plus, Pencil, Trash2, Search, ImagePlus, RefreshCw } from "lucide-react";
import { input, btn, Field } from "../../admin/components/shared";
import Modal from "../../admin/components/Modal";
import Pagination from "../../admin/components/Pagination";
import { api, imageUrl, panel, muted, SectionTitle } from "../../admin/components/inventoryShared";

const emptyCategory = { name: "", description: "", sortOrder: 0, isActive: true, image: null };

export default function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 9;
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyCategory);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api("/resortCategory/admin/list");
      setCategories(Array.isArray(data) ? data : []);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(
    () => categories.filter((item) => item.name?.toLowerCase().includes(search.toLowerCase())),
    [categories, search]
  );

  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  const closeModal = useCallback(() => setModal(false), []);

  function openModal(item = null) {
    setEditing(item);
    setForm(
      item
        ? {
          name: item.name || "",
          description: item.description || "",
          sortOrder: item.sortOrder ?? 0,
          isActive: item.isActive !== false,
          image: null,
        }
        : emptyCategory
    );
    setModal(true);
  }

  async function save(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const body = new FormData();
      Object.entries(form).forEach(([key, value]) => {
        if (value !== null && value !== undefined)
          body.append(key, value instanceof File ? value : String(value));
      });
      await api(editing ? `/resortCategory/${editing._id}` : "/resortCategory", {
        method: editing ? "PUT" : "POST",
        body,
      });
      toast.success(editing ? "Category updated" : "Category created");
      setModal(false);
      await load();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSaving(false);
    }
  }

  async function remove(item) {
    if (!window.confirm(`Delete “${item.name}”? This action cannot be undone.`)) return;
    try {
      await api(`/resortCategory/${item._id}`, { method: "DELETE" });
      toast.success("Category deleted");
      await load();
    } catch (error) {
      toast.error(error.message);
    }
  }

  return (
    <div className="animate-[vika-admin-pop_.35s_ease-out] space-y-7">
      <SectionTitle
        eyebrow="Resort inventory"
        title="Categories"
        description="Group the stays available at your resort into categories."
        action={
          <button onClick={() => openModal()} className={btn + " bg-[#a97835] text-white hover:bg-[#8d6129]"}>
            <Plus size={17} /> Add category
          </button>
        }
      />

      <div className={`${panel} p-3 sm:p-4`}>
        <div className="flex gap-2 sm:justify-end">
          <div className="relative min-w-0 flex-1 sm:w-72 sm:flex-none">
            <Search size={16} className="absolute left-3 top-3.5 text-stone-400" />
            <input
              className={input + " pl-9 py-2.5"}
              placeholder="Search categories…"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            />
          </div>
          <button
            onClick={load}
            title="Refresh"
            className={btn + " border border-stone-200 px-3 dark:border-stone-700"}
          >
            <RefreshCw size={16} />
          </button>
        </div>
      </div>

      {loading ? (
        <div className={`${panel} p-12 text-center ${muted}`}>Loading categories…</div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {paginated.map((item) => (
            <article key={item._id} className={`${panel} overflow-hidden`}>
              <div className="relative h-40 bg-stone-100 dark:bg-stone-900">
                {item.image ? (
                  <img
                    src={imageUrl(item.image)}
                    alt={item.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-stone-300">
                    <ImagePlus size={35} />
                  </div>
                )}
                <span
                  className={`absolute right-3 top-3 rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider ${item.isActive ? "bg-emerald-100 text-emerald-700" : "bg-stone-200 text-stone-600"}`}
                >
                  {item.isActive ? "Active" : "Inactive"}
                </span>
              </div>
              <div className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-semibold">{item.name}</h3>
                    <p className={`mt-1 line-clamp-2 min-h-10 text-sm ${muted}`}>
                      {item.description || "No description added."}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-xl bg-amber-50 px-3 py-2 text-xs font-bold text-amber-800 dark:bg-stone-800 dark:text-amber-300">
                    {item.roomCount || 0} rooms
                  </span>
                </div>
                <div className="mt-5 flex items-center justify-end gap-2 border-t border-stone-100 pt-4 dark:border-stone-800">
                  <button
                    onClick={() => openModal(item)}
                    className={
                      btn +
                      " px-3 text-stone-600 hover:bg-stone-100 dark:text-stone-300 dark:hover:bg-stone-800"
                    }
                  >
                    <Pencil size={15} /> Edit
                  </button>
                  <button
                    onClick={() => remove(item)}
                    className={btn + " px-3 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"}
                  >
                    <Trash2 size={15} /> Delete
                  </button>
                </div>
              </div>
            </article>
          ))}
          {!filtered.length && (
            <div className={`${panel} col-span-full p-12 text-center ${muted}`}>
              No categories found. Create your first category to get started.
            </div>
          )}
        </div>
      )}
      {!loading && filtered.length > 0 && (
        <Pagination page={page} pages={pages} total={filtered.length} pageSize={pageSize} onChange={setPage} />
      )}

      {modal && (
        <Modal title={editing ? "Edit category" : "Create category"} onClose={closeModal} maxWidth="max-w-2xl">
          <form onSubmit={save} className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Category name">
                <input
                  required
                  className={input}
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Premium stays"
                />
              </Field>
              <Field label="Display order">
                <input
                  type="number"
                  className={input}
                  value={form.sortOrder}
                  onChange={(e) => setForm({ ...form, sortOrder: e.target.value })}
                />
              </Field>
            </div>
            <Field label="Description">
              <textarea
                rows={3}
                className={input}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="A short introduction to this category"
              />
            </Field>
            <Field label="Category image">
              <input
                type="file"
                accept="image/*"
                className={input}
                onChange={(e) => setForm({ ...form, image: e.target.files?.[0] || null })}
              />
            </Field>
            <label className="flex items-center gap-3 text-sm">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                className="h-4 w-4 accent-amber-700"
              />
              Category is active
            </label>
            <div className="flex justify-end gap-2 border-t border-stone-100 pt-4 dark:border-stone-800">
              <button
                type="button"
                onClick={closeModal}
                className={btn + " text-stone-600 dark:text-stone-300"}
              >
                Cancel
              </button>
              <button
                disabled={saving}
                className={btn + " bg-[#a97835] text-white hover:bg-[#8d6129] disabled:opacity-60"}
              >
                {saving ? "Saving…" : editing ? "Save changes" : "Create category"}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}