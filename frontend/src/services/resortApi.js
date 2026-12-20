import { useEffect, useState } from "react";

const ORIGIN = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "");
const BASE = `${ORIGIN}/api`;

export function uploadUrl(path) {
  if (!path) return "";
  return path.startsWith("http") ? path : `${ORIGIN}${path.startsWith("/") ? "" : "/"}${path}`;
}

async function get(path) {
  const res = await fetch(`${BASE}${path}`);
  const json = await res.json().catch(() => ({}));
  if (!res.ok || json.success === false) throw new Error(json.message || `Request failed (${res.status})`);
  return json.data ?? [];
}

export async function fetchAvailability(
  { arrive, depart, adults = 2, children = 0, rooms = 1, category = "" },
  signal
) {
  const qs = new URLSearchParams({ arrive, depart, adults, children, rooms });
  if (category) qs.set("category", category);
  const res = await fetch(`${BASE}/availability?${qs}`, { signal });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || json.success === false) throw new Error(json.message || `Request failed (${res.status})`);
  return json.data;
}

let cache = null;
let inflight = null;

function loadInventory() {
  if (cache) return Promise.resolve(cache);
  if (!inflight) {
    inflight = Promise.all([get("/resortCategory"), get("/room?limit=50")])
      .then(([categories, rooms]) => {
        cache = {
          categories: Array.isArray(categories) ? categories : [],
          rooms: Array.isArray(rooms) ? rooms : [],
        };
        return cache;
      })
      .finally(() => {
        inflight = null;
      });
  }
  return inflight;
}

export function useResortInventory() {
  const [state, setState] = useState(
    cache ? { ...cache, loading: false, error: null } : { categories: [], rooms: [], loading: true, error: null }
  );

  useEffect(() => {
    if (cache) return;
    let alive = true;
    loadInventory()
      .then((data) => alive && setState({ ...data, loading: false, error: null }))
      .catch((error) => alive && setState({ categories: [], rooms: [], loading: false, error: error.message }));
    return () => {
      alive = false;
    };
  }, []);

  return state;
}

export const roomImage = (room) => uploadUrl(room?.images?.[0]);

export function roomMeta(room) {
  const parts = [];
  if (room.roomSize) parts.push(`Room size: ${room.roomSize} sq ft`);
  if (room.maxGuests) parts.push(`${room.maxGuests} guest${room.maxGuests > 1 ? "s" : ""}`);
  return parts.join(" \u00b7 ");
}

export const roomText = (room) => room.shortDescription || room.description || "";

export const formatPrice = (room) =>
  room?.price?.perNight ? `\u20b9${Number(room.price.perNight).toLocaleString("en-IN")} / night` : "";

export function categoryIcon(name = "") {
  const n = name.toLowerCase();
  if (/dorm|doms/.test(n)) return "dorm";
  if (/cabin|mud|cottage|house|villa/.test(n)) return "cabin";
  return "hotel";
}

export const formatINR = (n) => `\u20b9${Number(n || 0).toLocaleString("en-IN")}`;

export async function fetchRoom(idOrSlug, signal) {
  if (!idOrSlug) throw new Error("Room not found");
  const encoded = encodeURIComponent(idOrSlug);
  const res = await fetch(`${BASE}/room/${encoded}`, { signal });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || json.success === false) {
    throw new Error(json.message || `Unable to load room (${res.status})`);
  }
  return json.data;
}
