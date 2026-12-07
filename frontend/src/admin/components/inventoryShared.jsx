import { BASE } from "./shared";

export const panel = "rounded-3xl border border-stone-200 bg-white shadow-sm dark:border-stone-800 dark:bg-[#1b1a19]";
export const muted = "text-stone-500 dark:text-stone-400";

function authHeaders() {
  const token = localStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function api(path, options = {}) {
  const response = await fetch(`${BASE}${path}`, {
    ...options,
    headers: { ...authHeaders(), ...(options.headers || {}) },
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok || result.success === false)
    throw new Error(result.message || `Request failed (${response.status})`);
  return result.data ?? result;
}

export function imageUrl(path) {
  if (!path) return "";
  return path.startsWith("http")
    ? path
    : `${(import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "")}${path.startsWith("/") ? "" : "/"}${path}`;
}

export function SectionTitle({ eyebrow, title, description, action }) {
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