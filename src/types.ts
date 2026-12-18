export type ChatType = "channel" | "group" | "dm" | "saved";
export type MessageKind = "text" | "photo" | "video" | "audio" | "document";
export type MediaKind = "photo" | "video" | "audio" | "document";
export type Accent = "rose" | "violet" | "amber" | "emerald" | "sky";
export type TabKey =
  | "chats"
  | "channels"
  | "direct"
  | "media"
  | "saved"
  | "settings";

export type Reaction = { emoji: string; count: number; reacted?: boolean };

export type User = {
  id: string;
  name: string;
  handle: string;
  avatarUrl: string;
  accent: Accent;
  isOnline: boolean;
  role: string;
  bio: string;
  followers: number;
};

export type Chat = {
  id: string;
  type: ChatType;
  name: string;
  handle: string;
  description: string;
  avatarUrl: string;
  accent: Accent;
  memberCount: number;
  isVerified: boolean;
  isPinned: boolean;
  isMuted: boolean;
  unreadCount: number;
  pinnedMessage: string;
  lastMessageAt: string;
  sortIndex: number;
};

export type Message = {
  id: string;
  chatId: string;
  senderId: string;
  kind: MessageKind;
  body: string;
  mediaUrl: string;
  thumbUrl: string;
  fileName: string;
  fileSize: number;
  durationSec: number;
  views: number;
  isPinned: boolean;
  reactions: Reaction[];
  createdAt: string;
};

export type Story = {
  id: string;
  userId: string;
  kind: MediaKind;
  mediaUrl: string;
  thumbUrl: string;
  caption: string;
  views: number;
  createdAt: string;
};

export type MediaAsset = {
  id: string;
  chatId: string;
  uploaderId: string;
  kind: MediaKind;
  url: string;
  thumbUrl: string;
  fileName: string;
  fileSize: number;
  caption: string;
  durationSec: number;
  isFavorite: boolean;
  createdAt: string;
};

export type BootstrapData = {
  me: User;
  users: User[];
  chats: Chat[];
  messages: Message[];
  stories: Story[];
  media: MediaAsset[];
};

export const ACCENTS: Record<
  Accent,
  { from: string; to: string; text: string; ring: string; soft: string }
> = {
  rose: {
    from: "#fb7185",
    to: "#f472b6",
    text: "text-rose-300",
    ring: "ring-rose-400/40",
    soft: "from-rose-500/25 to-pink-500/10",
  },
  violet: {
    from: "#a78bfa",
    to: "#c084fc",
    text: "text-violet-300",
    ring: "ring-violet-400/40",
    soft: "from-violet-500/25 to-fuchsia-500/10",
  },
  amber: {
    from: "#fbbf24",
    to: "#fb923c",
    text: "text-amber-300",
    ring: "ring-amber-400/40",
    soft: "from-amber-500/25 to-orange-500/10",
  },
  emerald: {
    from: "#34d399",
    to: "#22d3ee",
    text: "text-emerald-300",
    ring: "ring-emerald-400/40",
    soft: "from-emerald-500/25 to-cyan-500/10",
  },
  sky: {
    from: "#38bdf8",
    to: "#818cf8",
    text: "text-sky-300",
    ring: "ring-sky-400/40",
    soft: "from-sky-500/25 to-indigo-500/10",
  },
};

export function formatCount(value: number): string {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(1).replace(/\.0$/, "")}K`;
  return `${value}`;
}

export function formatBytes(bytes: number): string {
  if (!bytes) return "—";
  const units = ["B", "KB", "MB", "GB"];
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  return `${(bytes / 1024 ** i).toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}

export function formatClock(iso: string): string {
  const date = new Date(iso);
  return date.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
}

export function formatDayLabel(iso: string): string {
  const date = new Date(iso);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  const same = (a: Date, b: Date) => a.toDateString() === b.toDateString();
  if (same(date, today)) return "Today";
  if (same(date, yesterday)) return "Yesterday";
  return date.toLocaleDateString("en-US", { month: "long", day: "numeric" });
}

export function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.round(diff / 60000);
  if (mins < 1) return "now";
  if (mins < 60) return `${mins}m`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours}h`;
  const days = Math.round(hours / 24);
  if (days < 7) return `${days}d`;
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function durationLabel(seconds: number): string {
  const s = Math.max(0, Math.round(seconds));
  const m = Math.floor(s / 60);
  return `${m}:${String(s % 60).padStart(2, "0")}`;
}

export type PublicFile = {
  id: string;
  slug: string;
  title: string;
  description: string;
  fileName: string;
  mimeType: string;
  size: number;
  thumbUrl: string;
  url: string;
  uploadId: string;
  mediaAssetId: string;
  category: string;
  downloadCount: number;
  isFeatured: boolean;
  createdAt: string;
};
