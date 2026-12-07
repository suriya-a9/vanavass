import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Icon } from "./Icons";
import { useResortInventory, categoryIcon } from "../../services/resortApi";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const pad = (n) => String(n).padStart(2, "0");
const toISO = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const fromISO = (s) => new Date(`${s}T00:00:00`);
const addDays = (iso, n) => {
    const d = fromISO(iso);
    d.setDate(d.getDate() + n);
    return toISO(d);
};
const fmt = (iso) => {
    const d = fromISO(iso);
    return `${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}`;
};

const labelCls = "block font-display text-[12px] font-medium uppercase tracking-[0.2em] text-forest";
const valueCls = "mt-0.5 block text-[19px] text-ink md:text-[21px]";

const FieldShell = ({ label, children, className = "" }) => (
    <div
        className={`relative rounded-xl px-4 py-2 transition-colors duration-300 hover:bg-forest/5 focus-within:bg-forest/5 ${className}`}
    >
        <span className={labelCls}>{label}</span>
        {children}
    </div>
);

const DateField = ({ label, value, min, onChange }) => (
    <FieldShell label={label}>
        <span className={valueCls}>{fmt(value)}</span>
        <input
            type="date"
            value={value}
            min={min}
            aria-label={`${label} date`}
            onChange={(e) => onChange(e.target.value)}
            onClick={(e) => {
                try {
                    e.currentTarget.showPicker?.();
                } catch { }
            }}
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
        />
    </FieldShell>
);

const Stepper = ({ label, value, min, max, onChange }) => (
    <div className="flex items-center justify-between py-2">
        <span className="text-[15px] text-ink">{label}</span>
        <div className="flex items-center gap-3">
            <button
                type="button"
                aria-label={`Remove one ${label.toLowerCase()}`}
                disabled={value <= min}
                onClick={() => onChange(value - 1)}
                className="grid size-8 place-items-center rounded-full border border-forest/30 text-forest transition hover:bg-forest hover:text-cream disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-forest"
            >
                &minus;
            </button>
            <span className="w-5 text-center tabular-nums">{value}</span>
            <button
                type="button"
                aria-label={`Add one ${label.toLowerCase()}`}
                disabled={value >= max}
                onClick={() => onChange(value + 1)}
                className="grid size-8 place-items-center rounded-full border border-forest/30 text-forest transition hover:bg-forest hover:text-cream disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-forest"
            >
                +
            </button>
        </div>
    </div>
);

const BookingBar = ({ id, className = "", onSearch, initial = {} }) => {
    const navigate = useNavigate();
    const { categories, rooms } = useResortInventory();
    const [tab, setTab] = useState(0);
    const [arrive, setArrive] = useState(() => initial.arrive || addDays(toISO(new Date()), 1));
    const [depart, setDepart] = useState(() => initial.depart || addDays(toISO(new Date()), 3));
    const [adults, setAdults] = useState(initial.adults || 2);
    const [children, setChildren] = useState(initial.children || 0);
    const [room, setRoom] = useState(initial.room || "Any room type");
    const [guestsOpen, setGuestsOpen] = useState(false);
    const guestsRef = useRef(null);

    const tabs = useMemo(() => {
        if (!categories.length) return [{ id: "", label: "Stay", icon: "hotel", rooms: [] }];
        return categories.map((c) => ({
            id: c._id,
            label: c.name,
            icon: categoryIcon(c.name),
            rooms: rooms.filter((r) => (r.category?._id || r.category) === c._id).map((r) => r.title),
        }));
    }, [categories, rooms]);
    const current = tabs[Math.min(tab, tabs.length - 1)];

    useEffect(() => {
        if (!initial.category) return;
        const i = tabs.findIndex((t) => t.id === initial.category);
        if (i >= 0) setTab(i);
    }, [tabs]);
    const guestsLabel = `${adults} adult${adults > 1 ? "s" : ""}${children ? `, ${children} child${children > 1 ? "ren" : ""}` : ""
        }`;

    useEffect(() => {
        if (!guestsOpen) return;
        const onDown = (e) => {
            if (!guestsRef.current?.contains(e.target)) setGuestsOpen(false);
        };
        const onKey = (e) => e.key === "Escape" && setGuestsOpen(false);
        document.addEventListener("pointerdown", onDown);
        document.addEventListener("keydown", onKey);
        return () => {
            document.removeEventListener("pointerdown", onDown);
            document.removeEventListener("keydown", onKey);
        };
    }, [guestsOpen]);

    const changeArrive = (v) => {
        if (!v) return;
        setArrive(v);
        if (depart <= v) setDepart(addDays(v, 1));
    };
    const changeDepart = (v) => {
        if (!v) return;
        setDepart(v <= arrive ? addDays(arrive, 1) : v);
    };
    const changeTab = (i) => {
        setTab(i);
        setRoom("Any room type");
    };

    const submit = () => {
        const payload = {
            type: current.label,
            category: current.id,
            arrive,
            depart,
            adults,
            children,
            room: room === "Any room type" ? "" : room,
        };
        if (onSearch) return onSearch(payload);
        const qs = new URLSearchParams({ arrive, depart, adults, children });
        if (payload.category) qs.set("category", payload.category);
        if (payload.room) qs.set("room", payload.room);
        navigate(`/booking?${qs}`);
    };

    return (
        <div id={id} className={`mx-auto w-full max-w-[1390px] px-4 sm:px-7 ${className}`}>
            <div
                role="tablist"
                aria-label="Stay type"
                className="on-dark relative mx-auto grid w-[min(745px,100%)] rounded-t-[22px] bg-forest p-2.5"
                style={{ gridTemplateColumns: `repeat(${tabs.length}, minmax(0, 1fr))` }}
            >
                <span
                    aria-hidden="true"
                    className="absolute inset-y-2.5 left-2.5 rounded-full bg-cream transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
                    style={{
                        width: `calc((100% - 1.25rem) / ${tabs.length})`,
                        transform: `translateX(${Math.min(tab, tabs.length - 1) * 100}%)`,
                    }}
                />
                {tabs.map((t, i) => (
                    <button
                        key={t.id || t.label}
                        type="button"
                        role="tab"
                        aria-selected={tab === i}
                        onClick={() => changeTab(i)}
                        className={`relative z-10 flex h-10 items-center justify-center gap-2 rounded-full text-[14px] transition-colors duration-500 ${tab === i ? "text-forest" : "text-white hover:text-gold"
                            }`}
                    >
                        <Icon name={t.icon} className="size-[18px] shrink-0" />
                        <span className="truncate">{t.label}</span>
                    </button>
                ))}
            </div>

            <div className="grid items-center gap-1 rounded-[22px] bg-cream p-3 shadow-[0_24px_50px_-22px_rgba(0,0,0,0.5)] sm:grid-cols-2 sm:p-4 lg:grid-cols-[1fr_1fr_1fr_1.1fr_auto]">
                <DateField label="Arrive" value={arrive} min={toISO(new Date())} onChange={changeArrive} />
                <DateField label="Depart" value={depart} min={addDays(arrive, 1)} onChange={changeDepart} />

                <div ref={guestsRef} className="relative">
                    <FieldShell label="Guests" className="cursor-pointer">
                        <span className={valueCls}>{guestsLabel}</span>
                        <button
                            type="button"
                            aria-label="Choose guests"
                            aria-expanded={guestsOpen}
                            onClick={() => setGuestsOpen((o) => !o)}
                            className="absolute inset-0 h-full w-full rounded-xl"
                        />
                    </FieldShell>
                    <div
                        className={`absolute left-0 top-full z-40 mt-2 w-64 rounded-2xl bg-paper p-4 shadow-[0_24px_50px_-18px_rgba(0,0,0,0.45)] transition duration-300 ${guestsOpen ? "visible translate-y-0 opacity-100" : "invisible translate-y-2 opacity-0"
                            }`}
                    >
                        <Stepper label="Adults" value={adults} min={1} max={12} onChange={setAdults} />
                        <Stepper label="Children" value={children} min={0} max={8} onChange={setChildren} />
                    </div>
                </div>

                <FieldShell label="Room">
                    <select
                        value={room}
                        onChange={(e) => setRoom(e.target.value)}
                        aria-label="Room type"
                        className={`${valueCls} w-full cursor-pointer appearance-none truncate bg-transparent pr-6 outline-none`}
                    >
                        <option>Any room type</option>
                        {current.rooms.map((r) => (
                            <option key={r}>{r}</option>
                        ))}
                    </select>
                    <Icon
                        name="chevron"
                        className="pointer-events-none absolute bottom-3.5 right-3 size-4 text-forest"
                    />
                </FieldShell>

                <button
                    type="button"
                    onClick={submit}
                    style={{ "--sweep": "var(--color-forest)" }}
                    className="sweep mt-1 h-14 rounded-2xl bg-forest-deep px-8 text-[15px] text-cream sm:col-span-2 lg:col-span-1 lg:mt-0"
                >
                    Check availability
                </button>
            </div>
        </div>
    );
};

export default BookingBar;