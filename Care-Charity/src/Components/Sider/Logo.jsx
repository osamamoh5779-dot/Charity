import { useId } from "react";

export default function Logo({ size = 40, className = "" }) {
  const uid = useId().replace(/:/g, "");
  const bg = `logo-bg-${uid}`;
  const heart = `logo-heart-${uid}`;
  const shine = `logo-shine-${uid}`;

  return (
    <span
      className={`group relative inline-grid shrink-0 place-items-center ${className}`}
      style={{ width: size, height: size }}
    >
     
      <span
        aria-hidden="true"
        className="absolute inset-0 animate-pulse rounded-[30%] bg-primary/50 blur-md motion-reduce:animate-none"
      />

      <svg
        viewBox="0 0 48 48"
        width={size}
        height={size}
        role="img"
        aria-label="Care Charity"
        className="relative transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110"
      >
        <defs>
          <linearGradient
            id={bg}
            x1="0"
            y1="0"
            x2="48"
            y2="48"
            gradientUnits="userSpaceOnUse"
          >
            <stop
              offset="0"
              style={{ stopColor: "var(--color-primary-light, #2dd4bf)" }}
            />
            <stop
              offset="0.6"
              style={{ stopColor: "var(--color-primary, #0d9488)" }}
            />
            <stop
              offset="1"
              style={{ stopColor: "var(--color-primary, #0d9488)" }}
            />
          </linearGradient>
          <linearGradient
            id={heart}
            x1="24"
            y1="11"
            x2="24"
            y2="38"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="1" stopColor="#e6fffb" />
          </linearGradient>
          <radialGradient id={shine} cx="0.25" cy="0.15" r="0.8">
            <stop offset="0" stopColor="#ffffff" stopOpacity="0.55" />
            <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
          </radialGradient>
        </defs>

       
        <rect width="48" height="48" rx="14" fill={`url(#${bg})`} />
        <rect width="48" height="48" rx="14" fill={`url(#${shine})`} />

       
        <path
          d="M24 34 C24 34 11.5 26.5 11.5 18.6 C11.5 14.6 14.6 12 18.2 12 C20.7 12 22.8 13.3 24 15.5 C25.2 13.3 27.3 12 29.8 12 C33.4 12 36.5 14.6 36.5 18.6 C36.5 26.5 24 34 24 34 Z"
          fill={`url(#${heart})`}
        />

        
        <path
          d="M9 30.5 C13 38.5 20 41 24 41 C28 41 35 38.5 39 30.5"
          fill="none"
          stroke="#ffffff"
          strokeWidth="2.6"
          strokeLinecap="round"
          opacity="0.95"
        />

        
        <circle cx="19.2" cy="17.2" r="1.7" fill="#ffffff" opacity="0.85" />
        <path
          d="M37.5 8.5 L38.4 11 L41 11.9 L38.4 12.8 L37.5 15.3 L36.6 12.8 L34 11.9 L36.6 11 Z"
          fill="#ffffff"
          opacity="0.9"
        />
      </svg>
    </span>
  );
}
