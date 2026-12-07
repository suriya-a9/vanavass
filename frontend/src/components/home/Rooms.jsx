import { useMemo, useState } from "react";
import SectionHeading from "./SectionHeading";
import RoomCard, { RoomSkeleton } from "./RoomCard";
import { useResortInventory } from "../../services/resortApi";

const pill = (active) =>
    `rounded-full border px-5 py-2 text-[14px] transition-colors duration-300 cursor-pointer ${active
        ? "border-forest bg-forest text-cream"
        : "border-forest/25 text-forest hover:border-forest hover:bg-forest/5"
    }`;

const Rooms = () => {
    const { categories, rooms, loading, error } = useResortInventory();
    const [active, setActive] = useState("all");

    const tabs = useMemo(
        () => categories.filter((c) => rooms.some((r) => (r.category?._id || r.category) === c._id)),
        [categories, rooms]
    );
    const visible = useMemo(
        () => (active === "all" ? rooms : rooms.filter((r) => (r.category?._id || r.category) === active)),
        [rooms, active]
    );

    return (
        <section id="rooms" className="px-6 pb-20 pt-6 md:pb-28">
            <div className="mx-auto max-w-[1294px]">
                <SectionHeading label="STAY" title="Rooms" />

                {tabs.length > 1 && (
                    <div className="mt-8 flex flex-wrap gap-3" role="tablist" aria-label="Room categories">
                        <button
                            type="button"
                            role="tab"
                            aria-selected={active === "all"}
                            onClick={() => setActive("all")}
                            className={pill(active === "all")}
                        >
                            All
                        </button>
                        {tabs.map((c) => (
                            <button
                                key={c._id}
                                type="button"
                                role="tab"
                                aria-selected={active === c._id}
                                onClick={() => setActive(c._id)}
                                className={pill(active === c._id)}
                            >
                                {c.name}
                            </button>
                        ))}
                    </div>
                )}

                <div className="mt-12 grid gap-x-10 gap-y-14 md:grid-cols-3">
                    {loading && [0, 1, 2].map((i) => <RoomSkeleton key={i} />)}
                    {!loading && visible.map((room, i) => <RoomCard key={room._id} room={room} index={i} />)}
                </div>

                {!loading && !visible.length && (
                    <p className="mt-12 text-center text-[15px] text-muted">
                        {error
                            ? "We couldn’t load our rooms right now. Please try again shortly."
                            : "Rooms will be listed here soon."}
                    </p>
                )}
            </div>
        </section>
    );
};

export default Rooms;