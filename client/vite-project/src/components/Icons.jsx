import { useId } from "react";

function Svg({ children, size = 18, className = "", ...rest }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      {...rest}
    >
      {children}
    </svg>
  );
}

export function BrandLogoIcon({ size = 26 }) {
  const uid = useId();
  const bgId = `dfLogoBg-${uid}`;
  const goldId = `dfLogoGold-${uid}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      style={{ flexShrink: 0 }}
      aria-hidden="true"
    >
      <rect width="32" height="32" rx="9" fill={`url(#${bgId})`} />
      <rect
        x="0.75"
        y="0.75"
        width="30.5"
        height="30.5"
        rx="8.25"
        stroke={`url(#${goldId})`}
        strokeOpacity="0.65"
        strokeWidth="1.5"
      />
      <path
        d="M10.2 20.5c-2.6 0-4.7-2.01-4.7-4.5s2.1-4.5 4.7-4.5c2.3 0 3.85 1.55 5.8 4.5 1.95 2.95 3.5 4.5 5.8 4.5 2.6 0 4.7-2.01 4.7-4.5s-2.1-4.5-4.7-4.5c-2.3 0-3.85 1.55-5.8 4.5-1.95 2.95-3.5 4.5-5.8 4.5Z"
        stroke={`url(#${goldId})`}
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <defs>
        <linearGradient id={bgId} x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
          <stop stopColor="#132952" />
          <stop offset="1" stopColor="#071024" />
        </linearGradient>
        <linearGradient id={goldId} x1="5" y1="9" x2="27" y2="23" gradientUnits="userSpaceOnUse">
          <stop stopColor="#f5d77f" />
          <stop offset="0.55" stopColor="#d4af37" />
          <stop offset="1" stopColor="#b08620" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function DashboardIcon(p) {
  return (
    <Svg {...p}>
      <rect x="3" y="3" width="7" height="9" rx="1.5" />
      <rect x="14" y="3" width="7" height="5" rx="1.5" />
      <rect x="14" y="12" width="7" height="9" rx="1.5" />
      <rect x="3" y="16" width="7" height="5" rx="1.5" />
    </Svg>
  );
}

export function FolderIcon(p) {
  return (
    <Svg {...p}>
      <path d="M3 6.5A2.5 2.5 0 0 1 5.5 4h4.2l2 2.5H18.5A2.5 2.5 0 0 1 21 9v8.5a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5Z" />
    </Svg>
  );
}

export function BugIcon(p) {
  return (
    <Svg {...p}>
      <path d="M8 7a4 4 0 0 1 8 0v1H8V7Z" />
      <rect x="6" y="8" width="12" height="12" rx="6" />
      <path d="M12 8v12M3 12h3M18 12h3M4.5 7.5 7 9M19.5 7.5 17 9M4.5 17.5 7 16M19.5 17.5 17 16" />
    </Svg>
  );
}

export function RocketIcon(p) {
  return (
    <Svg {...p}>
      <path d="M14.5 3.5c3.5 0 6 2.5 6 6-2 4-5.5 7.5-9.5 9.5l-4-4c2-4 5.5-7.5 7.5-11.5Z" />
      <path d="M9.5 14.5 5 19l1.5 1.5L11 16" />
      <circle cx="15" cy="9" r="1.5" />
    </Svg>
  );
}

export function ActivityIcon(p) {
  return (
    <Svg {...p}>
      <polyline points="22 12 18 12 15 20 9 4 6 12 2 12" />
    </Svg>
  );
}

export function ChartIcon(p) {
  return (
    <Svg {...p}>
      <path d="M3 3v18h18" />
      <rect x="7" y="10" width="3" height="7" rx="1" />
      <rect x="12" y="6" width="3" height="11" rx="1" />
      <rect x="17" y="13" width="3" height="4" rx="1" />
    </Svg>
  );
}

export function SettingsIcon(p) {
  return (
    <Svg {...p}>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.77 1 1.42 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z" />
    </Svg>
  );
}

export function BellIcon(p) {
  return (
    <Svg {...p}>
      <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
      <path d="M13.73 21a2 2 0 0 1-3.46 0" />
    </Svg>
  );
}

export function SearchIcon(p) {
  return (
    <Svg {...p}>
      <circle cx="11" cy="11" r="7" />
      <path d="m21 21-4.3-4.3" />
    </Svg>
  );
}

export function RefreshIcon(p) {
  return (
    <Svg {...p}>
      <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
      <path d="M3 3v5h5" />
      <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
      <path d="M16 16h5v5" />
    </Svg>
  );
}

export function PlusIcon(p) {
  return (
    <Svg {...p}>
      <path d="M12 5v14M5 12h14" />
    </Svg>
  );
}

export function EditIcon(p) {
  return (
    <Svg {...p}>
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
    </Svg>
  );
}

export function TrashIcon(p) {
  return (
    <Svg {...p}>
      <path d="M3 6h18" />
      <path d="M8 6V4h8v2" />
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
    </Svg>
  );
}

export function CheckCircleIcon(p) {
  return (
    <Svg {...p}>
      <circle cx="12" cy="12" r="9" />
      <path d="m9 12 2 2 4-4" />
    </Svg>
  );
}

export function AlertTriangleIcon(p) {
  return (
    <Svg {...p}>
      <path d="m10.29 3.86-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.71-3.14l-8-14a2 2 0 0 0-3.42 0Z" />
      <path d="M12 9v4M12 17h.01" />
    </Svg>
  );
}

export function LogoutIcon(p) {
  return (
    <Svg {...p}>
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </Svg>
  );
}

export function SidebarToggleIcon(p) {
  return (
    <Svg {...p}>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M9 4v16" />
    </Svg>
  );
}

export function GridViewIcon(p) {
  return (
    <Svg {...p}>
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="7" height="7" rx="1" />
    </Svg>
  );
}

export function TableViewIcon(p) {
  return (
    <Svg {...p}>
      <path d="M3 6h18M3 12h18M3 18h18" />
    </Svg>
  );
}

export function DownloadIcon(p) {
  return (
    <Svg {...p}>
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" y1="15" x2="12" y2="3" />
    </Svg>
  );
}

export function ExternalLinkIcon(p) {
  return (
    <Svg {...p}>
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
      <polyline points="15 3 21 3 21 9" />
      <line x1="10" y1="14" x2="21" y2="3" />
    </Svg>
  );
}

export function ArrowRightIcon(p) {
  return (
    <Svg {...p}>
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="12 5 19 12 12 19" />
    </Svg>
  );
}

export function CloseIcon(p) {
  return (
    <Svg {...p}>
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </Svg>
  );
}

export function ShieldIcon(p) {
  return (
    <Svg {...p}>
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
      <path d="m9 12 2 2 4-4" />
    </Svg>
  );
}

export function ServerIcon(p) {
  return (
    <Svg {...p}>
      <rect x="2" y="3" width="20" height="7" rx="2" />
      <rect x="2" y="14" width="20" height="7" rx="2" />
      <line x1="6" y1="6.5" x2="6.01" y2="6.5" />
      <line x1="6" y1="17.5" x2="6.01" y2="17.5" />
    </Svg>
  );
}
