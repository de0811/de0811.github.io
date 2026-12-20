interface SkillIconProps {
  name: string;
  size?: number;
}

export function SkillIcon({ name, size = 16 }: SkillIconProps) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.5,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };

  switch (name) {
    case "cplusplus":
      return (
        <svg {...common}>
          <path d="M10.5 7.5a5 5 0 1 0 0 9" />
          <path d="M14.5 10v4M12.5 12h4M19.5 10v4M17.5 12h4" />
        </svg>
      );
    case "cpu":
      return (
        <svg {...common}>
          <rect x="5" y="5" width="14" height="14" rx="2" />
          <rect x="9" y="9" width="6" height="6" />
          <path d="M9 2v3M15 2v3M9 19v3M15 19v3M19 9h3M19 15h3M2 9h3M2 15h3" />
        </svg>
      );
    case "wrench":
      return (
        <svg {...common}>
          <path d="M14.7 6.3a4 4 0 0 0-5.4 5.4l-5.6 5.6a1.8 1.8 0 0 0 2.6 2.6l5.6-5.6a4 4 0 0 0 5.4-5.4l-2.3 2.3-2.6-2.6 2.3-2.3Z" />
        </svg>
      );
    case "shield":
      return (
        <svg {...common}>
          <path d="M12 21s7.5-3.8 7.5-9.5V5.5L12 3 4.5 5.5v6C4.5 17.2 12 21 12 21Z" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      );
    case "python":
      return (
        <svg {...common}>
          <path d="M12 3.5c-3 0-3.5 1.3-3.5 2.8V8.5h5v1H7c-1.8 0-3 1.2-3 3.5s1.1 3.5 2.8 3.5h1.7v-2.2c0-1.6 1.2-2.8 2.8-2.8h3.2c1.4 0 2.5-1.1 2.5-2.5V6.3c0-1.6-1.2-2.8-5-2.8Z" />
          <path d="M12 20.5c3 0 3.5-1.3 3.5-2.8v-2.2h-5v-1h6.5c1.8 0 3-1.2 3-3.5s-1.1-3.5-2.8-3.5h-1.7" />
          <circle cx="10.2" cy="6.2" r="0.6" />
          <circle cx="13.8" cy="17.8" r="0.6" />
        </svg>
      );
    case "search":
      return (
        <svg {...common}>
          <circle cx="10.5" cy="10.5" r="6.5" />
          <path d="m15.5 15.5 5 5" />
          <path d="M10.5 7.5v6M7.5 10.5h6" />
        </svg>
      );
    case "microscope":
      return (
        <svg {...common}>
          <path d="M6 19h12" />
          <path d="M12 19v-3" />
          <path d="M10 4h4l-1.5 7h-4L10 4Z" />
          <path d="M13 8a5.5 5.5 0 0 1 2.5 10" />
          <path d="M7.5 14h5" />
        </svg>
      );
    case "terminal":
      return (
        <svg {...common}>
          <rect x="3" y="4" width="18" height="16" rx="2" />
          <path d="m7.5 9.5 3 2.5-3 2.5" />
          <path d="M12.5 14.5h4" />
        </svg>
      );
    case "lock":
      return (
        <svg {...common}>
          <rect x="4" y="11" width="16" height="10" rx="2" />
          <path d="M8 11V7.5a4 4 0 0 1 8 0V11" />
          <path d="M12 15v2" />
        </svg>
      );
    case "blueprint":
      return (
        <svg {...common}>
          <rect x="4" y="3.5" width="16" height="17" rx="2" />
          <path d="M8 8h8M8 12h4M8 16h8M15 11.5v4.5" />
        </svg>
      );
    case "layout":
      return (
        <svg {...common}>
          <rect x="3" y="4" width="18" height="16" rx="2" />
          <path d="M3 9h18M9 9v11" />
        </svg>
      );
    case "compass":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
          <polygon points="15.8 8.2 13.7 13.7 8.2 15.8 10.3 10.3 15.8 8.2" />
        </svg>
      );
    case "nextjs":
      return (
        <svg {...common}>
          <path d="m8 7-4.5 5L8 17" />
          <path d="m16 7 4.5 5L16 17" />
          <path d="m13.5 5.5-3 13" />
        </svg>
      );
    case "go":
      return (
        <svg {...common}>
          <path d="M3 9h4M2 12h5M3.5 15h3.5" />
          <path d="M14.5 7.5a4.5 4.5 0 1 0 3.2 7.6V12h-3.2" />
          <circle cx="19" cy="12" r="2.2" />
        </svg>
      );
    case "java":
      return (
        <svg {...common}>
          <path d="M17 8.5h1.5a3.5 3.5 0 0 1 0 7H17" />
          <path d="M4 8.5h13v8a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4v-8Z" />
          <path d="M7.5 3.5v2M10.5 3v2.5M13.5 3.5v2" />
        </svg>
      );
    case "springboot":
      return (
        <svg {...common}>
          <path d="M12 3.5v6" />
          <path d="M7.2 6.2a7.5 7.5 0 1 0 9.6 0" />
          <circle cx="12" cy="13.5" r="2" />
        </svg>
      );
    case "layers":
      return (
        <svg {...common}>
          <polygon points="12 3.5 21 8 12 12.5 3 8 12 3.5" />
          <path d="m3 12 9 4.5 9-4.5" />
          <path d="m3 16 9 4.5 9-4.5" />
        </svg>
      );
    case "activity":
      return (
        <svg {...common}>
          <path d="M2.5 12h4l2.5-6.5 4 13 2.5-6.5h6" />
        </svg>
      );
    case "database":
      return (
        <svg {...common}>
          <ellipse cx="12" cy="5.5" rx="8" ry="2.8" />
          <path d="M4 5.5v13c0 1.55 3.58 2.8 8 2.8s8-1.25 8-2.8v-13" />
          <path d="M4 12c0 1.55 3.58 2.8 8 2.8s8-1.25 8-2.8" />
        </svg>
      );
    case "server":
      return (
        <svg {...common}>
          <rect x="3.5" y="4" width="17" height="6.5" rx="1.5" />
          <rect x="3.5" y="13.5" width="17" height="6.5" rx="1.5" />
          <path d="M7 7.25h.01M7 16.75h.01M10.5 7.25h6M10.5 16.75h6" />
        </svg>
      );
    case "hibernate":
      return (
        <svg {...common}>
          <rect x="3.5" y="4.5" width="7" height="6" rx="1.2" />
          <rect x="13.5" y="13.5" width="7" height="6" rx="1.2" />
          <path d="M10.5 7.5h4.5a2 2 0 0 1 2 2v4" />
          <path d="M13.5 16.5H9a2 2 0 0 1-2-2v-4" />
        </svg>
      );
    case "spring":
      return (
        <svg {...common}>
          <path d="M4 8h11a3 3 0 0 1 0 6H9a3 3 0 0 0 0 6h11" />
          <path d="m17 5 3 3-3 3" />
          <path d="m17 17 3 3-3 3" />
        </svg>
      );
    case "docker":
      return (
        <svg {...common}>
          <path d="M20.5 16V8a1.8 1.8 0 0 0-.9-1.56l-6.7-3.88a1.8 1.8 0 0 0-1.8 0L4.4 6.44A1.8 1.8 0 0 0 3.5 8v8a1.8 1.8 0 0 0 .9 1.56l6.7 3.88a1.8 1.8 0 0 0 1.8 0l6.7-3.88a1.8 1.8 0 0 0 .9-1.56Z" />
          <path d="m3.8 7.1 8.2 4.9 8.2-4.9" />
          <path d="M12 21.6V12" />
        </svg>
      );
    case "test":
      return (
        <svg {...common}>
          <path d="m9 11.5 2.5 2.5 7-7" />
          <path d="M20 12.5v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-12a2 2 0 0 1 2-2h9" />
        </svg>
      );
    case "sparkles":
      // 가드레일·제어 게이트 선형 회로 방패 심볼
      return (
        <svg {...common}>
          <path d="M12 3 5 5.8v5.5c0 4.6 3 7.9 7 9.7 4-1.8 7-5.1 7-9.7V5.8L12 3Z" />
          <path d="M8.5 11.5h7" />
          <path d="M12 8v7" />
          <circle cx="12" cy="11.5" r="1.8" />
        </svg>
      );
    case "gauge":
      return (
        <svg {...common}>
          <path d="M4.5 16.5a8.5 8.5 0 1 1 15 0" />
          <path d="m12 13 4.2-4.2" />
          <circle cx="12" cy="13.5" r="1.4" />
          <path d="M7 18.5h10" />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="7" />
          <circle cx="12" cy="12" r="2.2" />
        </svg>
      );
  }
}
