import bgImg from "../../assets/images/about.webp";
import BookingBar from "./BookingBar";
import { useParallax } from "../../utils/animations";

const BookingBand = () => {
    const parallaxRef = useParallax(0.12);
    return (
        <section className="relative z-30 isolate py-14 md:py-16">
            <div className="absolute inset-0 -z-10 overflow-hidden">
                <div ref={parallaxRef} className="absolute -inset-y-[20%] inset-x-0 will-change-transform">
                    <img src={bgImg} alt="" className="h-full w-full object-cover" />
                </div>
                <div className="absolute inset-0 bg-cream/55" />
            </div>
            <div className="relative z-[80]">
                <BookingBar />
            </div>
            <div className="h-24 md:h-12" aria-hidden="true" />
        </section>
    );
};

export default BookingBand;