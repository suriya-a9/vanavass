import { Fragment, useEffect, useRef, useState } from "react";

export const prefersReducedMotion = () =>
    typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

export const scrollToId = (id) => {
    if (id === "home") {
        window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" });
        return;
    }
    const el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
};

export function useInView({ threshold = 0.15, rootMargin = "0px 0px -8% 0px" } = {}) {
    const ref = useRef(null);
    const [inView, setInView] = useState(false);

    useEffect(() => {
        const node = ref.current;
        if (!node) return;
        if (typeof IntersectionObserver === "undefined" || prefersReducedMotion()) {
            setInView(true);
            return;
        }
        const io = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setInView(true);
                    io.disconnect();
                }
            },
            { threshold, rootMargin }
        );
        io.observe(node);
        return () => io.disconnect();
    }, [threshold, rootMargin]);

    return [ref, inView];
}

export function Reveal({ as: Tag = "div", variant = "up", delay = 0, className = "", style, children, ...rest }) {
    const [ref, inView] = useInView(variant === "wipe" ? { threshold: 0 } : undefined);
    const base = variant === "wipe" ? "wipe" : variant === "none" ? "" : `reveal reveal-${variant}`;
    return (
        <Tag
            ref={ref}
            style={{ "--delay": `${delay}ms`, ...style }}
            className={`${base} ${inView ? "is-visible" : ""} ${className}`.trim()}
            {...rest}
        >
            {children}
        </Tag>
    );
}

export function SplitWords({ text, italic = false, step = 55, start = 0 }) {
    return text.split(" ").map((word, i) => (
        <Fragment key={`${word}-${i}`}>
            <span className={`word ${italic ? "italic" : ""}`} style={{ transitionDelay: `${start + i * step}ms` }}>
                {word}
            </span>{" "}
        </Fragment>
    ));
}

export function useParallax(speed = 0.12) {
    const ref = useRef(null);

    useEffect(() => {
        const node = ref.current;
        const host = node?.parentElement;
        if (!node || !host || prefersReducedMotion()) return;

        let raf = 0;
        const update = () => {
            raf = 0;
            const r = host.getBoundingClientRect();
            const vh = window.innerHeight;
            if (r.bottom < -120 || r.top > vh + 120) return;
            const delta = r.top + r.height / 2 - vh / 2;
            node.style.transform = `translate3d(0, ${(-delta * speed).toFixed(1)}px, 0)`;
        };
        const onScroll = () => {
            if (!raf) raf = requestAnimationFrame(update);
        };

        update();
        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("resize", onScroll);
        return () => {
            window.removeEventListener("scroll", onScroll);
            window.removeEventListener("resize", onScroll);
            if (raf) cancelAnimationFrame(raf);
        };
    }, [speed]);

    return ref;
}

export function useScrolled(offset = 24) {
    const [scrolled, setScrolled] = useState(false);
    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > offset);
        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, [offset]);
    return scrolled;
}

export function useActiveSection(ids) {
    const [active, setActive] = useState(ids[0]);

    useEffect(() => {
        if (typeof IntersectionObserver === "undefined") return;
        const nodes = ids.map((id) => document.getElementById(id)).filter(Boolean);
        if (!nodes.length) return;
        const io = new IntersectionObserver(
            (entries) => {
                entries.forEach((e) => {
                    if (e.isIntersecting) setActive(e.target.id);
                });
            },
            { rootMargin: "-40% 0px -55% 0px" }
        );
        nodes.forEach((n) => io.observe(n));
        return () => io.disconnect();
    }, [ids]);

    return active;
}