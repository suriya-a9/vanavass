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
    const [roomOpen, setRoomOpen] = useState(false);
    const guestsRef = useRef(null);
    const roomRef = useRef(null);

    const tabs = useMemo(() => {
        const categoryTabs = categories.map((c) => ({
            id: c._id,
            label: c.name,
            icon: categoryIcon(c.name),
            rooms: rooms.filter((r) => String(r.category?._id || r.category) === String(c._id)).map((r) => r.title),
        }));
        return [{ id: "", label: "All", icon: "hotel", rooms: rooms.map((r) => r.title) }, ...categoryTabs];
    }, [categories, rooms]);
    const current = tabs[Math.min(tab, tabs.length - 1)];

    useEffect(() => {
        const i = tabs.findIndex((t) => String(t.id) === String(initial.category || ""));
        setTab(i >= 0 ? i : 0);
    }, [tabs, initial.category]);
    const guestsLabel = `${adults} adult${adults > 1 ? "s" : ""}${children ? `, ${children} child${children > 1 ? "ren" : ""}` : ""
        }`;

    useEffect(() => {
        if (!guestsOpen) return;
        const onDown = (e) => {
            if (!guestsRef.current?.contains(e.target)) setGuestsOpen(false);
            if (!roomRef.current?.contains(e.target)) setRoomOpen(false);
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
        const nextTab = tabs[i];
        setTab(i);
        setRoom("Any room type");
        setRoomOpen(false);

        if (onSearch && nextTab) {
            onSearch({
                type: nextTab.label,
                category: nextTab.id,
                arrive,
                depart,
                adults,
                children,
                room: "",
            });
        }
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
        <div
            id={id}
            className={`relative ${guestsOpen ? "z-[80]" : "z-0"} mx-auto w-full max-w-[1390px] px-4 sm:px-7 ${className}`}
        >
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

            <div
                className={`relative ${guestsOpen ? "z-[80]" : "z-0"} grid items-center gap-1 rounded-[22px] bg-cream p-3 shadow-[0_24px_50px_-22px_rgba(0,0,0,0.5)] sm:grid-cols-2 sm:p-4 lg:grid-cols-[1fr_1fr_1fr_1.1fr_auto]`}
            >
                <DateField label="Arrive" value={arrive} min={toISO(new Date())} onChange={changeArrive} />
                <DateField label="Depart" value={depart} min={addDays(arrive, 1)} onChange={changeDepart} />

                <div ref={guestsRef} className={`relative ${guestsOpen ? "z-50" : "z-0"}`}>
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
                        className={`absolute left-0 top-full z-[60] mt-2 w-64 pointer-events-auto rounded-2xl bg-paper p-4 shadow-[0_24px_50px_-18px_rgba(0,0,0,0.45)] transition duration-300 ${guestsOpen ? "visible translate-y-0 opacity-100" : "invisible translate-y-2 opacity-0"
                            }`}
                    >
                        <Stepper label="Adults" value={adults} min={1} max={12} onChange={setAdults} />
                        <Stepper label="Children" value={children} min={0} max={8} onChange={setChildren} />
                    </div>
                </div>

                <div ref={roomRef} className={`relative ${roomOpen ? "z-[70]" : "z-0"}`}>
                    <FieldShell label="Room" className="cursor-pointer">
                        <button
                            type="button"
                            aria-label="Choose room type"
                            aria-expanded={roomOpen}
                            onClick={() => setRoomOpen((v) => !v)}
                            className={`${valueCls} flex w-full items-center justify-between gap-3 text-left`}
                        >
                            <span className="truncate">{room}</span>
                            <Icon
                                name="chevron"
                                className={`size-4 shrink-0 text-forest transition-transform ${roomOpen ? "rotate-180" : ""}`}
                            />
                        </button>
                    </FieldShell>
                    <div
                        className={`absolute left-0 right-0 top-full z-[90] mt-2 overflow-hidden rounded-2xl border border-forest/10 bg-paper p-2 shadow-[0_20px_45px_-18px_rgba(0,0,0,.35)] transition-all duration-200 ${roomOpen ? "visible translate-y-0 opacity-100" : "invisible -translate-y-2 opacity-0 pointer-events-none"}`}
                    >
                        {["Any room type", ...current.rooms].map((option) => (
                            <button
                                key={option}
                                type="button"
                                onClick={() => {
                                    setRoom(option);
                                    setRoomOpen(false);
                                }}
                                className={`flex w-full items-center justify-between rounded-xl px-3 py-3 text-left text-sm transition hover:bg-forest/8 ${room === option ? "bg-forest/8 font-semibold text-forest-deep" : "text-ink"}`}
                            >
                                <span>{option}</span>
                                {room === option && <span className="text-forest">✓</span>}
                            </button>
                        ))}
                    </div>
                </div>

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