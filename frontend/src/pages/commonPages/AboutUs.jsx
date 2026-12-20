import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Header from "../../layout/Header";
import Footer from "../../layout/Footer";
import Gratitude from "../../components/home/Gratitude";
import { useResortInventory, roomImage, roomMeta, roomText } from "../../services/resortApi";
import toast from "react-hot-toast";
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
    const [submitting, setSubmitting] = useState(false);
    useEffect(() => {
        const old = document.title;
        document.title = "About Us | Vanavass Resort";
        return () => {
            document.title = old;
        };
    }, []);
    async function submit(e) {
        e.preventDefault();
        if (submitting) return;
        const form = e.currentTarget;
        const data = new FormData(form);
        const payload = {
            firstName: String(data.get("first") || "").trim(),
            lastName: String(data.get("last") || "").trim(),
            phone: String(data.get("phone") || "").trim(),
            email: String(data.get("email") || "").trim(),
            message: String(data.get("message") || "").trim(),
        };
        setSubmitting(true);
        try {
            const origin = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "");
            const response = await fetch(`${origin}/api/contact`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });
            const result = await response.json().catch(() => ({}));
            if (!response.ok || result.success === false) throw new Error(result.message || "Unable to send your enquiry");
            toast.success("Thank you! Your message has been sent.");
            form.reset();
        } catch (error) {
            toast.error(error.message || "Unable to send your enquiry. Please try again.");
        } finally {
            setSubmitting(false);
        }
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
                            <Link
                                key={room._id}
                                to={`/rooms/${room.slug || room._id}`}
                                aria-label={`View ${room.title} details`}
                                className="about-room-card group block rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-forest"
                            >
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
                                            className="wipe-img h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                        />
                                    )}
                                </Reveal>
                                <Reveal delay={i * 100} className="mt-4">
                                    <h3 className="font-serif text-2xl transition-colors group-hover:text-[#a97835]">{room.title}</h3>
                                    <p className="mt-2 text-sm text-muted">{roomMeta(room)}</p>
                                    {roomText(room) && (
                                        <p className="mt-4 border-t border-forest/15 pt-4 text-sm leading-relaxed">
                                            {roomText(room)}
                                        </p>
                                    )}
                                    <span className="mt-4 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[.14em] text-forest">View room details <span aria-hidden="true">→</span></span>
                                </Reveal>
                            </Link>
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
                            <button className="about-submit sweep disabled:cursor-not-allowed disabled:opacity-60" type="submit" disabled={submitting}>
                                {submitting ? "Sending…" : "Submit"}
                            </button>
                        </form>
                    </Reveal>
                </section>
            </main>
            <Footer id="footer" />
        </>
    );
}