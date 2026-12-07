import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import Header from "../../layout/Header";
import Footer from "../../layout/Footer";
import BookingBar from "../../components/home/BookingBar";
import RoomOption, { RoomOptionSkeleton } from "../../components/booking/RoomOption";
import { fetchAvailability, formatINR } from "../../services/resortApi";
import { addDays, dateRange, isISO, toISO } from "../../utils/dates";

const STEPS = ["Room", "Guest details", "Payment"];

const pill = (active) =>
    `cursor-pointer rounded-full border px-4 py-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] transition-colors ${active ? "border-forest-deep bg-forest-deep text-white" : "border-forest/30 text-forest-deep hover:bg-forest/5"
    }`;

export default function Booking() {
    const [params, setParams] = useSearchParams();

    const search = useMemo(() => {
        const today = toISO(new Date());
        let arrive = isISO(params.get("arrive")) ? params.get("arrive") : addDays(today, 1);
        let depart = isISO(params.get("depart")) ? params.get("depart") : addDays(arrive, 2);
        if (depart <= arrive) depart = addDays(arrive, 1);
        return {
            arrive,
            depart,
            adults: Math.max(parseInt(params.get("adults"), 10) || 2, 1),
            children: Math.max(parseInt(params.get("children"), 10) || 0, 0),
            category: params.get("category") || "",
            room: params.get("room") || "",
        };
    }, [params]);

    const [state, setState] = useState({ loading: true, error: "", data: null });
    const [filter, setFilter] = useState("all");
    const [selected, setSelected] = useState(null);

    useEffect(() => {
        const old = document.title;
        document.title = "Book your stay | Vanavass Resort";
        return () => {
            document.title = old;
        };
    }, []);

    useEffect(() => {
        const controller = new AbortController();
        setState((s) => ({ ...s, loading: true, error: "" }));
        setSelected(null);
        fetchAvailability(search, controller.signal)
            .then((data) => setState({ loading: false, error: "", data }))
            .catch((err) => {
                if (err.name !== "AbortError") setState({ loading: false, error: err.message, data: null });
            });
        return () => controller.abort();
    }, [search.arrive, search.depart, search.adults, search.children, search.category]);

    const rooms = state.data?.rooms || [];

    useEffect(() => {
        const match = rooms.find((r) => r.title === search.room);
        setFilter(match ? match._id : "all");
    }, [state.data]);

    const visible = filter === "all" ? rooms : rooms.filter((r) => r._id === filter);
    const chosenRoom = rooms.find((r) => r._id === selected?.roomId);
    const chosenRate = chosenRoom?.rates.find((r) => r.code === selected?.rate);
    const nights = state.data?.search.nights || 1;
    const guestsLabel = `${search.adults} adult${search.adults > 1 ? "s" : ""}${search.children ? `, ${search.children} child${search.children > 1 ? "ren" : ""}` : ""}`;

    const onSearch = (p) => {
        const qs = new URLSearchParams({ arrive: p.arrive, depart: p.depart, adults: p.adults, children: p.children });
        if (p.category) qs.set("category", p.category);
        if (p.room) qs.set("room", p.room);
        setParams(qs);
    };

    return (
        <>
            <Header />
            <main className="min-h-screen bg-paper pt-[73px]">
                <section className="px-4 pb-10 pt-12 text-center sm:px-7">
                    <h1 className="font-serif text-[clamp(2rem,4vw,2.8rem)] font-light text-forest-deep">
                        Plan your stay
                    </h1>
                    <p className="mt-2 text-[13px] text-muted">A thoughtful stay, made just for you.</p>
                    <div className="mt-8">
                        <BookingBar id="book" onSearch={onSearch} initial={search} />
                    </div>
                </section>

                <ol
                    className="flex items-center justify-around bg-white px-4 py-5 text-[12px] text-muted"
                    aria-label="Booking steps"
                >
                    {STEPS.map((step, i) => (
                        <li
                            key={step}
                            className={`flex items-center gap-2 ${i === 0 ? "text-forest-deep" : ""}`}
                            aria-current={i === 0 ? "step" : undefined}
                        >
                            <span className={`size-4 rounded-full ${i === 0 ? "bg-forest" : "bg-sand"}`} />
                            {String(i + 1).padStart(2, "0")} {step}
                        </li>
                    ))}
                </ol>

                <section className="mx-auto max-w-[1294px] px-4 pb-24 pt-10 sm:px-7">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#a97835]">
                        Available options
                    </p>
                    <h2 className="mt-2 font-serif text-[clamp(1.8rem,3vw,2.4rem)] font-light text-forest-deep">
                        Choose your room
                    </h2>
                    <p className="mt-2 text-[12px] text-muted">
                        Select the room that best suits your stay. Rates and availability are for{" "}
                        {dateRange(search.arrive, search.depart)}.
                    </p>

                    {rooms.length > 1 && (
                        <div className="mt-6 flex flex-wrap gap-2" role="tablist" aria-label="Filter rooms">
                            <button
                                type="button"
                                role="tab"
                                aria-selected={filter === "all"}
                                onClick={() => setFilter("all")}
                                className={pill(filter === "all")}
                            >
                                All rooms
                            </button>
                            {rooms.map((r) => (
                                <button
                                    key={r._id}
                                    type="button"
                                    role="tab"
                                    aria-selected={filter === r._id}
                                    onClick={() => setFilter(r._id)}
                                    className={pill(filter === r._id)}
                                >
                                    {r.title}
                                </button>
                            ))}
                        </div>
                    )}

                    <div className="mt-8 grid items-start gap-8 lg:grid-cols-[1fr_300px]">
                        <div className="space-y-8">
                            {state.loading && [0, 1].map((i) => <RoomOptionSkeleton key={i} />)}
                            {!state.loading &&
                                visible.map((room) => (
                                    <RoomOption
                                        key={room._id}
                                        room={room}
                                        search={state.data.search}
                                        selectedRate={selected?.roomId === room._id ? selected.rate : null}
                                        onSelect={(roomId, rate) => setSelected({ roomId, rate })}
                                    />
                                ))}
                            {!state.loading && state.error && (
                                <p className="rounded-xl bg-white p-8 text-center text-[14px] text-muted">
                                    {state.error}
                                </p>
                            )}
                            {!state.loading && !state.error && !visible.length && (
                                <p className="rounded-xl bg-white p-8 text-center text-[14px] text-muted">
                                    No rooms found for these dates. Try different dates or another stay type.
                                </p>
                            )}
                        </div>

                        <aside className="rounded-xl border border-forest/10 bg-white p-5 lg:sticky lg:top-[90px]">
                            <h3 className="font-serif text-[20px] text-forest-deep">Your stay</h3>
                            <p className="mt-3 text-[12px] text-muted">{dateRange(search.arrive, search.depart)}</p>
                            <p className="mt-1 text-[12px] text-muted">
                                {nights} night{nights > 1 ? "s" : ""} &middot; {guestsLabel} &middot;{" "}
                                {state.data?.search.rooms || 1} room
                            </p>
                            <div className="mt-4 border-t border-gold pt-4">
                                <p className="text-[11px] uppercase tracking-[0.12em] text-muted">Room selection</p>
                                <p className="mt-1.5 text-[13px] font-semibold text-ink">
                                    {chosenRoom ? chosenRoom.title : "No room selected yet"}
                                </p>
                                {chosenRate && <p className="text-[11px] text-muted">{chosenRate.name}</p>}
                            </div>
                            <div className="mt-4 border-t border-gold pt-4">
                                <p className="text-[11px] uppercase tracking-[0.12em] text-muted">Estimated total</p>
                                <p className="mt-1.5 font-serif text-[28px] text-forest-deep">
                                    {formatINR(chosenRoom?.pricing.total)}
                                </p>
                                <p className="mt-1 text-[10px] text-muted">
                                    {chosenRoom
                                        ? `Includes ${formatINR(chosenRoom.pricing.taxesAndFees)} taxes and fees${chosenRoom.pricing.extraGuestTotal ? ` and ${formatINR(chosenRoom.pricing.extraGuestTotal)} extra guest charges` : ""}`
                                        : "Taxes and fees are added once you pick a room"}
                                </p>
                            </div>
                            <button
                                type="button"
                                disabled={!chosenRoom}
                                onClick={() =>
                                    toast.success(`${chosenRoom.title} selected. Guest details is the next step.`)
                                }
                                className="mt-5 w-full cursor-pointer rounded-full bg-forest-deep py-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-white transition-colors hover:bg-forest disabled:cursor-not-allowed disabled:bg-sand disabled:text-forest/40"
                            >
                                Continue
                            </button>
                        </aside>
                    </div>
                </section>
            </main>
            <Footer />
        </>
    );
}