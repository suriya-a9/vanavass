import { Reveal } from "../../utils/animations";
import { Link } from "react-router-dom";
import { roomImage, roomMeta, roomText, formatPrice } from "../../services/resortApi";

export const RoomSkeleton = () => (
    <div className="animate-pulse">
        <div className="aspect-[4/5] rounded-[28px] bg-forest/10" />
        <div className="mt-6 h-7 w-2/3 rounded bg-forest/10" />
        <div className="mt-4 h-4 w-1/2 rounded bg-forest/10" />
    </div>
);

const RoomCard = ({ room, index = 0 }) => {
    const image = roomImage(room);
    const price = formatPrice(room);
    return (
        <article className="group">
            <Link to={`/rooms/${room.slug || room._id}`} className="block" aria-label={`View ${room.title} details`}>
            <Reveal
                variant="wipe"
                delay={index * 150}
                className="aspect-[4/5] overflow-hidden rounded-[28px] bg-forest/10"
            >
                {image ? (
                    <img src={image} alt={room.title} loading="lazy" className="wipe-img h-full w-full object-cover" />
                ) : (
                    <div className="grid h-full w-full place-items-center text-sm text-forest/40">
                        Photo coming soon
                    </div>
                )}
            </Reveal>
            <Reveal variant="none" className="mt-6">
                {room.category?.name && (
                    <p className="mb-2 text-[11px] font-medium uppercase tracking-[0.2em] text-forest/60">
                        {room.category.name}
                    </p>
                )}
                <h3 className="font-serif text-[clamp(1.6rem,2.4vw,2rem)] font-light leading-tight text-forest-deep">
                    {room.title}
                </h3>
                <p className="mt-3 text-[14px] text-muted">{roomMeta(room)}</p>
                <span
                    className="draw-line mt-5 block h-px bg-forest-deep/20"
                    style={{ "--delay": `${index * 150 + 300}ms` }}
                />
                {roomText(room) && (
                    <p className="mt-5 line-clamp-3 text-[14px] font-medium leading-relaxed text-forest-deep">
                        {roomText(room)}
                    </p>
                )}
                {price && <p className="mt-4 text-[15px] font-semibold text-forest">{price}</p>}
            </Reveal>
            </Link>
        </article>
    );
};

export default RoomCard;