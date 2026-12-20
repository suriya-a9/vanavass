import SectionHeading from "./SectionHeading";
import { Reveal } from "../../utils/animations";
import {
    Wifi,
    Tv,
    Bath,
    Wind,
    DoorOpen,
    Gamepad2,
    Armchair,
    Flower2,
    Trees,
    Footprints,
    Flame,
    Route,
    CarFront,
    BusFront,
    Compass,
} from "lucide-react";

const AMENITY_GROUPS = [
    {
        title: "Stay connected",
        subtitle: "Thoughtful connectivity throughout the resort",
        icon: Wifi,
        items: [
            { label: "Complimentary Wi-Fi", icon: Wifi },
            { label: "Separate Wi-Fi networks for ground floor and first floor", icon: Wifi },
            { label: "Dedicated Wi-Fi for the Luxury Mud House", icon: Wifi },
            { label: "Internet-enabled TVs", icon: Tv },
        ],
    },
    {
        title: "Comfort & convenience",
        subtitle: "The essentials that make your stay easy",
        icon: Wind,
        items: [
            { label: "Attached bathrooms", icon: Bath },
            { label: "Air-conditioned Luxury Rooms", icon: Wind },
            { label: "Open terrace balcony", icon: DoorOpen },
            { label: "Reception and entrance portico", icon: DoorOpen },
        ],
    },
    {
        title: "Leisure & outdoors",
        subtitle: "Space to unwind, play and enjoy the surroundings",
        icon: Trees,
        items: [
            { label: "Indoor games – Carrom and Chess", icon: Gamepad2 },
            { label: "Outdoor swing", icon: Armchair },
            { label: "Landscaped garden", icon: Flower2 },
            { label: "Trees and flowering plants", icon: Trees },
            { label: "Scenic walking areas", icon: Footprints },
            { label: "Two separate campfire areas", icon: Flame },
        ],
    },
    {
        title: "Getting here & exploring",
        subtitle: "Easy access, parking and local experiences",
        icon: Route,
        items: [
            { label: "Easy main-road access", icon: Route },
            { label: "Parking for 5–6 cars", icon: CarFront },
            { label: "Parking for 2 large buses", icon: BusFront },
            { label: "Jeep safari and sightseeing arrangements", icon: Compass },
        ],
    },
];

const Amenities = () => (
    <section id="amenities" className="px-6 pb-24 pt-4 md:pb-28">
        <div className="mx-auto max-w-[1294px]">
            <SectionHeading label="The Vanavass experience" title="Amenities & facilities" />
            <Reveal as="p" delay={100} className="mx-auto mt-4 max-w-2xl text-center text-[15px] leading-relaxed text-ink/60">
                Everything you need for a comfortable stay, with plenty of ways to enjoy the outdoors and the surrounding hills.
            </Reveal>

            <div className="mt-12 grid gap-5 md:grid-cols-2">
                {AMENITY_GROUPS.map((group, groupIndex) => {
                    const GroupIcon = group.icon;
                    return (
                        <Reveal
                            variant="zoom"
                            as="article"
                            key={group.title}
                            delay={groupIndex * 90}
                            className="rounded-[26px] border border-ink/[0.07] bg-paper p-6 shadow-[0_10px_30px_-18px_rgba(0,0,0,0.22)] sm:p-8"
                        >
                            <div className="flex items-start gap-4 border-b border-ink/10 pb-5">
                                <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-forest/10 text-forest">
                                    <GroupIcon size={22} strokeWidth={1.6} />
                                </span>
                                <div>
                                    <h3 className="font-serif text-[23px] leading-tight text-forest-deep">{group.title}</h3>
                                    <p className="mt-1.5 text-sm leading-relaxed text-ink/55">{group.subtitle}</p>
                                </div>
                            </div>
                            <ul className="mt-5 grid gap-x-5 gap-y-4 sm:grid-cols-2">
                                {group.items.map((item) => {
                                    const ItemIcon = item.icon;
                                    return (
                                        <li key={item.label} className="flex items-start gap-3 text-sm leading-relaxed text-ink/75">
                                            <ItemIcon size={18} strokeWidth={1.6} className="mt-0.5 shrink-0 text-forest/75" />
                                            <span>{item.label}</span>
                                        </li>
                                    );
                                })}
                            </ul>
                        </Reveal>
                    );
                })}
            </div>
        </div>
    </section>
);

export default Amenities;
