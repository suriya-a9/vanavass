import { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { Plus, Pencil, Trash2, Search, ImagePlus, X, BedDouble, Layers3, RefreshCw } from "lucide-react";
import { BASE, input, btn, Field } from "../../admin/components/shared";
import Pagination from "../../admin/components/Pagination";

async function loadAllRooms() {
  const all = [];
  let page = 1;
  while (page <= 100) {
    const batch = await api(`/room/admin/list?page=${page}&limit=50`);
    const rows = Array.isArray(batch) ? batch : batch?.items || [];
    all.push(...rows);
    if (rows.length < 50) break;
    page += 1;
  }
  return all;
}

const panel = "rounded-3xl border border-stone-200 bg-white shadow-sm dark:border-stone-800 dark:bg-[#1b1a19]";
const muted = "text-stone-500 dark:text-stone-400";
const emptyCategory = { name: "", description: "", sortOrder: 0, isActive: true, image: null };
const emptyRoom = {
  category: "",
  title: "",
  stayType: "Private Room in a Resort",
  shortDescription: "",
  description: "",
  floor: "",
  view: "",
  roomSize: 0,
  bedrooms: 1,
  beds: [{ type: "Queen Bed", count: 1 }],
  maxGuests: 2,
  baseOccupancy: 2,
  extraGuestCharge: 0,
  amenities: "",
  rules: "",
  checkInTime: "12:00 PM",
  checkOutTime: "10:00 AM",
  perNight: "",
  original: "",
  taxesAndFees: 0,
  totalRooms: 1,
  sortOrder: 0,
  isActive: true,
  images: [],
};

function authHeaders() {
  const token = localStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}
async function api(path, options = {}) {
  const response = await fetch(`${BASE}${path}`, {
    ...options,
    headers: { ...authHeaders(), ...(options.headers || {}) },
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok || result.success === false)
    throw new Error(result.message || `Request failed (${response.status})`);
  return result.data ?? result;
}
function imageUrl(path) {
  if (!path) return "";
  return path.startsWith("http")
    ? path
    : `${(import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "")}${path.startsWith("/") ? "" : "/"}${path}`;
}
function SectionTitle({ eyebrow, title, description, action }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="text-[10px] font-bold uppercase tracking-[.25em] text-amber-600">{eyebrow}</p>
        <h1 className="mt-2 font-serif text-3xl text-stone-900 dark:text-stone-100">{title}</h1>
        <p className={`mt-2 text-sm ${muted}`}>{description}</p>
      </div>
      {action}
    </div>
  );
}
function Modal({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 z-[70] flex items-start justify-center overflow-y-auto bg-black/50 p-3 backdrop-blur-sm sm:items-center sm:p-6">
      <div className={`${panel} my-auto w-full max-w-3xl p-5 sm:p-7`}>
        <div className="mb-6 flex items-center justify-between gap-3">
          <h2 className="font-serif text-2xl">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 hover:bg-stone-100 dark:hover:bg-stone-800"
          >
            <X size={19} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export default function AdminInventory() {
  const [tab, setTab] = useState("categories");
  const [categories, setCategories] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 10;
  const [categoryModal, setCategoryModal] = useState(false);
  const [roomModal, setRoomModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [editingRoom, setEditingRoom] = useState(null);
  const [categoryForm, setCategoryForm] = useState(emptyCategory);
  const [roomForm, setRoomForm] = useState(emptyRoom);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [categoryData, roomData] = await Promise.all([
        api("/resortCategory/admin/list"),
        loadAllRooms(),
      ]);
      setCategories(Array.isArray(categoryData) ? categoryData : []);
      setRooms(Array.isArray(roomData) ? roomData : []);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  const filteredCategories = useMemo(
    () => categories.filter((item) => item.name?.toLowerCase().includes(search.toLowerCase())),
    [categories, search]
  );
  const filteredRooms = useMemo(
    () =>
      rooms.filter((item) =>
        `${item.title} ${item.category?.name || ""}`.toLowerCase().includes(search.toLowerCase())
      ),
    [rooms, search]
  );

  const filteredItems = tab === "categories" ? filteredCategories : filteredRooms;
  const pages = Math.max(1, Math.ceil(filteredItems.length / pageSize));
  const paginatedCategories = filteredCategories.slice((page - 1) * pageSize, page * pageSize);
  const paginatedRooms = filteredRooms.slice((page - 1) * pageSize, page * pageSize);

  function openCategory(item = null) {
    setEditingCategory(item);
    setCategoryForm(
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
    setCategoryModal(true);
  }
  function openRoom(item = null) {
    setEditingRoom(item);
    setRoomForm(
      item
        ? {
          ...emptyRoom,
          category: item.category?._id || item.category || "",
          title: item.title || "",
          stayType: item.stayType || "Private Room in a Resort",
          shortDescription: item.shortDescription || "",
          description: item.description || "",
          floor: item.floor || "",
          view: item.view || "",
          roomSize: item.roomSize ?? 0,
          bedrooms: item.bedrooms ?? 1,
          beds: item.beds?.length ? item.beds : [{ type: "Queen Bed", count: 1 }],
          maxGuests: item.maxGuests ?? 2,
          baseOccupancy: item.baseOccupancy ?? 2,
          extraGuestCharge: item.extraGuestCharge ?? 0,
          amenities: (item.amenities || []).join(", "),
          rules: (item.rules || []).join("\n"),
          checkInTime: item.checkInTime || "12:00 PM",
          checkOutTime: item.checkOutTime || "10:00 AM",
          perNight: item.price?.perNight ?? "",
          original: item.price?.original ?? "",
          taxesAndFees: item.price?.taxesAndFees ?? 0,
          totalRooms: item.totalRooms ?? 1,
          sortOrder: item.sortOrder ?? 0,
          isActive: item.isActive !== false,
          images: [],
        }
        : { ...emptyRoom, category: categories[0]?._id || "" }
    );
    setRoomModal(true);
  }
  async function saveCategory(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const body = new FormData();
      Object.entries(categoryForm).forEach(([key, value]) => {
        if (value !== null && value !== undefined)
          body.append(key, value instanceof File ? value : String(value));
      });
      await api(editingCategory ? `/resortCategory/${editingCategory._id}` : "/resortCategory", {
        method: editingCategory ? "PUT" : "POST",
        body,
      });
      toast.success(editingCategory ? "Category updated" : "Category created");
      setCategoryModal(false);
      await load();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSaving(false);
    }
  }
  async function saveRoom(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const body = new FormData();
      const values = {
        category: roomForm.category,
        title: roomForm.title,
        stayType: roomForm.stayType,
        shortDescription: roomForm.shortDescription,
        description: roomForm.description,
        floor: roomForm.floor,
        view: roomForm.view,
        roomSize: roomForm.roomSize,
        bedrooms: roomForm.bedrooms,
        beds: JSON.stringify(roomForm.beds.filter((bed) => bed.type.trim())),
        maxGuests: roomForm.maxGuests,
        baseOccupancy: roomForm.baseOccupancy,
        extraGuestCharge: roomForm.extraGuestCharge,
        amenities: JSON.stringify(
          roomForm.amenities
            .split(",")
            .map((v) => v.trim())
            .filter(Boolean)
        ),
        rules: JSON.stringify(
          roomForm.rules
            .split("\n")
            .map((v) => v.trim())
            .filter(Boolean)
        ),
        checkInTime: roomForm.checkInTime,
        checkOutTime: roomForm.checkOutTime,
        price: JSON.stringify({
          perNight: Number(roomForm.perNight),
          ...(roomForm.original !== "" ? { original: Number(roomForm.original) } : {}),
          taxesAndFees: Number(roomForm.taxesAndFees || 0),
          currency: "INR",
        }),
        totalRooms: roomForm.totalRooms,
        sortOrder: roomForm.sortOrder,
        isActive: roomForm.isActive,
        extraBed: JSON.stringify({ available: false, details: "" }),
        bathroom: JSON.stringify({ attached: true, details: "" }),
        meals: JSON.stringify({ available: false, details: "", cuisines: [] }),
        cancellationPolicy: JSON.stringify({
          freeCancellation: false,
          freeCancellationBeforeHours: 0,
          details: "",
        }),
      };
      Object.entries(values).forEach(([key, value]) => body.append(key, String(value)));
      if (editingRoom) body.append("keepImages", JSON.stringify(editingRoom.images || []));
      roomForm.images.forEach((file) => body.append("images", file));
      await api(editingRoom ? `/room/${editingRoom._id}` : "/room", {
        method: editingRoom ? "PUT" : "POST",
        body,
      });
      toast.success(editingRoom ? "Room updated" : "Room created");
      setRoomModal(false);
      await load();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSaving(false);
    }
  }
  async function remove(kind, item) {
    const label = kind === "category" ? item.name : item.title;
    if (!window.confirm(`Delete “${label}”? This action cannot be undone.`)) return;
    try {
      await api(`/${kind === "category" ? "resortCategory" : "room"}/${item._id}`, { method: "DELETE" });
      toast.success(`${kind === "category" ? "Category" : "Room"} deleted`);
      await load();
    } catch (error) {
      toast.error(error.message);
    }
  }

  return (
    <div className="animate-[vika-admin-pop_.35s_ease-out_both] space-y-7">
      <SectionTitle
        eyebrow="Resort inventory"
        title="Categories & rooms"
        description="Create and organise the stays available at your resort."
        action={
          <button
            onClick={() => (tab === "categories" ? openCategory() : openRoom())}
            className={btn + " bg-[#a97835] text-white hover:bg-[#8d6129]"}
          >
            <Plus size={17} />
            {tab === "categories" ? "Add category" : "Add room"}
          </button>
        }
      />
      <div className={`${panel} p-3 sm:p-4`}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex rounded-2xl bg-stone-100 p-1 dark:bg-stone-900">
            <button
              onClick={() => {
                setTab("categories");
                setSearch("");
              }}
              className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${tab === "categories" ? "bg-white text-stone-900 shadow-sm dark:bg-stone-700 dark:text-white" : muted}`}
            >
              <Layers3 size={16} /> Categories{" "}
              <span className="text-xs opacity-60">{categories.length}</span>
            </button>
            <button
              onClick={() => {
                setTab("rooms");
                setSearch("");
              }}
              className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${tab === "rooms" ? "bg-white text-stone-900 shadow-sm dark:bg-stone-700 dark:text-white" : muted}`}
            >
              <BedDouble size={16} /> Rooms <span className="text-xs opacity-60">{rooms.length}</span>
            </button>
          </div>
          <div className="flex gap-2">
            <div className="relative min-w-0 flex-1 sm:w-64">
              <Search size={16} className="absolute left-3 top-3.5 text-stone-400" />
              <input
                className={input + " pl-9 py-2.5"}
                placeholder={`Search ${tab}…`}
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
      </div>
      {loading ? (
        <div className={`${panel} p-12 text-center ${muted}`}>Loading inventory…</div>
      ) : tab === "categories" ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {paginatedCategories.map((item) => (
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
                    onClick={() => openCategory(item)}
                    className={
                      btn +
                      " px-3 text-stone-600 hover:bg-stone-100 dark:text-stone-300 dark:hover:bg-stone-800"
                    }
                  >
                    <Pencil size={15} /> Edit
                  </button>
                  <button
                    onClick={() => remove("category", item)}
                    className={btn + " px-3 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"}
                  >
                    <Trash2 size={15} /> Delete
                  </button>
                </div>
              </div>
            </article>
          ))}
          {!filteredCategories.length && (
            <div className={`${panel} col-span-full p-12 text-center ${muted}`}>
              No categories found. Create your first category to get started.
            </div>
          )}
        </div>
      ) : (
        <div className={`${panel} overflow-hidden`}>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead className="bg-stone-50 text-xs uppercase tracking-wider text-stone-500 dark:bg-stone-900">
                <tr>
                  <th className="px-5 py-4">Room</th>
                  <th className="px-5 py-4">Category</th>
                  <th className="px-5 py-4">Capacity</th>
                  <th className="px-5 py-4">Price / night</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 dark:divide-stone-800">
                {paginatedRooms.map((item) => (
                  <tr
                    key={item._id}
                    className="transition hover:bg-stone-50/70 dark:hover:bg-stone-900/50"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        {item.images?.[0] ? (
                          <img
                            src={imageUrl(item.images[0])}
                            alt=""
                            className="h-12 w-14 rounded-lg object-cover"
                          />
                        ) : (
                          <div className="flex h-12 w-14 items-center justify-center rounded-lg bg-stone-100 text-stone-400 dark:bg-stone-800">
                            <BedDouble size={18} />
                          </div>
                        )}
                        <div>
                          <p className="font-semibold">{item.title}</p>
                          <p className={`mt-1 text-xs ${muted}`}>
                            {item.totalRooms || 1} units
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4">{item.category?.name || "—"}</td>
                    <td className="px-5 py-4">{item.maxGuests || "—"} guests</td>
                    <td className="px-5 py-4 font-semibold">
                      ₹{Number(item.price?.perNight || 0).toLocaleString("en-IN")}
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-[10px] font-bold uppercase ${item.isActive ? "bg-emerald-100 text-emerald-700" : "bg-stone-200 text-stone-600"}`}
                      >
                        {item.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-1">
                        <button
                          onClick={() => openRoom(item)}
                          aria-label="Edit room"
                          className="rounded-lg p-2 text-stone-500 hover:bg-stone-100 dark:hover:bg-stone-800"
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          onClick={() => remove("room", item)}
                          aria-label="Delete room"
                          className="rounded-lg p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {!filteredRooms.length && (
            <div className={`p-12 text-center ${muted}`}>
              No rooms found. Add a room to one of your categories.
            </div>
          )}
        </div>
      )}
      {!loading && filteredItems.length > 0 && (
        <Pagination page={page} pages={pages} total={filteredItems.length} pageSize={pageSize} onChange={setPage} />
      )}

      {categoryModal && (
        <Modal
          title={editingCategory ? "Edit category" : "Create category"}
          onClose={() => setCategoryModal(false)}
        >
          <form onSubmit={saveCategory} className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Category name">
                <input
                  required
                  className={input}
                  value={categoryForm.name}
                  onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })}
                  placeholder="e.g. Premium stays"
                />
              </Field>
              <Field label="Display order">
                <input
                  type="number"
                  className={input}
                  value={categoryForm.sortOrder}
                  onChange={(e) => setCategoryForm({ ...categoryForm, sortOrder: e.target.value })}
                />
              </Field>
            </div>
            <Field label="Description">
              <textarea
                rows={3}
                className={input}
                value={categoryForm.description}
                onChange={(e) => setCategoryForm({ ...categoryForm, description: e.target.value })}
                placeholder="A short introduction to this category"
              />
            </Field>
            <Field label="Category image">
              <input
                type="file"
                accept="image/*"
                className={input}
                onChange={(e) =>
                  setCategoryForm({ ...categoryForm, image: e.target.files?.[0] || null })
                }
              />
            </Field>
            <label className="flex items-center gap-3 text-sm">
              <input
                type="checkbox"
                checked={categoryForm.isActive}
                onChange={(e) => setCategoryForm({ ...categoryForm, isActive: e.target.checked })}
                className="h-4 w-4 accent-amber-700"
              />{" "}
              Category is active
            </label>
            <div className="flex justify-end gap-2 border-t border-stone-100 pt-4 dark:border-stone-800">
              <button
                type="button"
                onClick={() => setCategoryModal(false)}
                className={btn + " text-stone-600 dark:text-stone-300"}
              >
                Cancel
              </button>
              <button
                disabled={saving}
                className={btn + " bg-[#a97835] text-white hover:bg-[#8d6129] disabled:opacity-60"}
              >
                {saving ? "Saving…" : editingCategory ? "Save changes" : "Create category"}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {roomModal && (
        <Modal title={editingRoom ? "Edit room" : "Create room"} onClose={() => setRoomModal(false)}>
          <form onSubmit={saveRoom} className="max-h-[75vh] space-y-6 overflow-y-auto pr-1">
            <section className="space-y-4">
              <h3 className="font-semibold">Basic information</h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Room name">
                  <input
                    required
                    className={input}
                    value={roomForm.title}
                    onChange={(e) => setRoomForm({ ...roomForm, title: e.target.value })}
                    placeholder="e.g. Premium Mud House"
                  />
                </Field>
                <Field label="Category">
                  <select
                    required
                    className={input}
                    value={roomForm.category}
                    onChange={(e) => setRoomForm({ ...roomForm, category: e.target.value })}
                  >
                    <option value="">Select category</option>
                    {categories.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Stay type">
                  <input
                    className={input}
                    value={roomForm.stayType}
                    onChange={(e) => setRoomForm({ ...roomForm, stayType: e.target.value })}
                  />
                </Field>
                <Field label="Short description">
                  <input
                    className={input}
                    value={roomForm.shortDescription}
                    onChange={(e) => setRoomForm({ ...roomForm, shortDescription: e.target.value })}
                  />
                </Field>
              </div>
              <Field label="Full description">
                <textarea
                  rows={3}
                  className={input}
                  value={roomForm.description}
                  onChange={(e) => setRoomForm({ ...roomForm, description: e.target.value })}
                />
              </Field>
            </section>
            <section className="space-y-4 border-t border-stone-100 pt-5 dark:border-stone-800">
              <h3 className="font-semibold">Room details & capacity</h3>
              <div className="grid gap-4 sm:grid-cols-3">
                <Field label="Floor">
                  <input
                    className={input}
                    value={roomForm.floor}
                    onChange={(e) => setRoomForm({ ...roomForm, floor: e.target.value })}
                  />
                </Field>
                <Field label="View">
                  <input
                    className={input}
                    value={roomForm.view}
                    onChange={(e) => setRoomForm({ ...roomForm, view: e.target.value })}
                  />
                </Field>
                <Field label="Room size (sq ft)">
                  <input
                    type="number"
                    min="0"
                    className={input}
                    value={roomForm.roomSize}
                    onChange={(e) => setRoomForm({ ...roomForm, roomSize: e.target.value })}
                  />
                </Field>
                <Field label="Bedrooms">
                  <input
                    type="number"
                    min="0"
                    className={input}
                    value={roomForm.bedrooms}
                    onChange={(e) => setRoomForm({ ...roomForm, bedrooms: e.target.value })}
                  />
                </Field>
                <Field label="Maximum guests">
                  <input
                    required
                    type="number"
                    min="1"
                    className={input}
                    value={roomForm.maxGuests}
                    onChange={(e) => setRoomForm({ ...roomForm, maxGuests: e.target.value })}
                  />
                </Field>
                <Field label="Base occupancy">
                  <input
                    type="number"
                    min="1"
                    className={input}
                    value={roomForm.baseOccupancy}
                    onChange={(e) => setRoomForm({ ...roomForm, baseOccupancy: e.target.value })}
                  />
                </Field>
                <Field label="Extra guest charge (₹)">
                  <input
                    type="number"
                    min="0"
                    className={input}
                    value={roomForm.extraGuestCharge}
                    onChange={(e) => setRoomForm({ ...roomForm, extraGuestCharge: e.target.value })}
                  />
                </Field>
                <Field label="Total units">
                  <input
                    type="number"
                    min="0"
                    className={input}
                    value={roomForm.totalRooms}
                    onChange={(e) => setRoomForm({ ...roomForm, totalRooms: e.target.value })}
                  />
                </Field>
                <Field label="Bed type">
                  <input
                    className={input}
                    value={roomForm.beds[0]?.type || ""}
                    onChange={(e) =>
                      setRoomForm({
                        ...roomForm,
                        beds: [
                          {
                            type: e.target.value,
                            count: Number(roomForm.beds[0]?.count || 1),
                          },
                        ],
                      })
                    }
                  />
                </Field>
              </div>
            </section>
            <section className="space-y-4 border-t border-stone-100 pt-5 dark:border-stone-800">
              <h3 className="font-semibold">Pricing & schedule</h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Price per night (₹)">
                  <input
                    required
                    type="number"
                    min="0"
                    className={input}
                    value={roomForm.perNight}
                    onChange={(e) => setRoomForm({ ...roomForm, perNight: e.target.value })}
                  />
                </Field>
                <Field label="Original price (₹)">
                  <input
                    type="number"
                    min="0"
                    className={input}
                    value={roomForm.original}
                    onChange={(e) => setRoomForm({ ...roomForm, original: e.target.value })}
                  />
                </Field>
                <Field label="Taxes & fees (₹)">
                  <input
                    type="number"
                    min="0"
                    className={input}
                    value={roomForm.taxesAndFees}
                    onChange={(e) => setRoomForm({ ...roomForm, taxesAndFees: e.target.value })}
                  />
                </Field>
                <Field label="Display order">
                  <input
                    type="number"
                    className={input}
                    value={roomForm.sortOrder}
                    onChange={(e) => setRoomForm({ ...roomForm, sortOrder: e.target.value })}
                  />
                </Field>
                <Field label="Check-in">
                  <input
                    className={input}
                    value={roomForm.checkInTime}
                    onChange={(e) => setRoomForm({ ...roomForm, checkInTime: e.target.value })}
                  />
                </Field>
                <Field label="Check-out">
                  <input
                    className={input}
                    value={roomForm.checkOutTime}
                    onChange={(e) => setRoomForm({ ...roomForm, checkOutTime: e.target.value })}
                  />
                </Field>
              </div>
            </section>
            <section className="space-y-4 border-t border-stone-100 pt-5 dark:border-stone-800">
              <h3 className="font-semibold">Amenities & rules</h3>
              <Field label="Amenities (comma separated)">
                <textarea
                  rows={2}
                  className={input}
                  value={roomForm.amenities}
                  onChange={(e) => setRoomForm({ ...roomForm, amenities: e.target.value })}
                  placeholder="Wi-Fi, Towels, Hot & cold water"
                />
              </Field>
              <Field label="House rules (one per line)">
                <textarea
                  rows={3}
                  className={input}
                  value={roomForm.rules}
                  onChange={(e) => setRoomForm({ ...roomForm, rules: e.target.value })}
                />
              </Field>
              <Field label="Room photos (up to 10)">
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className={input}
                  onChange={(e) =>
                    setRoomForm({
                      ...roomForm,
                      images: Array.from(e.target.files || []).slice(0, 10),
                    })
                  }
                />
                <span className={`mt-1 block text-xs ${muted}`}>
                  {roomForm.images.length} new image(s) selected. Existing images are kept when
                  editing.
                </span>
              </Field>
            </section>
            <label className="flex items-center gap-3 text-sm">
              <input
                type="checkbox"
                checked={roomForm.isActive}
                onChange={(e) => setRoomForm({ ...roomForm, isActive: e.target.checked })}
                className="h-4 w-4 accent-amber-700"
              />{" "}
              Room is active
            </label>
            <div className="sticky bottom-0 flex justify-end gap-2 border-t border-stone-100 bg-white pt-4 dark:border-stone-800 dark:bg-[#1b1a19]">
              <button
                type="button"
                onClick={() => setRoomModal(false)}
                className={btn + " text-stone-600 dark:text-stone-300"}
              >
                Cancel
              </button>
              <button
                disabled={saving || !categories.length}
                className={btn + " bg-[#a97835] text-white hover:bg-[#8d6129] disabled:opacity-60"}
              >
                {saving ? "Saving…" : editingRoom ? "Save changes" : "Create room"}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}