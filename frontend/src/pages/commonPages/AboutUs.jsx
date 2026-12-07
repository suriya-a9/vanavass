import { useEffect } from "react";
import { Link } from "react-router-dom";
import Header from "../../layout/Header";
import Footer from "../../layout/Footer";
import Gratitude from "../../components/home/Gratitude";
import { RESORT } from "../../components/home/homeData";
import { useResortInventory, roomImage, roomMeta, roomText } from "../../services/resortApi";
import { Reveal, useParallax } from "../../utils/animations";
import kerala from "../../assets/images/about-kerala.webp";
import nature from "../../assets/images/about-nature.webp";
import pool from "../../assets/images/about-pool.webp";
import waterfall from "../../assets/images/about-waterfall.webp";
import "./AboutUs.css";

const story =
    "Every stay at Vanavass becomes a beautiful memory. Thank you for choosing us to be a part of your journey. Your love and trust inspire us to create more meaningful moments surrounded by the beauty and serenity of nature.";
const bookClass = "sweep inline-block rounded-xl bg-forest px-8 py-3 text-center font-medium text-white";

export default function AboutUs() {
    const { rooms, loading: roomsLoading } = useResortInventory();
    const bg = useParallax(0.025);
    useEffect(() => {
        const old = document.title;
        document.title = "About Us | Vanavass Resort";
        return () => {
            document.title = old;
        };
    }, []);
    function submit(e) {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        const body = `Name: ${data.get("first")} ${data.get("last")}\nContact: ${data.get("phone")}\nEmail: ${data.get("email")}\n\n${data.get("message")}`;
        window.location.href = `mailto:${RESORT.email}?subject=${encodeURIComponent("Vanavass enquiry")}&body=${encodeURIComponent(body)}`;
    }
    return (
        <>
            <Header />
            <main className="about-page">
                <section
                    className="about-hero on-dark relative isolate overflow-hidden bg-forest"
                    aria-label="About Vanavass Resort"
                >
                    <div ref={bg} className="absolute inset-0">
                        <img src={kerala} alt="" className="about-hero-image h-full w-full object-cover" />
                    </div>

                    <div className="about-hero-content relative h-full">
                        <Link
                            to="/#book"
                            className="sweep intro rounded-full bg-cream px-7 py-3 text-forest"
                            style={{ "--delay": "400ms" }}
                        >
                            Check availability
                        </Link>
                        <h1 className="sr-only">About Vanavass Resort, Kerala</h1>
                    </div>
                </section>
                <Gratitude />
                <section className="about-story bg-forest">
                    <div className="about-container grid items-center md:grid-cols-2">
                        <Reveal variant="wipe" className="about-story-image overflow-hidden rounded-2xl">
                            <img
                                src={nature}
                                alt="Escape to nature’s serenity at Vanavass"
                                className="wipe-img h-full w-full object-cover"
                            />
                        </Reveal>
                        <Reveal
                            delay={150}
                            className="about-story-card relative rounded-2xl bg-paper p-8 text-center md:p-12"
                        >
                            <h2 className="about-title">Vanavass</h2>
                            <p className="mt-5 leading-relaxed text-muted">{story}</p>
                        </Reveal>
                    </div>
                </section>
                <section aria-label="Travel partners" className="about-partners bg-sand">
                    <div className="about-container grid grid-cols-2 gap-4 text-center font-semibold sm:grid-cols-3">
                        {["makemytrip.com", "Tripadvisor.in", "Tripadvisor.in"].map((name, i) => (
                            <Reveal key={i} delay={i * 100}>
                                {name}
                            </Reveal>
                        ))}
                    </div>
                </section>
                <section className="about-container about-why grid items-center md:grid-cols-2">
                    <Reveal variant="wipe" className="about-why-image overflow-hidden rounded-2xl">
                        <img
                            src={pool}
                            alt="Resort pool and accommodation at sunset"
                            className="wipe-img h-full w-full object-cover"
                        />
                    </Reveal>
                    <Reveal className="text-center">
                        <h2 className="about-title">
                            Why Should Choose
                            <br />
                            Vanavass?
                        </h2>
                        <p className="mx-auto mt-5 max-w-lg leading-relaxed text-muted">{story}</p>
                        <div className="mt-8 grid grid-cols-2 gap-4">
                            {[
                                ["100 +", "Google Reviews"],
                                ["1000 +", "Customer Satisfaction"],
                            ].map(([value, label], i) => (
                                <Reveal
                                    key={label}
                                    delay={150 + i * 100}
                                    className="rounded-xl border border-forest/30 bg-paper p-4 shadow-sm"
                                >
                                    <strong className="block text-3xl font-semibold text-forest">{value}</strong>
                                    <span className="text-sm">{label}</span>
                                </Reveal>
                            ))}
                        </div>
                        <Link to="/#book" className={`${bookClass} mt-8`}>
                            Book Now
                        </Link>
                    </Reveal>
                </section>
                <section id="rooms" className="about-container about-rooms">
                    <Reveal className="flex items-end justify-between gap-4">
                        <div>
                            <p className="text-xs tracking-[.25em]">STAY</p>
                            <h2 className="about-title">Rooms</h2>
                        </div>
                        <Link to="/#rooms" className={bookClass}>
                            All rooms
                        </Link>
                    </Reveal>
                    <div className="about-room-grid grid md:grid-cols-3">
                        {rooms.map((room, i) => (
                            <article key={room._id}>
                                <Reveal
                                    variant="wipe"
                                    delay={i * 120}
                                    className="about-room-image overflow-hidden rounded-xl bg-forest/10"
                                >
                                    {roomImage(room) && (
                                        <img
                                            src={roomImage(room)}
                                            alt={room.title}
                                            loading="lazy"
                                            className="wipe-img h-full w-full object-cover"
                                        />
                                    )}
                                </Reveal>
                                <Reveal delay={i * 100} className="mt-4">
                                    <h3 className="font-serif text-2xl">{room.title}</h3>
                                    <p className="mt-2 text-sm text-muted">{roomMeta(room)}</p>
                                    {roomText(room) && (
                                        <p className="mt-4 border-t border-forest/15 pt-4 text-sm leading-relaxed">
                                            {roomText(room)}
                                        </p>
                                    )}
                                </Reveal>
                            </article>
                        ))}
                        {!roomsLoading && !rooms.length && (
                            <p className="text-sm text-muted md:col-span-3">Rooms will be listed here soon.</p>
                        )}
                    </div>
                </section>
                <section id="contact" className="about-contact relative isolate overflow-hidden">
                    <img src={waterfall} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover" />
                    <div className="absolute inset-0 -z-10 bg-cream/80" />
                    <Reveal className="about-container text-center">
                        <p className="text-sm">Contact Us</p>
                        <h2 className="about-title">Reach out to Vanavass</h2>
                        <form onSubmit={submit} className="about-form mx-auto grid text-left sm:grid-cols-2">
                            <input
                                name="first"
                                placeholder="First Name"
                                aria-label="First Name"
                                required
                                autoComplete="given-name"
                            />
                            <input
                                name="last"
                                placeholder="Last Name"
                                aria-label="Last Name"
                                required
                                autoComplete="family-name"
                            />
                            <input
                                name="phone"
                                type="tel"
                                placeholder="Contact Number"
                                aria-label="Contact Number"
                                required
                                autoComplete="tel"
                            />
                            <input
                                name="email"
                                type="email"
                                placeholder="Email Address"
                                aria-label="Email Address"
                                required
                                autoComplete="email"
                            />
                            <textarea
                                name="message"
                                placeholder="Message"
                                aria-label="Message"
                                required
                                rows={5}
                                className="sm:col-span-2"
                            />
                            <button className="about-submit sweep" type="submit">
                                Submit
                            </button>
                            <p className="sr-only">Opens your email app to send the enquiry.</p>
                        </form>
                    </Reveal>
                </section>
            </main>
            <Footer id="footer" />
        </>
    );
}