import diningImg from "../../assets/images/dine.webp";
import { Reveal, SplitWords, useParallax } from "../../utils/animations";
import { DINING_HOURS, RESORT } from "./homeData";

const Dining = () => {
    const parallaxRef = useParallax(0.1);

    return (
        <section id="dine" className="on-dark bg-forest-deep px-6 py-16 md:py-20">
            <div className="mx-auto grid max-w-[1294px] items-center gap-12 lg:grid-cols-2 lg:gap-20">
                <Reveal variant="wipe" className="relative h-[460px] overflow-hidden rounded-[2rem] md:h-[560px] lg:h-[680px]">
                    <div ref={parallaxRef} className="absolute -inset-y-[10%] inset-x-0 will-change-transform">
                        <img src={diningImg} alt="Open-air terrace dining at night" className="wipe-img h-full w-full object-cover" />
                    </div>
                </Reveal>

                <Reveal variant="none">
                    <p className="text-[12px] font-medium tracking-[0.2em] text-gold">DINE</p>
                    <h2 className="mt-5 font-serif text-[clamp(2.4rem,4.6vw,4rem)] font-light leading-[1.08] text-paper">
                        <SplitWords text="A kitchen that cooks from" start={100} />
                        <SplitWords text="the garden and the boats." italic start={500} />
                    </h2>
                    <Reveal as="p" delay={700} className="mt-7 max-w-[460px] text-[16px] leading-relaxed text-paper/65">
                        Forty seats, one daily menu, and a wine list built around small growers. Non-residents welcome for
                        dinner, Wednesday to Sunday.
                    </Reveal>

                    <ul className="mt-9 max-w-[560px]">
                        {DINING_HOURS.map((h, i) => (
                            <li key={h.name} className="relative flex items-center justify-between py-4 text-[15px] text-paper">
                                <span className="draw-line absolute inset-x-0 top-0 h-px bg-paper/20" style={{ "--delay": `${800 + i * 150}ms` }} />
                                <span>{h.name}</span>
                                <span className="text-paper/60">{h.time}</span>
                                {i === DINING_HOURS.length - 1 && (
                                    <span className="draw-line absolute inset-x-0 bottom-0 h-px bg-paper/20" style={{ "--delay": `${1100}ms` }} />
                                )}
                            </li>
                        ))}
                    </ul>

                    <Reveal delay={1100} className="mt-9 flex flex-wrap gap-3">
                        <a
                            href={RESORT.phoneHref}
                            style={{ "--sweep": "#ffffff" }}
                            className="sweep rounded-full bg-gold px-7 py-3.5 text-[15px] text-forest-deep"
                        >
                            Reserve a table
                        </a>
                        <button
                            type="button"
                            style={{ "--sweep": "rgba(255,255,255,0.14)" }}
                            className="sweep rounded-full border border-paper/40 px-7 py-3.5 text-[15px] text-paper"
                        >
                            Sample menu
                        </button>
                    </Reveal>
                </Reveal>
            </div>
        </section>
    );
};

export default Dining;