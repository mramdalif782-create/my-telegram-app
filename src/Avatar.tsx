"use client";

import { BadgeCheck } from "lucide-react";
import { ACCENTS, type Accent } from "@/lib/types";

const SIZES = {
  xs: "h-7 w-7 text-[10px]",
  sm: "h-9 w-9 text-xs",
  md: "h-11 w-11 text-sm",
  lg: "h-14 w-14 text-base",
  xl: "h-20 w-20 text-xl",
} as const;

export type AvatarSize = keyof typeof SIZES;

export function initialsOf(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function Avatar({
  name,
  src,
  accent = "rose",
  size = "md",
  online = false,
  glow = false,
  className = "",
}: {
  name: string;
  src?: string;
  accent?: Accent;
  size?: AvatarSize;
  online?: boolean;
  glow?: boolean;
  className?: string;
}) {
  const palette = ACCENTS[accent];
  return (
    <div className={`relative shrink-0 ${className}`}>
      <div
        className={`relative grid place-items-center overflow-hidden rounded-2xl ${SIZES[size]} ${
          glow ? "ring-glow" : "ring-1 ring-white/10"
        }`}
        style={{
          background: src
            ? "rgba(255,255,255,0.04)"
            : `linear-gradient(140deg, ${palette.from}, ${palette.to})`,
        }}
      >
        {src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={src}
            alt={name}
            loading="lazy"
            className="h-full w-full object-cover"
          />
        ) : (
          <span className="font-semibold text-white/95">{initialsOf(name)}</span>
        )}
      </div>
      {online && (
        <span className="absolute -bottom-0.5 -right-0.5 flex h-3.5 w-3.5 items-center justify-center">
          <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400/60 animate-pulse-ring" />
          <span className="relative h-2.5 w-2.5 rounded-full border-2 border-obsidian-900 bg-emerald-400" />
        </span>
      )}
    </div>
  );
}

export function VerifiedBadge({ className = "" }: { className?: string }) {
  return (
    <BadgeCheck
      className={`h-4 w-4 shrink-0 text-sky-400 drop-shadow-[0_0_6px_rgba(56,189,248,0.55)] ${className}`}
      aria-label="Verified"
    />
  );
}

export function UnreadBadge({
  count,
  muted = false,
}: {
  count: number;
  muted?: boolean;
}) {
  if (count <= 0) return null;
  return (
    <span
      className={`grid h-5 min-w-5 place-items-center rounded-full px-1.5 text-[10px] font-bold ${
        muted
          ? "bg-white/12 text-ink-300"
          : "bg-gradient-to-r from-rose-400 to-violet-500 text-white shadow-[0_6px_18px_-6px_rgba(244,114,182,0.9)]"
      }`}
    >
      {count > 99 ? "99+" : count}
    </span>
  );
}

export function StatusDot({ online }: { online: boolean }) {
  return (
    <span
      className={`h-2 w-2 rounded-full ${
        online ? "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)]" : "bg-ink-600"
      }`}
    />
  );
}

export function IconButton({
  label,
  onClick,
  children,
  active = false,
  className = "",
}: {
  label: string;
  onClick?: () => void;
  children: React.ReactNode;
  active?: boolean;
  className?: string;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className={`press grid h-9 w-9 place-items-center rounded-xl text-ink-300 hover:bg-white/8 hover:text-white active:bg-white/12 ${
        active ? "bg-white/10 text-white" : ""
      } ${className}`}
    >
      {children}
    </button>
  );
}
