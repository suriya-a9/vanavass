import SectionHeading from "./SectionHeading";
import { Reveal } from "../../utils/animations";
import { ROOMS } from "./homeData";

const Rooms = () => (
    <section id="rooms" className="px-6 pb-20 pt-6 md:pb-28">
        <div className="mx-auto max-w-[1294px]">
            <SectionHeading
                label="STAY"
                title="Rooms"
                action={
                    <button
                        type="button"
                        style={{ "--sweep": "var(--color-forest)" }}
                        className="sweep on-dark bg-moss px-8 py-3 text-[15px] text-white"
                    >
                        All rooms
                    </button>
                }
            />
            <div className="mt-12 grid gap-x-10 gap-y-14 md:grid-cols-3">
                {ROOMS.map((room, i) => (
                    <article key={room.title} className="group">
                        <Reveal variant="wipe" delay={i * 150} className="aspect-[4/5] overflow-hidden rounded-[28px]">
                            <img src={room.image} alt={room.title} className="wipe-img h-full w-full object-cover" />
                        </Reveal>
                        <Reveal variant="none" className="mt-6">
                            <h3 className="font-serif text-[clamp(1.6rem,2.4vw,2rem)] font-light leading-tight text-forest-deep">
                                {room.title}
                            </h3>
                            <p className="mt-3 text-[14px] text-muted">{room.meta}</p>
                            <span
                                className="draw-line mt-5 block h-px bg-forest-deep/20"
                                style={{ "--delay": `${i * 150 + 300}ms` }}
                            />
                            <p className="mt-5 text-[14px] font-medium leading-relaxed text-forest-deep">{room.text}</p>
                        </Reveal>
                    </article>
                ))}
            </div>
        </div>
    </section>
);

export default Rooms;