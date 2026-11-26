import SectionHeading from "./SectionHeading";
import { Reveal, scrollToId } from "../../utils/animations";
import { OFFERS } from "./homeData";

const Offers = () => (
    <section id="offers" className="px-6 py-20 md:py-28">
        <div className="mx-auto max-w-[1294px]">
            <SectionHeading
                label="STAY"
                title="Offers"
                action={
                    <button
                        type="button"
                        onClick={() => scrollToId("book")}
                        style={{ "--sweep": "var(--color-forest)" }}
                        className="sweep on-dark bg-moss px-8 py-3 text-[15px] text-white"
                    >
                        Book Now
                    </button>
                }
            />
            <div className="mt-12 grid gap-8 md:grid-cols-2">
                {OFFERS.map((offer, i) => (
                    <Reveal
                        key={offer.title}
                        delay={i * 150}
                        className="group overflow-hidden rounded-[28px] bg-cream shadow-[0_10px_30px_-12px_rgba(0,0,0,0.3)] transition-shadow duration-500 hover:shadow-[0_22px_44px_-16px_rgba(0,0,0,0.35)]"
                    >
                        <div className="relative aspect-[1.38] overflow-hidden">
                            <img
                                src={offer.image}
                                alt={offer.title}
                                className="h-full w-full object-cover object-top transition-transform duration-[1600ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
                            />
                            <span className="absolute bottom-0 right-0 rounded-tl-[28px] bg-forest px-7 py-5 font-serif text-[clamp(1.2rem,1.8vw,1.6rem)] text-gold">
                                Best Offer
                            </span>
                        </div>
                        <div className="p-6 pb-10 sm:p-8 sm:pb-12">
                            <h3 className="font-serif text-[clamp(1.6rem,2.4vw,2rem)] font-light text-forest-deep">
                                {offer.title}
                            </h3>
                            <p className="mt-3 max-w-[460px] font-serif text-[clamp(1.05rem,1.6vw,1.35rem)] font-light leading-snug text-ink/80">
                                {offer.text}
                            </p>
                        </div>
                    </Reveal>
                ))}
            </div>
        </div>
    </section>
);

export default Offers;