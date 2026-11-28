import type { SVGProps } from "react";

type P = SVGProps<SVGSVGElement> & { size?: number };

function Svg({ size = 20, children, ...props }: P) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
      className={`pointer-events-none shrink-0 select-none ${props.className ?? ""}`}
    >
      {children}
    </svg>
  );
}

export const HomeIcon = (p: P) => (
  <Svg {...p}>
    <rect x="3" y="3" width="7" height="9" rx="2" />
    <rect x="14" y="3" width="7" height="5" rx="2" />
    <rect x="14" y="12" width="7" height="9" rx="2" />
    <rect x="3" y="16" width="7" height="5" rx="2" />
  </Svg>
);
export const MessagesIcon = (p: P) => (
  <Svg {...p}>
    <path d="M4 5h16v11H9l-5 4z" />
  </Svg>
);
export const OrdersIcon = (p: P) => (
  <Svg {...p}>
    <path d="M6 6h15l-1.5 9h-12z" />
    <path d="M6 6L5 3H2" />
    <circle cx="9" cy="20" r="1.4" />
    <circle cx="18" cy="20" r="1.4" />
  </Svg>
);
export const ProductsIcon = (p: P) => (
  <Svg {...p}>
    <path d="M20 7l-8-4-8 4v10l8 4 8-4z" />
    <path d="M4 7l8 4 8-4" />
    <path d="M12 11v10" />
  </Svg>
);
export const SparkleIcon = (p: P) => (
  <Svg {...p}>
    <path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z" />
  </Svg>
);
export const LinkIcon = (p: P) => (
  <Svg {...p}>
    <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" />
    <path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />
  </Svg>
);
export const SettingsIcon = (p: P) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="3" />
    <path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1" />
  </Svg>
);
export const HelpIcon = (p: P) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14" />
    <circle cx="12" cy="17" r="0.6" />
  </Svg>
);
export const SearchIcon = (p: P) => (
  <Svg size={18} {...p}>
    <circle cx="11" cy="11" r="7" />
    <path d="M20 20l-4-4" />
  </Svg>
);
export const BellIcon = (p: P) => (
  <Svg size={18} {...p}>
    <path d="M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8" />
    <path d="M10 20a2 2 0 0 0 4 0" />
  </Svg>
);
export const CheckIcon = (p: P) => (
  <Svg size={18} {...p}>
    <path d="M5 12l5 5 9-10" />
  </Svg>
);
export const CrossIcon = (p: P) => (
  <Svg size={18} {...p}>
    <path d="M6 6l12 12M18 6L6 18" />
  </Svg>
);
export const LockIcon = (p: P) => (
  <Svg size={15} {...p}>
    <rect x="5" y="11" width="14" height="10" rx="2" />
    <path d="M8 11V8a4 4 0 0 1 8 0v3" />
  </Svg>
);
export const ShieldIcon = (p: P) => (
  <Svg size={18} {...p}>
    <path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" />
  </Svg>
);
export const PhoneIcon = (p: P) => (
  <Svg size={18} {...p}>
    <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" />
  </Svg>
);
export const MoreIcon = (p: P) => (
  <Svg size={18} {...p}>
    <circle cx="12" cy="5" r="1" />
    <circle cx="12" cy="12" r="1" />
    <circle cx="12" cy="19" r="1" />
  </Svg>
);
export const MoreHorizontalIcon = (p: P) => (
  <Svg size={16} {...p}>
    <circle cx="5" cy="12" r="1" />
    <circle cx="12" cy="12" r="1" />
    <circle cx="19" cy="12" r="1" />
  </Svg>
);
export const PaperclipIcon = (p: P) => (
  <Svg size={18} {...p}>
    <path d="M21 11l-8.5 8.5a5 5 0 0 1-7-7L14 4a3.5 3.5 0 0 1 5 5l-8.5 8.5a2 2 0 0 1-3-3L15 7" />
  </Svg>
);
export const EmojiIcon = (p: P) => (
  <Svg size={18} {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M8.5 14.5a4 4 0 0 0 7 0M9 9.5h.01M15 9.5h.01" />
  </Svg>
);
export const SendIcon = (p: P) => (
  <Svg size={16} {...p}>
    <path d="M4 12l16-8-6 16-2-7z" />
  </Svg>
);
export const ChevronDownIcon = (p: P) => (
  <Svg size={16} {...p}>
    <path d="M6 9l6 6 6-6" />
  </Svg>
);
export const ChevronBackIcon = (p: P) => (
  <Svg size={20} {...p} className={`rtl:rotate-180 ${p.className ?? ""}`}>
    <path d="M15 18l-6-6 6-6" />
  </Svg>
);
export const CommentIcon = (p: P) => (
  <Svg size={16} {...p}>
    <path d="M21 12a8 8 0 0 1-12 7l-5 1 1-4a8 8 0 1 1 16-4z" />
  </Svg>
);
export const WhatsAppIcon = (p: P) => (
  <Svg size={16} {...p}>
    <path d="M5 19l1.5-4A8 8 0 1 1 9 18z" />
  </Svg>
);
export const ImageIcon = (p: P) => (
  <Svg size={24} strokeWidth={1.8} {...p}>
    <rect x="3" y="4" width="18" height="16" rx="2" />
    <circle cx="9" cy="10" r="2" />
    <path d="M21 16l-5-5-8 8" />
  </Svg>
);
export const ListIcon = (p: P) => (
  <Svg size={16} {...p}>
    <path d="M4 6h16M4 12h16M4 18h16" />
  </Svg>
);
export const UserIcon = (p: P) => (
  <Svg size={16} {...p}>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21c0-4 4-6 8-6s8 2 8 6" />
  </Svg>
);
export const PencilIcon = (p: P) => (
  <Svg size={16} {...p}>
    <path d="M4 20h4L19 9l-4-4L4 16z" />
  </Svg>
);
export const InfoIcon = (p: P) => (
  <Svg size={18} strokeWidth={2.2} {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 11v5M12 8h.01" />
  </Svg>
);
export const ArrowIcon = (p: P) => (
  <Svg size={18} {...p}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </Svg>
);
export const LogoutIcon = (p: P) => (
  <Svg size={18} {...p}>
    <path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3" />
    <path d="M10 17l-5-5 5-5M5 12h11" />
  </Svg>
);
