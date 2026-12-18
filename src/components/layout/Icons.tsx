const paths = {
  home: "M3 11 12 4l9 7M5 10v10h5v-6h4v6h5V10",
  swimmers: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0",
  coaches: "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2 20a7 7 0 0 1 14 0M16 4.5a3.5 3.5 0 0 1 0 6.5M18 14a7 7 0 0 1 4 6",
  card: "M3 6h18v12H3zM3 10h18M7 15h4",
  calendar: "M4 6h16v14H4zM4 10h16M8 3v5M16 3v5",
  check: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM8 12l3 3 5-6",
  message: "M4 5h16v11H9l-5 4z",
  settings: "M4 7h10M18 7h2M4 17h2M10 17h10M14 4v6M6 14v6",
  bell: "M6 17V11a6 6 0 0 1 12 0v6l2 1H4zM10 21h4",
  logout: "M10 4H5v16h5M14 8l4 4-4 4M18 12H9",
  clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2",
  chart: "M4 20h16M7 17v-5M12 17V5M17 17v-8",
  menu: "M4 7h16M4 12h16M4 17h16",
  close: "M6 6l12 12M18 6 6 18",
  repeat: "M17 3l3 3-3 3M4 11V9a3 3 0 0 1 3-3h13M7 21l-3-3 3-3M20 13v2a3 3 0 0 1-3 3H4",
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0",
};

export type IconName = keyof typeof paths;

export function Icon({ name, className = "h-5 w-5" }: { name: IconName; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  );
}

export function Logo({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 28"
      fill="none"
      stroke="currentColor"
      strokeWidth="4"
      strokeLinecap="round"
      className={`text-secondary dark:text-accent ${className}`}
      aria-hidden="true"
    >
      <path d="M8 9c8-8 16-6 24 0" />
      <path d="M4 17c7-6 13-4 20 0s13 4 20-2" />
      <path d="M10 24c5-3 10-2 15 0s9 1 13-1" />
    </svg>
  );
}

export function Waves({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 400 80"
      preserveAspectRatio="none"
      className={`pointer-events-none w-full text-secondary dark:text-cyan-500/40 ${className || "h-20"}`}
      aria-hidden="true"
    >
      <path fill="currentColor" opacity=".10" d="M0 40C70 5 140 70 220 45S340 5 400 25V80H0Z" />
      <path fill="currentColor" opacity=".16" d="M0 60C80 35 150 80 240 62S350 40 400 52V80H0Z" />
    </svg>
  );
}
