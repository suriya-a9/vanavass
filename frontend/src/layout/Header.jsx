import { useLocation, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import logo from "../assets/images/logo.png";
import { NAV_LINKS } from "../components/home/homeData";
import { scrollToId, useActiveSection, useScrolled } from "../utils/animations";

const SECTION_IDS = NAV_LINKS.map((l) => l.id);

const Header = () => {
    const [open, setOpen] = useState(false);
    const scrolled = useScrolled(24);
    const section = useActiveSection(SECTION_IDS);
    const location = useLocation();
    const navigate = useNavigate();
    const onAbout = location.pathname === "/about";
    const onBooking = location.pathname === "/booking";
    const onGallery = location.pathname === "/gallery";
    const onGroupAdventure = location.pathname === "/group-adventure";
    const offHome = onAbout || onBooking || onGallery || onGroupAdventure || location.pathname === "/account";
    const leavesPage = (id) => offHome && id !== "contact" && !(onBooking && id === "book");
    const active = onAbout ? "about" : onBooking ? "rooms" : onGallery ? "gallery" : section;
    const hrefFor = (id) =>
        id === "about"
            ? "/about"
            : id === "gallery"
                ? "/gallery"
                : id === "home"
                    ? "/"
                    : leavesPage(id)
                        ? `/#${id}`
                        : `#${id}`;

    useEffect(() => {
        const onKey = (e) => e.key === "Escape" && setOpen(false);
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, []);

    const go = (id) => (e) => {
        e.preventDefault();
        setOpen(false);
        if (id === "home") {
            if (location.pathname !== "/") navigate("/");
            else window.scrollTo({ top: 0, behavior: "smooth" });
        } else if (id === "about") {
            if (!onAbout) navigate("/about");
            else window.scrollTo({ top: 0, behavior: "smooth" });
        } else if (id === "gallery") {
            if (!onGallery) navigate("/gallery");
        } else if (leavesPage(id)) navigate(`/#${id}`);
        else scrollToId(id);
    };

    return (
        <header
            className={`on-dark fixed inset-x-0 top-0 z-50 bg-forest text-peach transition-[height,box-shadow] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${scrolled ? "h-[60px] shadow-[0_12px_30px_-14px_rgba(0,0,0,0.5)]" : "h-[73px]"
                }`}
        >
            <div
                className="intro mx-auto flex h-full max-w-[1440px] items-center justify-between px-6 lg:px-10"
                style={{ "--delay": "0ms" }}
            >
                <a href="/" onClick={go("home")} aria-label="Vanavass Resort, home">
                    <img
                        src={logo}
                        alt="Vanavass Resort"
                        className={`w-auto transition-[height] duration-500 ${scrolled ? "h-8" : "h-10"}`}
                    />
                </a>

                <nav aria-label="Main" className="hidden items-center gap-8 text-[17px] font-medium lg:flex xl:gap-14">
                    {NAV_LINKS.map((l) => (
                        <a
                            key={l.id}
                            href={hrefFor(l.id)}
                            onClick={go(l.id)}
                            aria-current={active === l.id ? "true" : undefined}
                            className="nav-link transition-colors duration-300 hover:text-white aria-[current=true]:text-white"
                        >
                            {l.label}
                        </a>
                    ))}
                </nav>

                <div className="flex items-center gap-3">
                    <button
                        type="button"
                        onClick={() => navigate("/group-adventure")}
                        className="hidden rounded-xl border border-peach/35 px-4 py-2.5 text-[14px] font-medium text-peach transition hover:bg-white/10 xl:inline-flex"
                    >
                        Group Adventure
                    </button>
                    <button
                        type="button"
                        onClick={() => navigate("/account")}
                        className="hidden rounded-xl border border-peach/35 px-4 py-2.5 text-[14px] font-medium text-peach transition hover:bg-white/10 lg:inline-flex"
                    >
                        My Account
                    </button>
                    <button
                        type="button"
                        onClick={go("book")}
                        style={{ "--sweep": "var(--color-gold)" }}
                        className="sweep rounded-xl bg-cream px-6 py-2.5 text-[16px] font-medium text-forest"
                    >
                        Book Now
                    </button>
                    <button
                        type="button"
                        aria-label="Menu"
                        aria-expanded={open}
                        aria-controls="mobile-nav"
                        onClick={() => setOpen((o) => !o)}
                        className="relative grid size-10 place-items-center lg:hidden"
                    >
                        <span
                            className={`absolute h-0.5 w-6 bg-peach transition duration-500 ${open ? "rotate-45" : "-translate-y-2"}`}
                        />
                        <span
                            className={`absolute h-0.5 w-6 bg-peach transition duration-300 ${open ? "opacity-0" : ""}`}
                        />
                        <span
                            className={`absolute h-0.5 w-6 bg-peach transition duration-500 ${open ? "-rotate-45" : "translate-y-2"}`}
                        />
                    </button>
                </div>
            </div>

            <div
                id="mobile-nav"
                aria-hidden={!open}
                className={`absolute inset-x-0 top-full grid bg-forest transition-[grid-template-rows] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] lg:hidden ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                    }`}
            >
                <nav aria-label="Mobile" className="overflow-hidden">
                    <ul className="flex flex-col px-6 pb-6 pt-2 text-[20px] font-medium">
                        {NAV_LINKS.map((l, i) => (
                            <li
                                key={l.id}
                                className={`transition duration-500 ${open ? "translate-y-0 opacity-100" : "-translate-y-2 opacity-0"}`}
                                style={{ transitionDelay: open ? `${i * 50 + 100}ms` : "0ms" }}
                            >
                                <a
                                    href={hrefFor(l.id)}
                                    tabIndex={open ? 0 : -1}
                                    onClick={go(l.id)}
                                    className={`block border-b border-peach/15 py-3 ${active === l.id ? "text-white" : ""}`}
                                >
                                    {l.label}
                                </a>
                            </li>
                        ))}
                        <li className={`transition duration-500 ${open ? "translate-y-0 opacity-100" : "-translate-y-2 opacity-0"}`}>
                            <button type="button" tabIndex={open ? 0 : -1} onClick={() => { setOpen(false); navigate("/group-adventure"); }} className="block w-full border-b border-peach/15 py-3 text-left">
                                Special Group Adventure
                            </button>
                        </li>
                        <li
                            className={`transition duration-500 ${open ? "translate-y-0 opacity-100" : "-translate-y-2 opacity-0"}`}
                        >
                            <button
                                type="button"
                                tabIndex={open ? 0 : -1}
                                onClick={() => {
                                    setOpen(false);
                                    navigate("/account");
                                }}
                                className="block w-full border-b border-peach/15 py-3 text-left"
                            >
                                My Account
                            </button>
                        </li>
                    </ul>
                </nav>
            </div>
        </header>
    );
};

export default Header;