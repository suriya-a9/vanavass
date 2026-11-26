import { Reveal } from "../../utils/animations";

const SectionHeading = ({ label, title, display = false, aside, action, className = "" }) => (
    <div className={`flex flex-col gap-6 md:flex-row md:items-end md:justify-between ${className}`}>
        <div>
            {label && (
                <Reveal as="p" delay={0} className="mb-4 text-[12px] font-medium tracking-[0.2em] text-muted">
                    {label}
                </Reveal>
            )}
            <Reveal
                as="h2"
                delay={100}
                className={`${display ? "font-display" : "font-serif"} text-[clamp(2.75rem,5.4vw,4.4rem)] font-light leading-none text-forest-deep`}
            >
                {title}
            </Reveal>
        </div>
        {aside && (
            <Reveal as="p" delay={200} className="max-w-[540px] text-[16px] leading-relaxed text-muted">
                {aside}
            </Reveal>
        )}
        {action && <Reveal delay={200}>{action}</Reveal>}
    </div>
);

export default SectionHeading;