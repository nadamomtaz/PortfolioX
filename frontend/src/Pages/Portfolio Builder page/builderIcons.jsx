const Svg = ({ size = 16, children, ...p }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    {...p}
  >
    {children}
  </svg>
);

const make = (...paths) => (props) => (
  <Svg {...props}>
    {paths.map((d, i) => (
      <path key={i} d={d} />
    ))}
  </Svg>
);

export const RefreshIcon = make(
  "M20 11a8 8 0 0 0-15-3M4 4v5h5 M4 13a8 8 0 0 0 15 3M20 20v-5h-5"
);

export const ZoomInIcon = make(
  "M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16",
  "M21 21l-4.35-4.35",
  "M11 8v6",
  "M8 11h6"
);

export const ZoomOutIcon = make(
  "M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16",
  "M21 21l-4.35-4.35",
  "M8 11h6"
);

export const SparklesIcon = make(
  "M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z",
  "M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"
);

export const SlidersIcon = make(
  "M4 6h10M18 6h2M4 12h2M10 12h10M4 18h12M20 18h0",
  "M16 4a2 2 0 1 0 0 4 2 2 0 0 0 0-4z",
  "M8 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4z",
  "M18 16a2 2 0 1 0 0 4 2 2 0 0 0 0-4z"
);

export const DesktopIcon = make(
  "M5 4h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z",
  "M8 20h8M12 16v4"
);

export const MobileIcon = make(
  "M9 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z",
  "M11 18h2"
);

export const PlusIcon = make("M12 5v14M5 12h14");
export const MinusIcon = make("M5 12h14");
export const XIcon = make("M6 6l12 12M18 6L6 18");
export const ChevronDownIcon = make("M6 9l6 6 6-6");

export const HistoryIcon = make(
  "M3 12a9 9 0 1 0 3-6.7L3 8",
  "M3 3v5h5M12 7v5l3 2"
);

export const ExternalIcon = make(
  "M14 4h6v6M20 4l-9 9",
  "M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"
);

export const ArrowUpIcon = make("M12 19V5M5 12l7-7 7 7");

export const LinkIcon = make(
  "M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1",
  "M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"
);

export const TrashIcon = make(
  "M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"
);

export const GripIcon = (p) => (
  <Svg {...p} strokeWidth="3">
    <path d="M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01" />
  </Svg>
);

export const CheckCircleIcon = make(
  "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z",
  "M8 12.5l2.7 2.7L16 9.5"
);

export const InfoIcon = make(
  "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z",
  "M12 11v5M12 8h.01"
);

export const CodeIcon = make("M8 7l-5 5 5 5M16 7l5 5-5 5");

export const SaveIcon = make(
  "M5 4h11l3 3v13H5z",
  "M8 4v5h7V4M8 20v-6h8v6"
);

export const BotIcon = make(
  "M7 8h10a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-6a3 3 0 0 1 3-3z",
  "M12 4v4M9 13v1M15 13v1"
);

export const UserIcon = make(
  "M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z",
  "M4 21a8 8 0 0 1 16 0"
);

export const ImageIcon = make(
  "M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z",
  "M21 16l-5-5L8 19",
  "M9 8.5h.01"
);

export const FolderIcon = make(
  "M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"
);

export const FileIcon = make(
  "M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z",
  "M14 3v5h5"
);