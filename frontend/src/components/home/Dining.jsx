import {
    ChefHat,
    Users,
    Utensils,
    Fish,
    Leaf,
    CookingPot,
} from "lucide-react";
import diningImg from "../../assets/images/dine.webp";
import { Reveal, SplitWords, useParallax } from "../../utils/animations";

const DINING_FEATURES = [
    {
        icon: Users,
        title: "Spacious dining hall",
        description: "Comfortable seating for 25–30 guests at a time.",
    },
    {
        icon: ChefHat,
        title: "Freshly prepared, on order",
        description: "A hygienic kitchen behind the dining hall, with a dedicated chef preparing meals fresh.",
    },
    {
        icon: CookingPot,
        title: "Regional favourites",
        description: "Enjoy authentic Kerala-style and Tamil Nadu-style cuisine.",
    },
    {
        icon: Fish,
        title: "A choice for every palate",
        description: "Vegetarian, non-vegetarian and freshly prepared fish dishes.",
    },
    {
        icon: Utensils,
        title: "Made for your group",
        description: "Customised food arrangements for families and larger groups.",
    },
];

const Dining = () => {
    const parallaxRef = useParallax(0.1);

    return (
        <section id="dine" className="on-dark overflow-hidden bg-forest-deep px-6 py-16 md:py-20">
            <div className="mx-auto grid max-w-[1294px] items-center gap-12 lg:grid-cols-[0.92fr_1.08fr] lg:gap-20">
                <Reveal variant="wipe" className="relative h-[460px] overflow-hidden rounded-[2rem] md:h-[560px] lg:h-[680px]">
                    <div ref={parallaxRef} className="absolute -inset-y-[10%] inset-x-0 will-change-transform">
                        <img
                            src={diningImg}
                            alt="Vanavass Resort dining area"
                            className="wipe-img h-full w-full object-cover"
                        />
                    </div>
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/65 to-transparent px-7 pb-7 pt-20 md:px-9 md:pb-9">
                        <p className="text-xs tracking-[0.22em] text-white/75">GOOD FOOD, GOOD COMPANY</p>
                        <p className="mt-2 font-serif text-2xl text-white md:text-3xl">Gather around the table.</p>
                    </div>
                </Reveal>

                <Reveal variant="none">
                    <p className="text-[12px] font-medium tracking-[0.2em] text-gold">DINE AT VANAVASS</p>
                    <h2 className="mt-5 max-w-[650px] font-serif text-[clamp(2.4rem,4.6vw,4rem)] font-light leading-[1.08] text-paper">
                        <SplitWords text="Fresh flavours, thoughtfully" start={100} />
                        <SplitWords text="prepared for every stay." italic start={500} />
                    </h2>
                    <Reveal as="p" delay={650} className="mt-6 max-w-[560px] text-[16px] leading-relaxed text-paper/65">
                        From regional favourites to meals planned around your group, enjoy freshly prepared food in a relaxed and welcoming dining space.
                    </Reveal>

                    <div className="mt-9 grid gap-x-7 sm:grid-cols-2">
                        {DINING_FEATURES.map((feature, index) => {
                            const FeatureIcon = feature.icon;
                            return (
                                <Reveal
                                    as="article"
                                    key={feature.title}
                                    delay={750 + index * 90}
                                    className={`border-t border-paper/20 py-5 ${index === DINING_FEATURES.length - 1 ? "sm:col-span-2" : ""}`}
                                >
                                    <div className="flex items-start gap-3.5">
                                        <span className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-full border border-gold/40 text-gold">
                                            <FeatureIcon size={19} strokeWidth={1.5} />
                                        </span>
                                        <div>
                                            <h3 className="text-[15px] font-medium text-paper">{feature.title}</h3>
                                            <p className="mt-1.5 text-sm leading-relaxed text-paper/60">{feature.description}</p>
                                        </div>
                                    </div>
                                </Reveal>
                            );
                        })}
                    </div>

                    <Reveal delay={1250} className="mt-5 flex items-start gap-3 rounded-2xl border border-gold/30 bg-white/[0.05] p-5">
                        <span className="mt-0.5 text-gold"><Leaf size={19} strokeWidth={1.6} /></span>
                        <p className="text-sm leading-relaxed text-paper/75">
                            <span className="font-semibold text-paper">A little note:</span> Food charges are extra for room-only bookings.
                        </p>
                    </Reveal>
                </Reveal>
            </div>
        </section>
    );
};

export default Dining;
