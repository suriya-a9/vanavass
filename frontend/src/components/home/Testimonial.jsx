import { Reveal, SplitWords } from "../../utils/animations";
import { Star } from "./Icons";

const Testimonial = () => (
    <section className="bg-sand px-6 py-24 md:py-32">
        <Reveal variant="none" className="mx-auto max-w-[1000px] text-center">
            <div className="flex justify-center gap-2 text-forest-deep" aria-label="5 out of 5 stars" role="img">
                {[0, 1, 2, 3, 4].map((s) => (
                    <span key={s} className="pop" style={{ "--i": s }}>
                        <Star className="size-4" gradient={false} />
                    </span>
                ))}
            </div>
            <blockquote className="mt-9 font-serif text-[clamp(1.8rem,3.7vw,3.1rem)] font-light italic leading-[1.2] text-forest-deep">
                <SplitWords
                    text={
                        "\u201CWe came for two nights and stayed five. The swim at seven, the bread at eight \u2014 we still talk about it every week.\u201D"
                    }
                    italic
                    step={45}
                    start={300}
                />
            </blockquote>
            <Reveal as="p" delay={1500} className="mt-9 text-[14px] text-muted">
                Imogen H. &mdash; stayed in the Dune Suite, June 2026
            </Reveal>
        </Reveal>
    </section>
);

export default Testimonial;