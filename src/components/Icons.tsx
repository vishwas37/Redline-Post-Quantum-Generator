import type { SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement>;

/** Constructivist 5-point geometric star */
export function FivePointStar({ className = 'w-6 h-6', ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <polygon points="12,1.5 15.1,8.6 22.8,9.2 16.9,14.2 18.7,21.8 12,17.7 5.3,21.8 7.1,14.2 1.2,9.2 8.9,8.6" />
    </svg>
  );
}

/** Stylized crossed wrench & gear emblem */
export function CrossedWrenchGear({ className = 'w-6 h-6', ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <circle cx="12" cy="12" r="5" />
      <path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9L17 7M7 17l-2.1 2.1" />
      <rect x="10.2" y="10.2" width="3.6" height="3.6" fill="currentColor" stroke="none" />
    </svg>
  );
}

/** Padlock with broken chain silhouette */
export function BrokenPadlock({ className = 'w-6 h-6', ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <rect x="4" y="11" width="16" height="10" fill="currentColor" fillOpacity="0.18" />
      <path d="M8 11V7a4 4 0 0 1 7.2-2.4" />
      <path d="M17.5 3.5l2-2M20 7h2.5" />
      <rect x="10.8" y="14.5" width="2.4" height="3.5" fill="currentColor" stroke="none" />
    </svg>
  );
}

/** Radio / signal tower geometric icon */
export function SignalTower({ className = 'w-6 h-6', ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path d="M12 8L6.5 22M12 8l5.5 14M8.5 17h7" />
      <rect x="10.5" y="5.5" width="3" height="3" fill="currentColor" stroke="none" />
      <path d="M6.5 3.5a7.8 7.8 0 0 0 0 8M17.5 3.5a7.8 7.8 0 0 1 0 8" />
    </svg>
  );
}

/** Anarcho-communist bisected diagonal flag emblem */
export function BisectedFlagMark({ className = 'w-8 h-8', ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <rect x="1" y="1" width="30" height="30" fill="#0A0A0A" stroke="#F4F1EA" strokeWidth="2" />
      <polygon points="1,1 31,1 1,31" fill="#E60023" />
      <line x1="1" y1="31" x2="31" y2="1" stroke="#F4F1EA" strokeWidth="1.5" />
      <polygon
        points="11,5.2 12.3,8.5 15.8,8.7 13.1,11 13.9,14.5 11,12.6 8.1,14.5 8.9,11 6.2,8.7 9.7,8.5"
        fill="#F4F1EA"
      />
    </svg>
  );
}

/** Sharp hazard triangle icon for compromised state */
export function HazardWarning({ className = 'w-5 h-5', ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <polygon points="12,2.5 22,20.5 2,20.5" fill="currentColor" fillOpacity="0.16" />
      <line x1="12" y1="9" x2="12" y2="14.5" />
      <rect x="11" y="16.5" width="2" height="2" fill="currentColor" stroke="none" />
    </svg>
  );
}
