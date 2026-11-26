import SectionHeading from "./SectionHeading";
import { Reveal } from "../../utils/animations";
import { EXPLORE_ITEMS } from "./homeData";

const ExploreCard = ({ item, index }) => (
    <Reveal
        variant="wipe"
        delay={index * 160}
        className={`group on-dark relative overflow-hidden rounded-[2rem] max-lg:min-h-[320px] ${
            item.featured ? "max-lg:min-h-[440px] lg:row-span-2" : ""
        }`}
    >
        <img src={item.image} alt={item.title} className="wipe-img absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-linear-to-t from-black/75 via-black/15 to-black/5 transition-opacity duration-700 group-hover:opacity-90" />
        <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
            <span className="inline-block rounded-full bg-white/20 px-3 py-1 text-[11px] font-medium tracking-[0.12em] text-white backdrop-blur-sm">
                {item.tag}
            </span>
            <h3
                className={`mt-3 font-serif font-light leading-tight text-white ${
                    item.featured ? "text-[clamp(2rem,3.6vw,3.2rem)]" : "text-[clamp(1.6rem,2.2vw,2rem)]"
                }`}
            >
                {item.title}
            </h3>
            <div
                className={`grid transition-[grid-template-rows] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                    item.featured
                        ? "grid-rows-[1fr]"
                        : "grid-rows-[1fr] lg:grid-rows-[0fr] lg:group-hover:grid-rows-[1fr]"
                }`}
            >
                <p className="overflow-hidden pt-3 text-[15px] leading-relaxed text-white/85 sm:max-w-[460px]">
                    {item.text}
                </p>
            </div>
        </div>
    </Reveal>
);

const Explore = () => (
    <section id="explore" className="px-6 py-20 md:py-24">
        <div className="mx-auto max-w-[1294px]">
            <SectionHeading
                label="Near Vanavass"
                title="Explore"
                display
                aside="Vanavass Resort offers a variety of enriching activities that let guests immerse themselves in the natural beauty and cultural richness of Kanthaloor and the surrounding Western Ghats."
            />
            <div className="mt-12 grid gap-5 lg:h-[640px] lg:grid-cols-[1.5fr_1fr] lg:grid-rows-2">
                {EXPLORE_ITEMS.map((item, i) => (
                    <ExploreCard key={item.title} item={item} index={i} />
                ))}
            </div>
        </div>
    </section>
);

export default Explore;