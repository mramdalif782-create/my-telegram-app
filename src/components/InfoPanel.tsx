"use client";

import { useMemo, useState } from "react";
import {
  BellOff,
  BellRing,
  Download,
  Link2,
  Pin,
  Search,
  Star,
  X,
} from "lucide-react";
import { Avatar, VerifiedBadge } from "@/components/Avatar";
import { MediaLightbox, type LightboxAsset } from "@/components/MediaLightbox";
import { useAppStore } from "@/store/useAppStore";
import { formatCount, formatBytes, timeAgo, type Message } from "@/lib/types";

export function InfoPanel() {
  const chat = useAppStore((s) => s.chats.find((c) => c.id === s.activeChatId));
  const messages = useAppStore((s) => s.messages);
  const users = useAppStore((s) => s.users);
  const me = useAppStore((s) => s.me);
  const setInfoOpen = useAppStore((s) => s.setInfoOpen);
  const toggleMute = useAppStore((s) => s.toggleMute);
  const pushToast = useAppStore((s) => s.pushToast);
  const openChat = useAppStore((s) => s.openChat);

  const [asset, setAsset] = useState<LightboxAsset | null>(null);

  const chatMessages = useMemo(
    () => messages.filter((m) => m.chatId === chat?.id),
    [messages, chat?.id],
  );

  const sharedMedia = useMemo(
    () =>
      chatMessages.filter(
        (m) => m.kind === "photo" || m.kind === "video",
      ),
    [chatMessages],
  );

  if (!chat) return null;

  const other = users.find((u) => chat.handle === u.handle && u.id !== "me");
  const subject = chat.type === "dm" ? other : undefined;

  const exportChat = () => {
    const blob = new Blob([JSON.stringify({ chat, messages: chatMessages }, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${chat.handle || chat.id}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
    pushToast({ title: "Exported chat history", tone: "success" });
  };

  const toAsset = (m: Message): LightboxAsset => ({
    kind: m.kind === "text" ? "photo" : m.kind,
    url: m.mediaUrl,
    thumbUrl: m.thumbUrl || m.mediaUrl,
    fileName: m.fileName,
    fileSize: m.fileSize,
    durationSec: m.durationSec,
    caption: m.body,
  });

  return (
    <aside className="glass-deep flex h-full min-h-0 w-full flex-col rounded-3xl xl:w-[330px]">
      <header className="flex items-center gap-2 border-b border-white/8 px-4 py-3">
        <h2 className="text-sm font-semibold text-white">
          {chat.type === "channel" ? "Channel info" : "Chat info"}
        </h2>
        <button
          type="button"
          aria-label="Close info panel"
          onClick={() => setInfoOpen(false)}
          className="press ml-auto grid h-8 w-8 place-items-center rounded-xl text-ink-400 hover:bg-white/10 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </header>

      <div className="thin-scroll min-h-0 flex-1 overflow-y-auto px-4 py-5">
        <div className="flex flex-col items-center text-center">
          <Avatar
            name={chat.name}
            src={chat.avatarUrl}
            accent={chat.accent}
            size="xl"
            online={chat.type === "dm" && !chat.isMuted}
            glow
          />
          <h3 className="mt-3 flex items-center gap-1.5 text-base font-semibold text-white">
            {chat.name}
            {chat.isVerified && <VerifiedBadge />}
          </h3>
          <p className="text-xs text-ink-500">@{chat.handle || "private"}</p>
          <p className="mt-3 text-[12.5px] leading-relaxed text-ink-300">
            {chat.description || subject?.bio || "No description yet."}
          </p>
        </div>

        <div className="mt-5 grid grid-cols-3 gap-2">
          {[
            {
              label: chat.type === "channel" ? "Subs" : "Messages",
              value:
                chat.type === "channel"
                  ? formatCount(chat.memberCount)
                  : `${chatMessages.length}`,
            },
            { label: "Media", value: `${sharedMedia.length}` },
            {
              label: "Size",
              value: formatBytes(
                chatMessages.reduce((sum, m) => sum + m.fileSize, 0),
              ),
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-white/8 bg-white/5 px-3 py-2.5 text-center"
            >
              <p className="text-sm font-semibold text-white">{stat.value}</p>
              <p className="text-[10px] uppercase tracking-wide text-ink-500">
                {stat.label}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-5">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-500">
              Shared media
            </p>
            <span className="text-[10px] text-ink-600">
              {sharedMedia.length} items
            </span>
          </div>
          <div className="no-scrollbar mt-2 flex gap-2 overflow-x-auto pb-1">
            {sharedMedia.slice(0, 8).map((message) => (
              <button
                key={message.id}
                type="button"
                onClick={() => setAsset(toAsset(message))}
                className="press relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-white/8"
              >
                {message.thumbUrl || message.mediaUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={message.thumbUrl || message.mediaUrl}
                    alt={message.fileName}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="grid h-full place-items-center text-xs text-ink-500">
                    📄
                  </span>
                )}
                {message.kind === "video" && (
                  <span className="absolute inset-0 grid place-items-center bg-obsidian-950/30 text-[9px] font-semibold text-white">
                    ▶
                  </span>
                )}
              </button>
            ))}
            {sharedMedia.length === 0 && (
              <p className="text-[11px] text-ink-600">Nothing shared yet.</p>
            )}
          </div>
        </div>

        <div className="mt-5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-500">
            {chat.type === "dm" ? "About" : "Members"}
          </p>
          <div className="mt-2 space-y-1">
            {(chat.type === "dm"
              ? [subject ?? me]
              : users.slice(0, 5)
            ).map((user) => (
              <button
                key={user.id}
                type="button"
                onClick={() =>
                  pushToast({ title: user.name, description: user.role })
                }
                className="press flex w-full items-center gap-2.5 rounded-xl px-2 py-1.5 text-left hover:bg-white/6"
              >
                <Avatar
                  name={user.name}
                  src={user.avatarUrl}
                  accent={user.accent}
                  size="xs"
                  online={user.isOnline}
                />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-xs font-medium text-white">
                    {user.name}
                  </span>
                  <span className="block truncate text-[10px] text-ink-500">
                    {user.role}
                  </span>
                </span>
                {user.id === "me" && (
                  <span className="rounded-full bg-white/8 px-2 py-0.5 text-[9px] text-ink-300">
                    you
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5 space-y-1.5">
          {[
            {
              label: chat.isMuted ? "Unmute notifications" : "Mute notifications",
              icon: chat.isMuted ? BellRing : BellOff,
              run: () => toggleMute(chat.id),
            },
            {
              label: "Pin a banner message",
              icon: Pin,
              run: () =>
                pushToast({
                  title: "Hover any message → pin",
                  description: "Pinned messages surface in the banner",
                }),
            },
            { label: "Export chat history", icon: Download, run: exportChat },
            {
              label: "Copy invite link",
              icon: Link2,
              run: () => {
                void navigator.clipboard?.writeText(
                  `https://atelier.club/${chat.handle || chat.id}`,
                );
                pushToast({ title: "Invite link copied", tone: "success" });
              },
            },
            {
              label: "Search this chat",
              icon: Search,
              run: () => pushToast({ title: "Use the search icon in the header" }),
            },
          ].map((action) => {
            const Icon = action.icon;
            return (
              <button
                key={action.label}
                type="button"
                onClick={action.run}
                className="press flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-ink-200 hover:bg-white/8 hover:text-white"
              >
                <Icon className="h-4 w-4" />
                {action.label}
              </button>
            );
          })}
        </div>

        {chat.type === "saved" && (
          <button
            type="button"
            onClick={() => openChat("ch_atelier")}
            className="press mt-4 flex w-full items-center gap-2 rounded-2xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-sm font-medium text-rose-200"
          >
            <Star className="h-4 w-4" /> Jump to The Atelier feed
          </button>
        )}

        <p className="mt-5 text-center text-[10px] text-ink-600">
          Last activity {timeAgo(chat.lastMessageAt)}
        </p>
      </div>

      <MediaLightbox asset={asset} onClose={() => setAsset(null)} />
    </aside>
  );
}
