import SectionHeading from "./SectionHeading";
import { Reveal } from "../../utils/animations";
import { Icon } from "./Icons";
import { AMENITIES } from "./homeData";

const Amenities = () => (
    <section id="amenities" className="px-6 pb-24 pt-4 md:pb-28">
        <div className="mx-auto max-w-[1294px]">
            <SectionHeading label="Facilities" title="Amenities" />
            <Reveal
                variant="zoom"
                className="mt-10 rounded-[28px] bg-paper p-8 shadow-[0_10px_30px_-12px_rgba(0,0,0,0.25)] sm:p-12"
            >
                <ul className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
                    {AMENITIES.map((a, i) => (
                        <Reveal as="li" key={a.label} delay={(i % 4) * 70 + Math.floor(i / 4) * 90} className="group flex items-center gap-3 text-[15px] text-ink/80">
                            <Icon
                                name={a.icon}
                                className="size-6 shrink-0 text-ink/70 transition duration-500 group-hover:-translate-y-0.5 group-hover:scale-110 group-hover:text-forest"
                            />
                            <span className="transition-colors duration-300 group-hover:text-forest">{a.label}</span>
                        </Reveal>
                    ))}
                </ul>
            </Reveal>
        </div>
    </section>
);

export default Amenities;