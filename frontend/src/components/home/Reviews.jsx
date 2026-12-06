import SectionHeading from "./SectionHeading";
import { Reveal } from "../../utils/animations";
import { Star } from "./Icons";
import { REVIEWS } from "./homeData";

const Reviews = () => (
    <section id="reviews" className="px-6 py-20 md:py-28">
        <div className="mx-auto max-w-[1294px]">
            <SectionHeading
                label="Precious"
                title="Our Reviews"
                display
                aside="Vanavass Resort offers a variety of enriching activities that let guests immerse themselves in the natural beauty and cultural richness of Kanthaloor and the surrounding Western Ghats."
            />
            <div className="mt-12 grid gap-8 md:grid-cols-2">
                {REVIEWS.map((r, i) => (
                    <Reveal
                        key={r.name}
                        variant="none"
                        className="rounded-3xl bg-white p-8 shadow-[0_10px_30px_-12px_rgba(0,0,0,0.25)] sm:p-10"
                    >
                        <Reveal delay={i * 150} className="flex items-center gap-5">
                            <img src={r.avatar} alt={r.name} className="size-20 rounded-full object-cover" />
                            <div>
                                <p className="text-[20px] text-black">{r.name}</p>
                                <p className="mt-1 text-[16px] text-black/80">{r.place}</p>
                            </div>
                        </Reveal>
                        <div
                            className="mt-6 flex gap-1.5"
                            aria-label="5 out of 5 stars"
                            role="img"
                            style={{ "--delay": `${i * 150 + 200}ms` }}
                        >
                            {[0, 1, 2, 3, 4].map((s) => (
                                <span key={s} className="pop" style={{ "--i": s }}>
                                    <Star className="size-8" />
                                </span>
                            ))}
                        </div>
                        <Reveal as="p" delay={i * 150 + 300} className="mt-6 text-[15px] leading-relaxed text-muted">
                            {r.text}
                        </Reveal>
                    </Reveal>
                ))}
            </div>
            <Reveal className="mt-12 flex justify-center">
                <button
                    type="button"
                    style={{ "--sweep": "var(--color-forest)" }}
                    className="sweep on-dark bg-moss px-10 py-3.5 text-[15px] text-white"
                >
                    See all reviews
                </button>
            </Reveal>
        </div>
    </section>
);

export default Reviews;