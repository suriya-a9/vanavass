import { LayoutDashboard, Layers3, BedDouble, CalendarCheck, ContactRound, TentTree } from "lucide-react";
import resortLogo from "../../assets/images/logo.png";
export const BASE = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "") + "/api";

export const logo = resortLogo;
export const menu = [
  ["dashboard", "Dashboard", LayoutDashboard],
  ["categories", "Categories", Layers3],
  ["rooms", "Rooms", BedDouble],
  ["bookings", "Bookings", CalendarCheck],
  ["group-adventure", "Group Adventure", TentTree],
  ["contacts", "Contacts", ContactRound],
];

export async function request(path, { method = "GET", body, token, form = false } = {}) {
  const r = await fetch(BASE + path, {
    method,
    headers: {
      ...(form
        ? {}
        : {
          "Content-Type": "application/json",
        }),
      ...(token
        ? {
          Authorization: `Bearer ${token}`,
        }
        : {}),
    },
    body: body ? (form ? body : JSON.stringify(body)) : undefined,
  });
  const json = await r.json().catch(() => ({}));
  if (r.status === 401 && token && localStorage.getItem("token") === token)
    window.dispatchEvent(new Event("vanavass-auth-expired"));
  if (!r.ok || json.success === false)
    throw Error(
      json.message ||
      json.error ||
      json.errors?.map?.((item) => item.message || item.msg).join(", ") ||
      `Request failed (${r.status})`
    );
  return json.data ?? json;
}

export const input =
  "w-full rounded-xl border border-stone-200 bg-white px-3.5 py-3 text-sm text-stone-900 outline-none transition-all duration-200 focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100 dark:focus:border-amber-400";

export const btn =
  "inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all duration-300 ease-out cursor-pointer active:scale-[.97] hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500 disabled:cursor-not-allowed disabled:hover:translate-y-0";

export function Field({ label, children }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-xs font-semibold uppercase tracking-wider text-stone-500"> {label} </span> {children}{" "}
    </label>
  );
}