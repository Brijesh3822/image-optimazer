import React from "react";

export interface IconProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  color?: string;
  className?: string;
}

const baseProps = (size: number | string = 20, color = "currentColor", className = "") => ({
  width: size,
  height: size,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: color,
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  className,
});

export const LayoutDashboard: React.FC<IconProps> = ({ size = 20, color, className, ...props }) => (
  <svg {...baseProps(size, color, className)} {...props}>
    <rect width="7" height="9" x="3" y="3" rx="1" />
    <rect width="7" height="5" x="14" y="3" rx="1" />
    <rect width="7" height="9" x="14" y="12" rx="1" />
    <rect width="7" height="5" x="3" y="16" rx="1" />
  </svg>
);

export const Images: React.FC<IconProps> = ({ size = 20, color, className, ...props }) => (
  <svg {...baseProps(size, color, className)} {...props}>
    <path d="M18 22H4a2 2 0 0 1-2-2V6" />
    <path d="m22 13-1.296-1.296a2.41 2.41 0 0 0-3.408 0L11 18" />
    <circle cx="12" cy="8" r="2" />
    <rect width="16" height="16" x="6" y="2" rx="2" />
  </svg>
);

export const History: React.FC<IconProps> = ({ size = 20, color, className, ...props }) => (
  <svg {...baseProps(size, color, className)} {...props}>
    <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
    <path d="M3 3v5h5" />
    <path d="M12 7v5l4 2" />
  </svg>
);

export const ChartNoAxesCombined: React.FC<IconProps> = ({ size = 20, color, className, ...props }) => (
  <svg {...baseProps(size, color, className)} {...props}>
    <path d="M12 16v5" />
    <path d="M16 14v7" />
    <path d="M20 10v11" />
    <path d="m22 3-8.646 8.646a.5.5 0 0 1-.708 0L9.354 8.354a.5.5 0 0 0-.707 0L2 15" />
    <path d="M4 18v3" />
    <path d="M8 14v7" />
  </svg>
);

export const Settings2: React.FC<IconProps> = ({ size = 20, color, className, ...props }) => (
  <svg {...baseProps(size, color, className)} {...props}>
    <path d="M20 7h-9" />
    <path d="M14 17H5" />
    <circle cx="17" cy="17" r="3" />
    <circle cx="7" cy="7" r="3" />
  </svg>
);

export const CreditCard: React.FC<IconProps> = ({ size = 20, color, className, ...props }) => (
  <svg {...baseProps(size, color, className)} {...props}>
    <rect width="20" height="14" x="2" y="5" rx="2" />
    <line x1="2" x2="22" y1="10" y2="10" />
  </svg>
);

export const CircleHelp: React.FC<IconProps> = ({ size = 20, color, className, ...props }) => (
  <svg {...baseProps(size, color, className)} {...props}>
    <circle cx="12" cy="12" r="10" />
    <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
    <path d="M12 17h.01" />
  </svg>
);

export const Bell: React.FC<IconProps> = ({ size = 20, color, className, ...props }) => (
  <svg {...baseProps(size, color, className)} {...props}>
    <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
    <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
  </svg>
);

export const User: React.FC<IconProps> = ({ size = 20, color, className, ...props }) => (
  <svg {...baseProps(size, color, className)} {...props}>
    <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
    <circle cx="12" cy="7" r="4" />
  </svg>
);

export const Search: React.FC<IconProps> = ({ size = 20, color, className, ...props }) => (
  <svg {...baseProps(size, color, className)} {...props}>
    <circle cx="11" cy="11" r="8" />
    <path d="m21 21-4.3-4.3" />
  </svg>
);

export const Filter: React.FC<IconProps> = ({ size = 20, color, className, ...props }) => (
  <svg {...baseProps(size, color, className)} {...props}>
    <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
  </svg>
);

export const RefreshCw: React.FC<IconProps> = ({ size = 20, color, className, ...props }) => (
  <svg {...baseProps(size, color, className)} {...props}>
    <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />
    <path d="M21 3v5h-5" />
    <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
    <path d="M8 16H3v5" />
  </svg>
);

export const Sparkles: React.FC<IconProps> = ({ size = 20, color, className, ...props }) => (
  <svg {...baseProps(size, color, className)} {...props}>
    <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
    <path d="M5 3v4" />
    <path d="M19 17v4" />
    <path d="M3 5h4" />
    <path d="M17 19h4" />
  </svg>
);

export const Check: React.FC<IconProps> = ({ size = 20, color, className, ...props }) => (
  <svg {...baseProps(size, color, className)} {...props}>
    <path d="M20 6 9 17l-5-5" />
  </svg>
);

export const CheckCircle2: React.FC<IconProps> = ({ size = 20, color, className, ...props }) => (
  <svg {...baseProps(size, color, className)} {...props}>
    <circle cx="12" cy="12" r="10" />
    <path d="m9 12 2 2 4-4" />
  </svg>
);

export const X: React.FC<IconProps> = ({ size = 20, color, className, ...props }) => (
  <svg {...baseProps(size, color, className)} {...props}>
    <path d="M18 6 6 18" />
    <path d="m6 6 12 12" />
  </svg>
);

export const XCircle: React.FC<IconProps> = ({ size = 20, color, className, ...props }) => (
  <svg {...baseProps(size, color, className)} {...props}>
    <circle cx="12" cy="12" r="10" />
    <path d="m15 9-6 6" />
    <path d="m9 9 6 6" />
  </svg>
);

export const AlertCircle: React.FC<IconProps> = ({ size = 20, color, className, ...props }) => (
  <svg {...baseProps(size, color, className)} {...props}>
    <circle cx="12" cy="12" r="10" />
    <line x1="12" x2="12" y1="8" y2="12" />
    <line x1="12" x2="12.01" y1="16" y2="16" />
  </svg>
);

export const Clock: React.FC<IconProps> = ({ size = 20, color, className, ...props }) => (
  <svg {...baseProps(size, color, className)} {...props}>
    <circle cx="12" cy="12" r="10" />
    <polyline points="12 6 12 12 16 14" />
  </svg>
);

export const Loader2: React.FC<IconProps> = ({ size = 20, color, className, ...props }) => (
  <svg {...baseProps(size, color, className)} className={`animate-spin ${className || ""}`} {...props}>
    <path d="M21 12a9 9 0 1 1-6.219-8.56" />
  </svg>
);

export const MoreVertical: React.FC<IconProps> = ({ size = 20, color, className, ...props }) => (
  <svg {...baseProps(size, color, className)} {...props}>
    <circle cx="12" cy="12" r="1" />
    <circle cx="12" cy="5" r="1" />
    <circle cx="12" cy="19" r="1" />
  </svg>
);

export const ChevronDown: React.FC<IconProps> = ({ size = 20, color, className, ...props }) => (
  <svg {...baseProps(size, color, className)} {...props}>
    <path d="m6 9 6 6 6-6" />
  </svg>
);

export const ChevronRight: React.FC<IconProps> = ({ size = 20, color, className, ...props }) => (
  <svg {...baseProps(size, color, className)} {...props}>
    <path d="m9 18 6-6-6-6" />
  </svg>
);

export const ArrowUpRight: React.FC<IconProps> = ({ size = 20, color, className, ...props }) => (
  <svg {...baseProps(size, color, className)} {...props}>
    <path d="M7 7h10v10" />
    <path d="M7 17 17 7" />
  </svg>
);

export const Trash2: React.FC<IconProps> = ({ size = 20, color, className, ...props }) => (
  <svg {...baseProps(size, color, className)} {...props}>
    <path d="3 6h18" />
    <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
    <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
    <line x1="10" x2="10" y1="11" y2="17" />
    <line x1="14" x2="14" y1="11" y2="17" />
  </svg>
);

export const RotateCcw: React.FC<IconProps> = ({ size = 20, color, className, ...props }) => (
  <svg {...baseProps(size, color, className)} {...props}>
    <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
    <path d="M3 3v5h5" />
  </svg>
);

export const Zap: React.FC<IconProps> = ({ size = 20, color, className, ...props }) => (
  <svg {...baseProps(size, color, className)} {...props}>
    <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
  </svg>
);

export const HardDrive: React.FC<IconProps> = ({ size = 20, color, className, ...props }) => (
  <svg {...baseProps(size, color, className)} {...props}>
    <line x1="22" x2="2" y1="12" y2="12" />
    <path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />
    <line x1="6" x2="6.01" y1="16" y2="16" />
    <line x1="10" x2="10.01" y1="16" y2="16" />
  </svg>
);

export const Layers: React.FC<IconProps> = ({ size = 20, color, className, ...props }) => (
  <svg {...baseProps(size, color, className)} {...props}>
    <path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z" />
    <path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65" />
    <path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65" />
  </svg>
);

export const Menu: React.FC<IconProps> = ({ size = 20, color, className, ...props }) => (
  <svg {...baseProps(size, color, className)} {...props}>
    <line x1="4" x2="20" y1="12" y2="12" />
    <line x1="4" x2="20" y1="6" y2="6" />
    <line x1="4" x2="20" y1="18" y2="18" />
  </svg>
);

export const ShieldCheck: React.FC<IconProps> = ({ size = 20, color, className, ...props }) => (
  <svg {...baseProps(size, color, className)} {...props}>
    <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
    <path d="m9 12 2 2 4-4" />
  </svg>
);

export const TrendingUp: React.FC<IconProps> = ({ size = 20, color, className, ...props }) => (
  <svg {...baseProps(size, color, className)} {...props}>
    <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
    <polyline points="16 7 22 7 22 13" />
  </svg>
);

export const Sliders: React.FC<IconProps> = ({ size = 20, color, className, ...props }) => (
  <svg {...baseProps(size, color, className)} {...props}>
    <line x1="4" x2="4" y1="21" y2="14" />
    <line x1="4" x2="4" y1="10" y2="3" />
    <line x1="12" x2="12" y1="21" y2="12" />
    <line x1="12" x2="12" y1="8" y2="3" />
    <line x1="20" x2="20" y1="21" y2="16" />
    <line x1="20" x2="20" y1="12" y2="3" />
    <line x1="1" x2="7" y1="14" y2="14" />
    <line x1="9" x2="15" y1="8" y2="8" />
    <line x1="17" x2="23" y1="16" y2="16" />
  </svg>
);

export const Eye: React.FC<IconProps> = ({ size = 20, color, className, ...props }) => (
  <svg {...baseProps(size, color, className)} {...props}>
    <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

export const Play: React.FC<IconProps> = ({ size = 20, color, className, ...props }) => (
  <svg {...baseProps(size, color, className)} {...props}>
    <polygon points="6 3 20 12 6 21 6 3" />
  </svg>
);

export const Rocket: React.FC<IconProps> = ({ size = 20, color, className, ...props }) => (
  <svg {...baseProps(size, color, className)} {...props}>
    <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z" />
    <path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z" />
    <path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0" />
    <path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5" />
  </svg>
);

export const ChevronLeft: React.FC<IconProps> = ({ size = 20, color, className, ...props }) => (
  <svg {...baseProps(size, color, className)} {...props}>
    <path d="m15 18-6-6 6-6" />
  </svg>
);

export const Gauge: React.FC<IconProps> = ({ size = 20, color, className, ...props }) => (
  <svg {...baseProps(size, color, className)} {...props}>
    <path d="m12 14 4-4" />
    <path d="M3.34 19a10 10 0 1 1 17.32 0" />
  </svg>
);

export const FileCode: React.FC<IconProps> = ({ size = 20, color, className, ...props }) => (
  <svg {...baseProps(size, color, className)} {...props}>
    <path d="M10 12.5 8 15l2 2.5" />
    <path d="m14 12.5 2 2.5-2 2.5" />
    <path d="M14 2v4a2 2 0 0 0 2 2h4" />
    <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7z" />
  </svg>
);

export const ExternalLink: React.FC<IconProps> = ({ size = 20, color, className, ...props }) => (
  <svg {...baseProps(size, color, className)} {...props}>
    <path d="M15 3h6v6" />
    <path d="M10 14 21 3" />
    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
  </svg>
);

export const PanelLeftClose: React.FC<IconProps> = ({ size = 20, color, className, ...props }) => (
  <svg {...baseProps(size, color, className)} {...props}>
    <rect width="18" height="18" x="3" y="3" rx="2" />
    <path d="M9 3v18" />
    <path d="m16 15-3-3 3-3" />
  </svg>
);

export const PanelLeftOpen: React.FC<IconProps> = ({ size = 20, color, className, ...props }) => (
  <svg {...baseProps(size, color, className)} {...props}>
    <rect width="18" height="18" x="3" y="3" rx="2" />
    <path d="M9 3v18" />
    <path d="m14 9 3 3-3 3" />
  </svg>
);

export const Store: React.FC<IconProps> = ({ size = 20, color, className, ...props }) => (
  <svg {...baseProps(size, color, className)} {...props}>
    <path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7" />
    <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
    <path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4" />
    <path d="M2 7h20" />
    <path d="M22 7a2 2 0 0 1-2 2 2 2 0 0 1-2-2 2 2 0 0 1-2 2 2 2 0 0 1-2-2 2 2 0 0 1-2 2 2 2 0 0 1-2-2 2 2 0 0 1-2 2 2 2 0 0 1-2-2 2 2 0 0 1-2 2 2 2 0 0 1-2-2" />
  </svg>
);

export const SlidersHorizontal: React.FC<IconProps> = ({ size = 20, color, className, ...props }) => (
  <svg {...baseProps(size, color, className)} {...props}>
    <line x1="21" x2="14" y1="4" y2="4" />
    <line x1="10" x2="3" y1="4" y2="4" />
    <line x1="21" x2="12" y1="12" y2="12" />
    <line x1="8" x2="3" y1="12" y2="12" />
    <line x1="21" x2="16" y1="20" y2="20" />
    <line x1="12" x2="3" y1="20" y2="20" />
    <line x1="14" x2="14" y1="2" y2="6" />
    <line x1="8" x2="8" y1="10" y2="14" />
    <line x1="16" x2="16" y1="18" y2="22" />
  </svg>
);

export const CheckCheck: React.FC<IconProps> = ({ size = 20, color, className, ...props }) => (
  <svg {...baseProps(size, color, className)} {...props}>
    <path d="M18 6 7 17l-5-5" />
    <path d="m22 10-7.5 7.5L13 16" />
  </svg>
);

export const ArrowDownRight: React.FC<IconProps> = ({ size = 20, color, className, ...props }) => (
  <svg {...baseProps(size, color, className)} {...props}>
    <path d="m7 7 10 10" />
    <path d="M17 7v10H7" />
  </svg>
);

export const ArrowDown: React.FC<IconProps> = ({ size = 20, color, className, ...props }) => (
  <svg {...baseProps(size, color, className)} {...props}>
    <path d="M12 5v14" />
    <path d="m19 12-7 7-7-7" />
  </svg>
);

export const ArrowUp: React.FC<IconProps> = ({ size = 20, color, className, ...props }) => (
  <svg {...baseProps(size, color, className)} {...props}>
    <path d="M12 19V5" />
    <path d="m5 12 7-7 7 7" />
  </svg>
);

export const ArrowLeft: React.FC<IconProps> = ({ size = 20, color, className, ...props }) => (
  <svg {...baseProps(size, color, className)} {...props}>
    <path d="m12 19-7-7 7-7" />
    <path d="M19 12H5" />
  </svg>
);

export const ArrowRight: React.FC<IconProps> = ({ size = 20, color, className, ...props }) => (
  <svg {...baseProps(size, color, className)} {...props}>
    <path d="M5 12h14" />
    <path d="m12 5 7 7-7 7" />
  </svg>
);




