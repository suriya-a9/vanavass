import heroImg from "../../assets/images/hero.jpg";
import BookingBar from "./BookingBar";
import { Leaf } from "./Icons";
import { PARTNERS } from "./homeData";
import { useParallax } from "../../utils/animations";

const LEAVES = [
    { x: "14%", s: "30px", dur: "17s", delay: "1.4s" },
    { x: "38%", s: "22px", dur: "21s", delay: "5s" },
    { x: "62%", s: "34px", dur: "19s", delay: "9s" },
    { x: "84%", s: "24px", dur: "23s", delay: "3s" },
];

const Hero = () => {
    const bgRef = useParallax(0.09);

    return (
        <>
            <section
                id="home"
                className="on-dark relative isolate h-[min(100svh,760px)] min-h-[620px] overflow-hidden bg-forest-deep"
            >
                <div ref={bgRef} className="absolute -inset-y-[8%] inset-x-0 will-change-transform">
                    <img src={heroImg} alt="" className="kenburns h-full w-full object-cover" />
                </div>
                <div className="absolute inset-0 bg-linear-to-r from-black/60 via-black/20 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 h-44 bg-linear-to-t from-black/50 to-transparent" />

                {LEAVES.map((l, i) => (
                    <span
                        key={i}
                        className="leaf"
                        style={{ "--x": l.x, "--s": l.s, "--dur": l.dur, "--delay": l.delay }}
                    >
                        <Leaf />
                    </span>
                ))}

                <div className="relative z-10 mx-auto flex h-full max-w-[1294px] flex-col justify-center px-6 pb-36 pt-[88px] lg:pl-16">
                    <h1 className="font-sans text-[clamp(3.6rem,10vw,8.6rem)] font-bold leading-[0.95] tracking-tight text-white">
                        <span className="line-mask">
                            <span style={{ "--delay": "250ms" }}>Resort</span>
                        </span>
                        <span className="line-mask">
                            <span style={{ "--delay": "400ms" }}>Booking</span>
                        </span>
                    </h1>
                    <p className="mt-6 text-[clamp(1.4rem,3vw,2.9rem)] font-medium leading-[1.15] text-white">
                        <span className="line-mask">
                            <span style={{ "--delay": "750ms" }}>Get premium quality</span>
                        </span>
                        <span className="line-mask">
                            <span style={{ "--delay": "900ms" }}>
                                Resorts with <b className="font-bold text-lime">Attractive Rates</b>
                            </span>
                        </span>
                    </p>
                </div>
            </section>

            <div className="relative z-30 -mt-[104px]">
                <div className="intro" style={{ "--delay": "1100ms" }}>
                    <BookingBar id="book" />
                </div>
                <div
                    className="intro relative z-0 mx-auto flex max-w-[1294px] flex-wrap items-center justify-center gap-x-24 gap-y-2 px-6 py-8 text-[clamp(1.1rem,1.6vw,1.4rem)] font-medium text-ink"
                    style={{ "--delay": "1500ms" }}
                >
                    {PARTNERS.map((p) => (
                        <span key={p}>{p}</span>
                    ))}
                </div>
            </div>
        </>
    );
};

export default Hero;