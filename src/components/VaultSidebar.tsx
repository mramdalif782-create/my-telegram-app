"use client";

import { useEffect, useMemo } from "react";
import {
  FileText,
  Film,
  Link2,
  Image as ImageIcon,
  Music,
  Star,
  UploadCloud,
  Users,
} from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { formatBytes, timeAgo } from "@/lib/types";

export function VaultSidebar() {
  const media = useAppStore((s) => s.media);
  const chats = useAppStore((s) => s.chats);
  const openUpload = useAppStore((s) => s.openUpload);
  const openChat = useAppStore((s) => s.openChat);
  const published = useAppStore((s) => s.published);
  const loadPublished = useAppStore((s) => s.loadPublished);

  useEffect(() => {
    void loadPublished();
  }, [loadPublished]);

  const copyLink = async (slug: string) => {
    const link = `${window.location.origin}/download/${slug}`;
    try {
      await navigator.clipboard?.writeText(link);
    } catch {
      /* clipboard unavailable */
    }
  };

  const stats = useMemo(() => {
    const map = { photo: 0, video: 0, audio: 0, document: 0 };
    let bytes = 0;
    for (const item of media) {
      map[item.kind] += 1;
      bytes += item.fileSize;
    }
    return { map, bytes };
  }, [media]);

  const recent = useMemo(
    () =>
      [...media]
        .sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        )
        .slice(0, 6),
    [media],
  );

  const byChat = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of media) {
      counts.set(item.chatId, (counts.get(item.chatId) ?? 0) + 1);
    }
    return [...counts.entries()]
      .map(([chatId, count]) => ({
        chat: chats.find((c) => c.id === chatId),
        count,
      }))
      .filter((entry) => entry.chat)
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }, [media, chats]);

  const rows = [
    { key: "photo", label: "Photos", icon: ImageIcon },
    { key: "video", label: "Videos", icon: Film },
    { key: "audio", label: "Audio", icon: Music },
    { key: "document", label: "Documents", icon: FileText },
  ] as const;

  return (
    <div className="flex h-full min-h-0 flex-col">
      <header className="border-b border-white/8 px-4 pb-3 pt-4">
        <h1 className="text-[19px] font-semibold tracking-tight text-white">Vault</h1>
        <p className="text-[11px] text-ink-500">
          {media.length} assets · {formatBytes(stats.bytes)}
        </p>
      </header>

      <div className="thin-scroll min-h-0 flex-1 overflow-y-auto p-3">
        <div className="grid grid-cols-2 gap-2">
          {rows.map((row) => {
            const Icon = row.icon;
            return (
              <div
                key={row.key}
                className="rounded-2xl border border-white/8 bg-white/5 px-3 py-2.5"
              >
                <Icon className="h-3.5 w-3.5 text-rose-200" />
                <p className="mt-1.5 text-base font-semibold text-white">
                  {stats.map[row.key]}
                </p>
                <p className="text-[10px] uppercase tracking-wide text-ink-500">
                  {row.label}
                </p>
              </div>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => openUpload([], "ch_atelier")}
          className="press mt-3 flex w-full items-center gap-3 rounded-2xl bg-gradient-to-r from-rose-500/20 to-violet-500/20 px-3.5 py-3 text-left ring-1 ring-rose-400/25 hover:brightness-110"
        >
          <span className="accent-grad grid h-9 w-9 place-items-center rounded-xl text-white">
            <UploadCloud className="h-4 w-4" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-semibold text-white">Upload media</span>
            <span className="block text-[11px] text-ink-500">
              Drag &amp; drop, preview, then send
            </span>
          </span>
        </button>

        <p className="mt-5 px-1 text-[10px] font-semibold uppercase tracking-wider text-ink-500">
          Recent uploads
        </p>
        <div className="mt-2 space-y-1">
          {recent.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => openChat(item.chatId)}
              className="press flex w-full items-center gap-2.5 rounded-xl px-2 py-2 text-left hover:bg-white/6"
            >
              <span className="h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-white/8 bg-obsidian-950/60">
                {item.thumbUrl || item.url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={item.thumbUrl || item.url}
                    alt={item.fileName}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="grid h-full place-items-center text-xs">📄</span>
                )}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-xs font-medium text-white">
                  {item.fileName}
                </span>
                <span className="block truncate text-[10px] text-ink-500">
                  {timeAgo(item.createdAt)} · {formatBytes(item.fileSize)}
                </span>
              </span>
              {item.isFavorite && <Star className="h-3 w-3 text-rose-300" />}
            </button>
          ))}
        </div>

        <p className="mt-5 px-1 text-[10px] font-semibold uppercase tracking-wider text-ink-500">
          Shelves
        </p>
        <div className="mt-2 space-y-1">
          {byChat.map((entry) => (
            <button
              key={entry.chat!.id}
              type="button"
              onClick={() => openChat(entry.chat!.id)}
              className="press flex w-full items-center gap-2.5 rounded-xl px-2 py-2 text-left hover:bg-white/6"
            >
              <Users className="h-3.5 w-3.5 text-ink-400" />
              <span className="min-w-0 flex-1 truncate text-xs text-ink-200">
                {entry.chat!.name}
              </span>
              <span className="text-[10px] tabular-nums text-ink-500">
                {entry.count}
              </span>
            </button>
          ))}
        </div>

        <p className="mt-5 px-1 text-[10px] font-semibold uppercase tracking-wider text-ink-500">
          Public download links
        </p>
        <div className="mt-2 space-y-1">
          {published.length === 0 && (
            <p className="px-2 py-2 text-[11px] leading-relaxed text-ink-600">
              Publish any asset (chain icon in the vault) to get a shareable
              /download link with a 5-second gate.
            </p>
          )}
          {published.slice(0, 5).map((file) => (
            <div
              key={file.id}
              className="flex items-center gap-2 rounded-xl px-2 py-2 hover:bg-white/6"
            >
              <Link2 className="h-3.5 w-3.5 shrink-0 text-rose-300" />
              <a
                href={`/download/${file.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="min-w-0 flex-1 truncate text-xs text-ink-200 hover:text-white"
              >
                {file.title}
              </a>
              <button
                type="button"
                onClick={() => void copyLink(file.slug)}
                aria-label="Copy public link"
                className="press rounded-lg bg-white/8 px-2 py-1 text-[10px] font-medium text-ink-300 hover:bg-white/16 hover:text-white"
              >
                Copy
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
