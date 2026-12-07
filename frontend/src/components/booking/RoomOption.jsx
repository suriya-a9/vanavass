import { useState } from "react";
import { roomImage, formatINR } from "../../services/resortApi";

const label = "text-[11px] font-semibold uppercase tracking-[0.16em]";

const Detail = ({ title, children }) => (
    <div>
        <p className={`${label} text-forest/60`}>{title}</p>
        <div className="mt-1.5 text-[13px] leading-relaxed text-ink">{children}</div>
    </div>
);

export const RoomOptionSkeleton = () => (
    <div className="animate-pulse overflow-hidden rounded-xl border border-forest/10 bg-paper">
        <div className="flex flex-col sm:flex-row">
            <div className="h-44 bg-forest/10 sm:w-[190px]" />
            <div className="flex-1 space-y-3 p-5">
                <div className="h-3 w-1/3 rounded bg-forest/10" />
                <div className="h-6 w-2/3 rounded bg-forest/10" />
                <div className="h-3 w-full rounded bg-forest/10" />
                <div className="h-3 w-1/2 rounded bg-forest/10" />
            </div>
        </div>
    </div>
);

const RoomOption = ({ room, search, selectedRate, onSelect }) => {
    const [open, setOpen] = useState(false);
    const { availability, pricing, rates } = room;
    const available = availability?.available;
    const image = roomImage(room);
    const bed = room.beds?.[0]?.type;
    const meta = [room.roomSize ? `${room.roomSize} sq ft` : null, `Up to ${room.maxGuests} guests`, bed].filter(Boolean);
    const isSelected = Boolean(selectedRate);

    return (
        <div className={available ? "" : "opacity-80"}>
            <article
                className={`overflow-hidden rounded-xl border bg-paper transition-colors ${isSelected ? "border-forest" : "border-forest/10"}`}
            >
                <div className="flex flex-col sm:flex-row">
                    <div className="relative h-48 shrink-0 bg-forest/10 sm:h-auto sm:w-[190px]">
                        {image ? (
                            <img src={image} alt={room.title} loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
                        ) : (
                            <div className="grid h-full place-items-center text-xs text-forest/40">Photo coming soon</div>
                        )}
                    </div>

                    <div className="flex min-w-0 flex-1 flex-col p-5">
                        <p className={`${label} text-[#a97835]`}>
                            {[room.stayType, bed].filter(Boolean).join(" \u00b7 ")}
                        </p>
                        <h3 className="mt-1.5 font-display text-[26px] font-medium uppercase leading-tight tracking-wide text-forest-deep">
                            {room.title}
                        </h3>
                        {(room.shortDescription || room.description) && (
                            <p className="mt-2 line-clamp-2 text-[13px] text-muted">{room.shortDescription || room.description}</p>
                        )}
                        <p className="mt-3 text-[12px] text-muted">{meta.join("  \u00b7  ")}</p>
                        {!!room.amenities?.length && (
                            <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[12px] text-forest-deep">
                                {room.amenities.slice(0, 3).map((a) => (
                                    <span key={a}>{"\u2713"} {a}</span>
                                ))}
                            </p>
                        )}

                        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-5">
                            <button
                                type="button"
                                onClick={() => setOpen((o) => !o)}
                                aria-expanded={open}
                                className="cursor-pointer text-[12px] text-ink underline-offset-4 hover:underline"
                            >
                                {open ? "Hide room details" : "View room details"} {open ? "\u2191" : "\u2197"}
                            </button>
                            <button
                                type="button"
                                disabled={!available}
                                onClick={() => onSelect(room._id, rates?.[0]?.code)}
                                className={`rounded-full px-6 py-2.5 text-[11px] font-semibold uppercase tracking-[0.12em] transition-colors disabled:cursor-not-allowed disabled:bg-forest/15 disabled:text-forest/50 ${isSelected ? "bg-forest-deep text-white" : "cursor-pointer bg-leaf text-white hover:bg-forest"
                                    }`}
                            >
                                {!available ? "Unavailable" : isSelected ? "Selected" : "Select room"}
                            </button>
                        </div>
                    </div>
                </div>

                {open && (
                    <div className="grid gap-5 border-t border-forest/10 bg-cream/60 p-5 sm:grid-cols-2">
                        {room.description && <Detail title="About this room">{room.description}</Detail>}
                        <Detail title="Room">
                            {[room.floor, room.view, room.bedrooms ? `${room.bedrooms} bedroom${room.bedrooms > 1 ? "s" : ""}` : null]
                                .filter(Boolean)
                                .join(" \u00b7 ") || "\u2014"}
                            {!!room.beds?.length && <p>{room.beds.map((b) => `${b.count} \u00d7 ${b.type}`).join(", ")}</p>}
                            {room.bathroom?.details && <p>{room.bathroom.details}</p>}
                            {room.extraBed?.available && <p>{room.extraBed.details || "Extra bed available"}</p>}
                        </Detail>
                        {!!room.amenities?.length && <Detail title="Amenities">{room.amenities.join(" \u00b7 ")}</Detail>}
                        <Detail title="Check-in / check-out">
                            {room.checkInTime} / {room.checkOutTime}
                        </Detail>
                        {!!room.rules?.length && (
                            <Detail title="House rules">
                                <ul className="list-disc pl-4">
                                    {room.rules.map((r) => (
                                        <li key={r}>{r}</li>
                                    ))}
                                </ul>
                            </Detail>
                        )}
                    </div>
                )}
            </article>

            <div className="mt-px rounded-b-xl bg-white p-4">
                {available ? (
                    <>
                        <p className={`${label} text-[#a97835]`}>Available offers</p>
                        <div className="mt-3 space-y-2.5">
                            {rates.map((rate) => {
                                const chosen = selectedRate === rate.code;
                                return (
                                    <div
                                        key={rate.code}
                                        className={`flex items-center justify-between gap-4 rounded-lg border px-4 py-3 ${chosen ? "border-forest bg-forest/5" : "border-forest/10"
                                            }`}
                                    >
                                        <div className="min-w-0">
                                            <p className="text-[13px] font-semibold text-ink">{rate.name}</p>
                                            <p className="text-[11px] text-muted">
                                                {[rate.description, rate.meals].filter(Boolean).join(" \u00b7 ")}
                                            </p>
                                            <p className={`mt-0.5 text-[11px] ${rate.cancellation.free ? "text-leaf" : "text-muted"}`}>
                                                {rate.cancellation.text}
                                            </p>
                                        </div>
                                        <div className="shrink-0 text-right">
                                            <p className="text-[18px] font-semibold text-ink">{formatINR(rate.perNight)}</p>
                                            <p className="text-[10px] text-muted">per night</p>
                                            <button
                                                type="button"
                                                onClick={() => onSelect(room._id, rate.code)}
                                                className="mt-0.5 cursor-pointer text-[11px] font-medium text-[#a97835] hover:underline"
                                            >
                                                {chosen ? "Chosen \u2713" : "Choose rate \u2192"}
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                        {(search?.nights > 1 || availability.availableUnits <= 2) && (
                            <p className="mt-3 text-[11px] text-muted">
                                {[
                                    search?.nights > 1
                                        ? `${search.nights} nights from ${formatINR(pricing.roomTotal + pricing.extraGuestTotal)} before taxes`
                                        : null,
                                    availability.availableUnits <= 2 ? `Only ${availability.availableUnits} left` : null,
                                ]
                                    .filter(Boolean)
                                    .join(" \u00b7 ")}
                            </p>
                        )}
                    </>
                ) : (
                    <p className="text-[13px] font-medium text-muted">{availability?.message || "Not available for these dates"}</p>
                )}
            </div>
        </div>
    );
};

export default RoomOption;