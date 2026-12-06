import { Reveal } from "../../utils/animations";

const Gratitude = () => (
    <section className="px-6 py-20 md:py-28">
        <Reveal variant="none" className="mx-auto max-w-[1100px] text-center">
            <div className="flex items-center justify-center gap-6 md:gap-10">
                <span className="draw-line draw-line-right hidden h-px w-[120px] bg-forest-deep md:block" />
                <h2 className="font-display text-[clamp(2rem,4.4vw,3.4rem)] font-normal uppercase leading-[1.15] tracking-wide text-forest">
                    Thank you for being
                    <br />
                    part of our journey
                </h2>
                <span className="draw-line hidden h-px w-[120px] bg-forest-deep md:block" />
            </div>
            <Reveal as="p" delay={250} className="mx-auto mt-8 max-w-[780px] text-[15px] leading-relaxed text-muted">
                Every stay at Vanavass becomes a beautiful memory. Thank you for choosing us to be a part of your
                journey. Your love and trust inspire us to create more meaningful moments surrounded by the beauty and
                serenity of nature.
            </Reveal>
        </Reveal>
    </section>
);

export default Gratitude;