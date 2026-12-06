import logo from "../assets/images/logo.png";
import bgImg from "../assets/images/hero.jpg";
import { Reveal } from "../utils/animations";
import { FOOTER_COLUMNS, RESORT } from "../components/home/homeData";

const colTitle = "text-[11px] font-bold tracking-[0.18em] text-gold";
const linkCls = "link-u inline-block text-[15px] text-white";

const Footer = ({ id = "contact" }) => (
    <footer id={id} className="on-dark relative isolate overflow-hidden bg-leaf text-white">
        <img src={bgImg} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover opacity-25 blur-[2px]" />
        <div className="absolute inset-0 -z-10 bg-leaf/80" />

        <Reveal variant="none" className="mx-auto max-w-[1294px] px-6 pt-20">
            <div className="grid gap-14 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
                <Reveal>
                    <img src={logo} alt="Vanavass Resort" className="h-12 w-auto" />
                    <p className="mt-8 max-w-[440px] text-[15px] leading-relaxed text-gold">{RESORT.tagline}</p>
                </Reveal>

                <Reveal delay={100}>
                    <h3 className={colTitle}>{FOOTER_COLUMNS[0].title}</h3>
                    <ul className="mt-5 space-y-3">
                        {FOOTER_COLUMNS[0].links.map((l) => (
                            <li key={l}>
                                <a href="#" className={linkCls}>
                                    {l}
                                </a>
                            </li>
                        ))}
                    </ul>
                </Reveal>

                <Reveal delay={200}>
                    <h3 className={colTitle}>VISIT</h3>
                    <ul className="mt-5 space-y-3 text-[15px]">
                        {RESORT.addressLines.map((l) => (
                            <li key={l}>{l}</li>
                        ))}
                        <li>
                            <a href={RESORT.phoneHref} className={linkCls}>
                                {RESORT.phone}
                            </a>
                        </li>
                        <li>
                            <a href={`mailto:${RESORT.email}`} className={linkCls}>
                                {RESORT.email}
                            </a>
                        </li>
                    </ul>
                </Reveal>

                <Reveal delay={300}>
                    <h3 className={colTitle}>{FOOTER_COLUMNS[1].title}</h3>
                    <ul className="mt-5 space-y-3">
                        {FOOTER_COLUMNS[1].links.map((l) => (
                            <li key={l}>
                                <a href="#" className={linkCls}>
                                    {l}
                                </a>
                            </li>
                        ))}
                    </ul>
                </Reveal>
            </div>

            <span className="draw-line mt-16 block h-px bg-white/30" style={{ "--delay": "400ms" }} />
            <div className="flex flex-col items-center justify-between gap-4 py-8 text-[15px] font-semibold sm:flex-row">
                <p>&copy; {new Date().getFullYear()} | All rights reserved</p>
                <p className="flex gap-2">
                    <a href="#" className="link-u">
                        Privacy
                    </a>
                    &middot;
                    <a href="#" className="link-u">
                        Accessibility
                    </a>
                    &middot;
                    <a href="#" className="link-u">
                        Terms
                    </a>
                </p>
            </div>
        </Reveal>
    </footer>
);

export default Footer;