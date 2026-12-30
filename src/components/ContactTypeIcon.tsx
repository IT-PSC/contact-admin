import {
  CONTACT_ICON_KEYS,
  type ContactIconKey,
} from "@/lib/contact-icons";

type Props = {
  icon: string;
  className?: string;
  size?: number;
};

export function ContactTypeIcon({ icon, className = "", size = 16 }: Props) {
  const key = icon as ContactIconKey;
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    "aria-hidden": true as const,
    className,
  };
  const stroke = {
    stroke: "currentColor",
    strokeWidth: 1.7,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };

  if (key === "phone") {
    return (
      <svg {...common}>
        <path
          d="M6.5 4.5h3l1.2 3-1.8 1.8a12 12 0 005.8 5.8l1.8-1.8 3 1.2v3A2 2 0 0117.5 20 13.5 13.5 0 014 6.5a2 2 0 012.5-2z"
          {...stroke}
        />
      </svg>
    );
  }
  if (key === "telegram") {
    return (
      <svg {...common}>
        <path d="M21 4L3 11.5l6 2.2L17 8l-6.8 7.4 6.3 3.3L21 4z" {...stroke} />
      </svg>
    );
  }
  if (key === "facebook") {
    return (
      <svg {...common}>
        <path
          d="M14 9h2.5V6H14a4 4 0 00-4 4v2H8v3h2v7h3v-7h2.2L16 12h-3v-1a1 1 0 011-1z"
          fill="currentColor"
        />
      </svg>
    );
  }
  if (key === "tiktok") {
    return (
      <svg {...common}>
        <path
          d="M14 4v9.2a3.3 3.3 0 11-2.4-3.2V7.2A5.7 5.7 0 0014 8V4h3.2A5.4 5.4 0 0120 7.5V10a8.2 8.2 0 01-6-2.4V18a5.5 5.5 0 11-5.5-5.5h.8V15h-.8a2.8 2.8 0 100 5.6A2.8 2.8 0 0014 17.8V4z"
          fill="currentColor"
        />
      </svg>
    );
  }
  if (key === "linkedin") {
    return (
      <svg {...common}>
        <path d="M6 10v8M6 7.2v.1M10 18v-5.2a2.4 2.4 0 014.8 0V18M10 12.2V18" {...stroke} />
      </svg>
    );
  }
  if (key === "whatsapp") {
    return (
      <svg {...common}>
        <path
          d="M12 4.2a7.3 7.3 0 00-6.3 11l-.8 3 3.1-.8A7.3 7.3 0 1012 4.2z"
          {...stroke}
        />
        <path
          d="M9.2 9.4c.2-.5.4-.5.7-.5h.5c.2 0 .4.1.5.4l.6 1.4c.1.2 0 .4-.1.6l-.4.4c-.1.1-.1.3 0 .5.4.7 1.1 1.4 1.9 1.8.2.1.4.1.5 0l.5-.5c.2-.2.4-.2.6-.1l1.4.6c.3.1.4.3.4.5v.5c0 .3 0 .5-.4.7-.5.3-1.2.5-2 .3-1.7-.4-3.3-1.7-4.2-3.3-.6-1.1-.7-2.1-.5-2.8z"
          {...stroke}
        />
      </svg>
    );
  }
  if (key === "instagram") {
    return (
      <svg {...common}>
        <rect x="4" y="4" width="16" height="16" rx="4.5" {...stroke} />
        <circle cx="12" cy="12" r="3.4" {...stroke} />
        <circle cx="16.6" cy="7.4" r="0.8" fill="currentColor" />
      </svg>
    );
  }
  if (key === "website") {
    return (
      <svg {...common}>
        <circle cx="12" cy="12" r="8" {...stroke} />
        <path d="M4 12h16M12 4c2.4 2.4 3.6 5.1 3.6 8S14.4 17.6 12 20M12 4C9.6 6.4 8.4 9.1 8.4 12S9.6 17.6 12 20" {...stroke} />
      </svg>
    );
  }
  if (key === "line") {
    return (
      <svg {...common}>
        <path
          d="M5 11.2C5 7.8 8.1 5 12 5s7 2.8 7 6.2-3.1 6.2-7 6.2c-.7 0-1.4-.1-2-.3L6.5 19l.7-2.6C5.8 15.3 5 13.3 5 11.2z"
          {...stroke}
        />
        <path d="M9 10.2v3.2M11.2 10.2v3.2h1.8M15.2 10.2v3.2M15.2 10.2h1.6" {...stroke} />
      </svg>
    );
  }
  if (key === "wechat") {
    return (
      <svg {...common}>
        <path
          d="M9.2 16.6c-2.8 0-5-1.9-5-4.3S6.4 8 9.2 8s5 1.9 5 4.3-2.2 4.3-5 4.3z"
          {...stroke}
        />
        <path
          d="M14.6 10.2c2.4.4 4.2 2.1 4.2 4.2 0 1.4-.7 2.6-1.9 3.4l.4 1.7-1.9-1c-.5.1-1 .2-1.5.2"
          {...stroke}
        />
        <circle cx="7.6" cy="12.1" r="0.6" fill="currentColor" />
        <circle cx="10.7" cy="12.1" r="0.6" fill="currentColor" />
      </svg>
    );
  }
  if (key === "youtube") {
    return (
      <svg {...common}>
        <rect x="3.5" y="7" width="17" height="10" rx="3" {...stroke} />
        <path d="M11 10.2v3.6l3.2-1.8L11 10.2z" fill="currentColor" />
      </svg>
    );
  }
  if (key === "x") {
    return (
      <svg {...common}>
        <path d="M6 6l12 12M18 6L6 18" {...stroke} />
      </svg>
    );
  }
  if (key === "messenger") {
    return (
      <svg {...common}>
        <path
          d="M12 4.5a7.5 7.5 0 00-6.4 11.4L5 19.5l3.8-1A7.5 7.5 0 1012 4.5z"
          {...stroke}
        />
        <path d="M8.2 13.2l2.3-2.4 1.8 1.8 2.5-2.4" {...stroke} />
      </svg>
    );
  }
  if (key === "snapchat") {
    return (
      <svg {...common}>
        <path
          d="M12 4.5c2.4 0 4.2 1.9 4.2 4.4v1.3c.8.3 1.6.4 2.3.2.2.6-.3 1.2-1.1 1.6.5.8 1.4 1.3 2.3 1.4-.3.8-1.5 1.3-2.6 1.5.2.6.2 1.2-.2 1.6-1 .3-2 .1-2.8-.4-.6.8-1.4 1.3-2.1 1.3s-1.5-.5-2.1-1.3c-.8.5-1.8.7-2.8.4-.4-.4-.4-1-.2-1.6-1.1-.2-2.3-.7-2.6-1.5.9-.1 1.8-.6 2.3-1.4-.8-.4-1.3-1-1.1-1.6.7.2 1.5.1 2.3-.2V8.9C7.8 6.4 9.6 4.5 12 4.5z"
          {...stroke}
        />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <path
        d="M7 9.5A4.5 4.5 0 0111.5 5H14a4 4 0 010 8h-2M17 14.5A4.5 4.5 0 0112.5 19H10a4 4 0 010-8h2"
        {...stroke}
      />
    </svg>
  );
}

export function ContactIconPicker({
  value,
  onChange,
  label,
}: {
  value: string;
  onChange: (icon: ContactIconKey) => void;
  label: string;
}) {
  return (
    <div className="space-y-2">
      <p className="type-helper text-[var(--muted)]">{label}</p>
      <div className="flex flex-wrap gap-1.5">
        {CONTACT_ICON_KEYS.map((icon) => {
          const active = value === icon;
          return (
            <button
              key={icon}
              type="button"
              title={icon}
              aria-label={icon}
              aria-pressed={active}
              onClick={() => onChange(icon)}
              className={`flex h-9 w-9 items-center justify-center rounded-xl border transition ${
                active
                  ? "border-[var(--accent)] bg-[rgba(216,156,19,0.16)] text-[var(--accent-strong)]"
                  : "border-[var(--line)] text-[var(--muted)] hover:border-[var(--accent)] hover:text-[var(--accent-strong)]"
              }`}
            >
              <ContactTypeIcon icon={icon} />
            </button>
          );
        })}
      </div>
    </div>
  );
}
