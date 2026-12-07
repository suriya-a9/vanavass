const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const pad = (n) => String(n).padStart(2, "0");

export const toISO = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const fromISO = (s) => new Date(`${s}T00:00:00`);
export const addDays = (iso, n) => {
    const d = fromISO(iso);
    d.setDate(d.getDate() + n);
    return toISO(d);
};
export const isISO = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s || "") && !Number.isNaN(fromISO(s).getTime());

export const shortDay = (iso) => {
    const d = fromISO(iso);
    return `${d.getDate()} ${MONTHS[d.getMonth()]}`;
};
export const dateRange = (arrive, depart) =>
    `${shortDay(arrive)} \u2013 ${shortDay(depart)} ${fromISO(depart).getFullYear()}`;