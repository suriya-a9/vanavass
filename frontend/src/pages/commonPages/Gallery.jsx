import { useEffect, useState } from "react";
import {
    ChevronLeft,
    ChevronRight,
    X,
    ZoomIn,
    ZoomOut,
    RotateCcw,
    RotateCw,
    RotateCcw as ResetIcon,
} from "lucide-react";
import Header from "../../layout/Header";
import Footer from "../../layout/Footer";

const GALLERY_IMAGES = [
    { src: "/assets/gallery/Vanavass%20Campfire%20Enhanced.jpg.webp", alt: "Vanavass Campfire" },
    { src: "/assets/gallery/Vanavass%20Dining%20Enhanced.jpg.webp", alt: "Vanavass Dining" },
    { src: "/assets/gallery/Photos%2019.jpg.webp", alt: "Mountain view" },
    { src: "/assets/gallery/Photo%203.jpg.webp", alt: "Waterfalls" },
    { src: "/assets/gallery/Tea%20Plantation%20photo%208.jpg.webp", alt: "Tea Plantation" },
    { src: "/assets/gallery/Photos%2020.jpg.webp", alt: "Scenic Mountain Road" },
    { src: "/assets/gallery/Vanavass%20Resort%20-%20Natural%20Evening.jpg.webp", alt: "Vanavass Resort" },
    { src: "/assets/gallery/Photos%2010.jpg.webp", alt: "Comfortable Stay" },
    { src: "/assets/gallery/Photos%2012.jpg.webp", alt: "Premium Room" },
    { src: "/assets/gallery/Photos%2013.jpg.webp", alt: "Resort Dining" },
    { src: "/assets/gallery/Photos%2016.jpg.webp", alt: "Elegant Room" },
    { src: "/assets/gallery/Photos%2017.jpg.webp", alt: "A Relaxing Stay" },
    { src: "/assets/gallery/Resort%2009.jpg.webp", alt: "Resort Room" },
    { src: "/assets/gallery/Resort%20photo%208.jpg.webp", alt: "Guest Room" },
];

export default function Gallery() {
    const [activeIndex, setActiveIndex] = useState(null);
    const [zoom, setZoom] = useState(1);
    const [rotation, setRotation] = useState(0);
    const activeImage = activeIndex === null ? null : GALLERY_IMAGES[activeIndex];

    const close = () => {
        setActiveIndex(null);
        setZoom(1);
        setRotation(0);
    };
    const move = (direction) => {
        setActiveIndex((current) => (current + direction + GALLERY_IMAGES.length) % GALLERY_IMAGES.length);
        setZoom(1);
        setRotation(0);
    };
    const reset = () => {
        setZoom(1);
        setRotation(0);
    };

    useEffect(() => {
        if (activeIndex === null) return undefined;
        const onKeyDown = (event) => {
            if (event.key === "Escape") close();
            if (event.key === "ArrowRight") move(1);
            if (event.key === "ArrowLeft") move(-1);
            if (event.key === "+" || event.key === "=") setZoom((v) => Math.min(4, +(v + 0.25).toFixed(2)));
            if (event.key === "-") setZoom((v) => Math.max(0.5, +(v - 0.25).toFixed(2)));
        };
        document.addEventListener("keydown", onKeyDown);
        document.body.style.overflow = "hidden";
        return () => {
            document.removeEventListener("keydown", onKeyDown);
            document.body.style.overflow = "";
        };
    }, [activeIndex]);

    return (
        <>
            <Header />
            <main className="min-h-screen bg-paper px-5 pb-20 pt-[120px] sm:px-8">
                <div className="mx-auto max-w-[1294px]">
                    <div className="mb-12 text-center">
                        <p className="font-display text-xs uppercase tracking-[0.24em] text-gold">
                            Moments at Vanavass
                        </p>
                        <h1 className="mt-3 font-serif text-5xl font-light text-forest-deep sm:text-6xl">Gallery</h1>
                        <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-muted">
                            A glimpse of the warm moments, thoughtful dining and beautiful landscapes that make every
                            stay memorable.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        {GALLERY_IMAGES.map((image, index) => (
                            <button
                                key={image.src}
                                type="button"
                                onClick={() => {
                                    setActiveIndex(index);
                                    reset();
                                }}
                                className="group relative aspect-[4/3] overflow-hidden rounded-2xl bg-forest/5 text-left shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-forest"
                                aria-label={`Open ${image.alt}`}
                            >
                                <img
                                    src={image.src}
                                    alt={image.alt}
                                    loading="lazy"
                                    className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                                />
                                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/65 to-transparent px-5 pb-5 pt-14 font-serif text-2xl text-white">
                                    {image.alt}
                                </span>
                            </button>
                        ))}
                    </div>
                </div>
            </main>
            <Footer />

            {activeImage && (
                <div
                    className="fixed inset-0 z-[100] flex flex-col bg-black/95 text-white"
                    role="dialog"
                    aria-modal="true"
                    aria-label="Image viewer"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) close();
                    }}
                >
                    <div className="flex items-center justify-between gap-4 px-4 py-3 sm:px-6">
                        <div className="text-sm text-white/80">
                            {activeImage.alt}{" "}
                            <span className="ml-2 text-white/50">
                                {activeIndex + 1} / {GALLERY_IMAGES.length}
                            </span>
                        </div>
                        <div className="flex items-center gap-1 sm:gap-2">
                            <button
                                type="button"
                                onClick={() => setZoom((v) => Math.min(4, +(v + 0.25).toFixed(2)))}
                                className="viewer-control"
                                aria-label="Zoom in"
                            >
                                <ZoomIn />
                            </button>
                            <button
                                type="button"
                                onClick={() => setZoom((v) => Math.max(0.5, +(v - 0.25).toFixed(2)))}
                                className="viewer-control"
                                aria-label="Zoom out"
                            >
                                <ZoomOut />
                            </button>
                            <button
                                type="button"
                                onClick={() => setRotation((v) => v - 90)}
                                className="viewer-control"
                                aria-label="Rotate left"
                            >
                                <RotateCcw />
                            </button>
                            <button
                                type="button"
                                onClick={() => setRotation((v) => v + 90)}
                                className="viewer-control"
                                aria-label="Rotate right"
                            >
                                <RotateCw />
                            </button>
                            <button type="button" onClick={reset} className="viewer-control" aria-label="Reset image">
                                <ResetIcon />
                            </button>
                            <button
                                type="button"
                                onClick={close}
                                className="viewer-control ml-1"
                                aria-label="Close viewer"
                            >
                                <X />
                            </button>
                        </div>
                    </div>
                    <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden px-14 pb-5">
                        <button
                            type="button"
                            onClick={() => move(-1)}
                            className="viewer-nav left-2 sm:left-5"
                            aria-label="Previous image"
                        >
                            <ChevronLeft />
                        </button>
                        <img
                            src={activeImage.src}
                            alt={activeImage.alt}
                            draggable="false"
                            className="max-h-full max-w-full select-none object-contain transition-transform duration-200"
                            style={{ transform: `scale(${zoom}) rotate(${rotation}deg)` }}
                        />
                        <button
                            type="button"
                            onClick={() => move(1)}
                            className="viewer-nav right-2 sm:right-5"
                            aria-label="Next image"
                        >
                            <ChevronRight />
                        </button>
                    </div>
                    <div className="pb-4 text-center text-xs text-white/50">
                        Zoom: {Math.round(zoom * 100)}% · Use ← → to browse · Esc to close
                    </div>
                </div>
            )}
            <style>{`
                .viewer-control { display:grid; place-items:center; width:40px; height:40px; border-radius:9999px; color:white; background:rgba(255,255,255,.1); transition:background .2s; }
                .viewer-control:hover { background:rgba(255,255,255,.22); }
                .viewer-control svg { width:19px; height:19px; }
                .viewer-nav { position:absolute; top:50%; z-index:2; display:grid; place-items:center; width:42px; height:42px; border-radius:9999px; color:white; background:rgba(255,255,255,.12); transform:translateY(-50%); }
                .viewer-nav:hover { background:rgba(255,255,255,.25); }
                .viewer-nav svg { width:25px; height:25px; }
            `}</style>
        </>
    );
}