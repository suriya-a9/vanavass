const PATHS = {
    hotel: (
        <>
            <rect x="5" y="3" width="14" height="18" rx="1.5" />
            <path d="M9 7h2M13 7h2M9 11h2M13 11h2M9 15h2M13 15h2M10.5 21v-3h3v3" />
        </>
    ),
    cabin: (
        <>
            <path d="M3 11l9-7 9 7" />
            <path d="M5.5 10v10h13V10" />
            <path d="M10 20v-5h4v5" />
        </>
    ),
    dorm: (
        <>
            <path d="M3 20V10l9-6 9 6v10" />
            <path d="M8 20v-7h8v7M12 13v7" />
        </>
    ),
    briefcase: (
        <>
            <rect x="3" y="7" width="18" height="13" rx="2" />
            <path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7M3 13h18" />
        </>
    ),
    key: (
        <>
            <circle cx="8" cy="12" r="3.5" />
            <path d="M11.5 12H21M17 12v3M20 12v2" />
        </>
    ),
    phone: (
        <>
            <rect x="7" y="2.5" width="10" height="19" rx="2" />
            <path d="M10 12l1.6 1.6 2.9-3.1" />
        </>
    ),
    dumbbell: <path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11" />,
    wifi: (
        <>
            <path d="M2.5 9a14 14 0 0 1 19 0M5.5 12.5a9.5 9.5 0 0 1 13 0M8.6 16a5 5 0 0 1 6.8 0" />
            <circle cx="12" cy="19.3" r=".9" fill="currentColor" />
        </>
    ),
    parking: (
        <>
            <circle cx="12" cy="12" r="9" />
            <path d="M10 17V7h3a3 3 0 0 1 0 6h-3" />
        </>
    ),
    laundry: (
        <>
            <rect x="4" y="3" width="16" height="18" rx="2" />
            <circle cx="12" cy="13" r="4" />
            <path d="M7.5 6.5h.01M10.5 6.5h.01" />
        </>
    ),
    users: (
        <>
            <circle cx="9" cy="8" r="3" />
            <path d="M3 20a6 6 0 0 1 12 0" />
            <circle cx="17" cy="9" r="2.4" />
            <path d="M16.5 14.3A5 5 0 0 1 21 19.5" />
        </>
    ),
    car: (
        <>
            <path d="M5 17v-5l1.8-4.5h10.4L19 12v5" />
            <path d="M3.5 12h17" />
            <circle cx="8" cy="17" r="1.4" />
            <circle cx="16" cy="17" r="1.4" />
        </>
    ),
    valet: (
        <>
            <circle cx="12" cy="7" r="3" />
            <path d="M6 21v-3a6 6 0 0 1 12 0v3" />
        </>
    ),
    pool: (
        <>
            <path d="M2 15c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2" />
            <path d="M2 20c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2" />
            <circle cx="16" cy="6" r="2.5" />
        </>
    ),
    palm: (
        <>
            <path d="M12 21V11" />
            <path d="M12 11c-1-3-4-4-7-3 2 .5 4 2 5 3.5M12 11c1-3 4-4 7-3-2 .5-4 2-5 3.5M12 11c0-3 1-5 3-6.5M12 11c0-3-1-5-3-6.5" />
            <path d="M7 21h10" />
        </>
    ),
    restaurant: (
        <>
            <path d="M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10" />
            <path d="M17 21V3c-2.2 1.5-3 4-3 7 0 1.5 1 2.5 3 3" />
        </>
    ),
    cloche: (
        <>
            <path d="M3 17h18" />
            <path d="M5 17a7 7 0 0 1 14 0" />
            <circle cx="12" cy="8.5" r="1" />
            <path d="M4 20.5h16" />
        </>
    ),
    spa: (
        <>
            <path d="M12 20c-4 0-7-3-7-8 3 0 5.5 1.2 7 3.5 1.5-2.3 4-3.5 7-3.5 0 5-3 8-7 8z" />
            <path d="M12 15.5C10.5 12.5 10.5 8 12 4c1.5 4 1.5 8.5 0 11.5z" />
        </>
    ),
    chevron: <path d="M6 9l6 6 6-6" />,
};

export const Icon = ({ name, className = "size-5" }) => (
    <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
        aria-hidden="true"
    >
        {PATHS[name]}
    </svg>
);

export const Star = ({ className = "size-7", gradient = true }) => (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
        {gradient && (
            <defs>
                <linearGradient id="starGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stopColor="#ffb347" />
                    <stop offset="1" stopColor="#ff8a1f" />
                </linearGradient>
            </defs>
        )}
        <path
            fill={gradient ? "url(#starGrad)" : "currentColor"}
            d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z"
        />
    </svg>
);

export const Leaf = () => (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M20 3C9 3 4 9 4 15c0 2 .8 3.6 2 4.8C7 13 11 9.5 17 8 12 11 9.5 14.5 9 20c1.2.6 2.5 1 4 1 5 0 7-6 7-18z" />
    </svg>
);