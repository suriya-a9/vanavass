import aboutImg from "../../assets/images/about.webp";
import { Reveal, scrollToId } from "../../utils/animations";
import { RESORT } from "./homeData";

const mapsHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(RESORT.address)}`;

const ROWS = [
    { value: RESORT.phone, label: "PHONE", href: RESORT.phoneHref },
    { value: RESORT.email, label: "EMAIL", href: `mailto:${RESORT.email}` },
    { value: RESORT.address, label: "ADDRESS", href: mapsHref, external: true },
];

const About = () => (
    <section id="about" className="bg-sand py-14 md:py-16">
        <div className="mx-auto grid max-w-[1294px] items-center gap-10 px-6 lg:grid-cols-[45%_1fr] lg:gap-14">
            <Reveal variant="wipe" className="group relative aspect-[16/10] overflow-hidden rounded-sm lg:aspect-[16/9]">
                <img src={aboutImg} alt="Vanavass Resort building and lawn" className="wipe-img absolute inset-0 h-full w-full object-cover" />
                <div className="absolute inset-0 bg-linear-to-t from-black/60 via-black/10 to-black/20" />
                <div className="on-dark absolute inset-0 flex flex-col justify-end p-6 sm:p-8">
                    <p className="text-[11px] font-medium tracking-[0.22em] text-white">WELCOME</p>
                    <h2 className="mt-3 font-serif text-[clamp(2.2rem,4.2vw,3.5rem)] font-normal leading-[1.05] text-white">
                        A Little About
                        <br />
                        Vanavass
                    </h2>
                    <button
                        type="button"
                        onClick={() => scrollToId("explore")}
                        style={{ "--sweep": "var(--color-forest)" }}
                        className="sweep mt-5 w-fit bg-moss px-5 py-3 text-[11px] font-medium tracking-[0.12em] text-white"
                    >
                        EXPLORE MORE
                    </button>
                </div>
            </Reveal>

            <Reveal variant="none">
                <Reveal as="p" delay={100} className="max-w-[560px] text-[16px] leading-relaxed text-muted">
                    {RESORT.tagline}
                </Reveal>
                <ul className="mt-6">
                    {ROWS.map((r, i) => (
                        <Reveal as="li" key={r.label} variant="none" className="relative">
                            <span className="draw-line absolute inset-x-0 top-0 h-px bg-forest-deep/15" style={{ "--delay": `${200 + i * 150}ms` }} />
                            <a
                                href={r.href}
                                {...(r.external ? { target: "_blank", rel: "noreferrer" } : {})}
                                className="group/row flex items-center justify-between gap-6 py-5 transition-[padding] duration-500 hover:pl-3"
                            >
                                <span className="font-serif text-[clamp(1.2rem,2vw,1.6rem)] font-light leading-snug text-forest-deep">
                                    {r.value}
                                </span>
                                <span className="shrink-0 text-[13px] tracking-wide text-muted">{r.label}</span>
                            </a>
                            {i === ROWS.length - 1 && (
                                <span className="draw-line absolute inset-x-0 bottom-0 h-px bg-forest-deep/15" style={{ "--delay": `${350 + i * 150}ms` }} />
                            )}
                        </Reveal>
                    ))}
                </ul>
            </Reveal>
        </div>
    </section>
);

export default About;