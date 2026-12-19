"use client";

import { useMemo, useRef, useState } from "react";
import {
  BellOff,
  CheckCheck,
  FileText,
  Film,
  Image as ImageIcon,
  Mic,
  Pin,
  Search,
  Users,
  X,
} from "lucide-react";
import { Avatar, UnreadBadge, VerifiedBadge } from "@/components/Avatar";
import { StoriesRail } from "@/components/StoriesRail";
import { useAppStore } from "@/store/useAppStore";
import {
  formatCount,
  timeAgo,
  type Chat,
  type Message,
  type TabKey,
} from "@/lib/types";

const TITLES: Record<TabKey, { title: string; subtitle: string }> = {
  chats: { title: "All Chats", subtitle: "Everything in one inbox" },
  channels: { title: "Channels", subtitle: "Creator feeds you follow" },
  direct: { title: "Direct Messages", subtitle: "1:1 conversations" },
  media: { title: "Media Vault", subtitle: "Photos, video, audio, docs" },
  saved: { title: "Saved Messages", subtitle: "Your personal cloud" },
  settings: { title: "Settings", subtitle: "Profile, theme, privacy" },
};

function previewOf(message: Message | undefined, ownName: string) {
  if (!message) return { icon: null, text: "No messages yet" };
  const icon =
    message.kind === "photo" ? (
      <ImageIcon className="h-3.5 w-3.5" />
    ) : message.kind === "video" ? (
      <Film className="h-3.5 w-3.5" />
    ) : message.kind === "audio" ? (
      <Mic className="h-3.5 w-3.5" />
    ) : message.kind === "document" ? (
      <FileText className="h-3.5 w-3.5" />
    ) : null;
  const prefix = message.senderId === "me" ? `You: ` : "";
  const text =
    message.body ||
    (message.kind === "photo"
      ? "Photo"
      : message.kind === "video"
        ? "Video"
        : message.kind === "audio"
          ? "Voice note"
          : message.kind === "document"
            ? message.fileName
            : "");
  return { icon, text: `${prefix}${text}`.trim() || "Attachment", ownName };
}

export function ChatList() {
  const chats = useAppStore((s) => s.chats);
  const messages = useAppStore((s) => s.messages);
  const media = useAppStore((s) => s.media);
  const activeChatId = useAppStore((s) => s.activeChatId);
  const activeTab = useAppStore((s) => s.activeTab);
  const query = useAppStore((s) => s.query);
  const setQuery = useAppStore((s) => s.setQuery);
  const openChat = useAppStore((s) => s.openChat);
  const setTab = useAppStore((s) => s.setTab);
  const setUploadOpen = useAppStore((s) => s.setUploadOpen);
  const me = useAppStore((s) => s.me);

  const [searchOpen, setSearchOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return chats
      .filter((chat) => {
        if (activeTab === "channels") return chat.type === "channel";
        if (activeTab === "direct") return chat.type === "dm";
        if (activeTab === "saved") return chat.type === "saved";
        if (activeTab === "media" || activeTab === "settings") return false;
        return true;
      })
      .filter((chat) => {
        if (!needle) return true;
        return (
          chat.name.toLowerCase().includes(needle) ||
          chat.handle.toLowerCase().includes(needle) ||
          chat.description.toLowerCase().includes(needle)
        );
      })
      .sort((a, b) => {
        if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
        return (
          new Date(b.lastMessageAt).getTime() - new Date(a.lastMessageAt).getTime()
        );
      });
  }, [chats, activeTab, query]);

  const lastByChat = useMemo(() => {
    const map = new Map<string, Message>();
    for (const message of messages) {
      const existing = map.get(message.chatId);
      if (
        !existing ||
        new Date(message.createdAt).getTime() >= new Date(existing.createdAt).getTime()
      ) {
        map.set(message.chatId, message);
      }
    }
    return map;
  }, [messages]);

  const favorites = useMemo(
    () => media.filter((m) => m.isFavorite).slice(0, 4),
    [media],
  );

  const totalUnread = chats.reduce((sum, chat) => sum + chat.unreadCount, 0);

  return (
    <div className="flex h-full min-h-0 flex-col">
      <header className="flex items-center gap-2 border-b border-white/8 px-4 pb-3 pt-4">
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-[19px] font-semibold tracking-tight text-white">
            {TITLES[activeTab].title}
          </h1>
          <p className="truncate text-[11px] text-ink-500">
            {TITLES[activeTab].subtitle}
            {totalUnread > 0 && activeTab === "chats" ? ` · ${totalUnread} unread` : ""}
          </p>
        </div>
        <button
          type="button"
          aria-label="Search chats"
          onClick={() => {
            setSearchOpen((open) => !open);
            setTimeout(() => inputRef.current?.focus(), 40);
          }}
          className={`press grid h-9 w-9 place-items-center rounded-xl text-ink-300 hover:bg-white/8 hover:text-white ${
            searchOpen ? "bg-white/10 text-white" : ""
          }`}
        >
          {searchOpen ? <X className="h-4 w-4" /> : <Search className="h-4 w-4" />}
        </button>
        <button
          type="button"
          aria-label="New upload"
          onClick={() => setUploadOpen(true)}
          className="press grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-rose-400/25 to-violet-500/25 text-rose-100 ring-1 ring-white/10 hover:brightness-110"
        >
          <ImageIcon className="h-4 w-4" />
        </button>
      </header>

      {searchOpen && (
        <div className="px-3 pb-2">
          <div className="flex items-center gap-2 rounded-2xl border border-white/8 bg-white/6 px-3 py-2">
            <Search className="h-4 w-4 text-ink-500" />
            <input
              ref={inputRef}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search chats, channels, files…"
              className="w-full bg-transparent text-sm text-white placeholder:text-ink-500"
            />
          </div>
        </div>
      )}

      {(activeTab === "chats" || activeTab === "channels" || activeTab === "direct") && (
        <div className="border-b border-white/8">
          <StoriesRail />
        </div>
      )}

      <div className="thin-scroll min-h-0 flex-1 overflow-y-auto px-2 pb-4">
        {filtered.length === 0 && (
          <div className="mt-10 px-4 text-center">
            <p className="text-sm font-medium text-ink-300">Nothing here yet</p>
            <p className="mt-1 text-xs text-ink-500">
              {activeTab === "media" || activeTab === "settings"
                ? "Open the Media or Settings workspace"
                : "Try a different search or start a new thread."}
            </p>
          </div>
        )}

        {filtered.map((chat) => (
          <ChatRow
            key={chat.id}
            chat={chat}
            last={lastByChat.get(chat.id)}
            active={chat.id === activeChatId}
            onOpen={() => openChat(chat.id)}
          />
        ))}

        {activeTab === "saved" && favorites.length > 0 && (
          <div className="mt-4 px-1">
            <p className="px-2 pb-2 text-[10px] font-semibold uppercase tracking-wider text-ink-500">
              Favourites from the vault
            </p>
            <div className="grid grid-cols-4 gap-2">
              {favorites.map((asset) => (
                <button
                  key={asset.id}
                  type="button"
                  onClick={() => setTab("media")}
                  className="press relative aspect-square overflow-hidden rounded-xl border border-white/8 bg-white/5"
                >
                  {asset.thumbUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={asset.thumbUrl}
                      alt={asset.fileName}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="grid h-full place-items-center text-lg">📄</span>
                  )}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="border-t border-white/8 px-3 py-3">
        <button
          type="button"
          onClick={() => openChat("ch_atelier")}
          className="press flex w-full items-center gap-3 rounded-2xl border border-white/8 bg-gradient-to-r from-rose-500/12 to-violet-500/12 px-3 py-2.5 text-left hover:border-rose-400/40"
        >
          <Avatar name={me?.name ?? "You"} src={me?.avatarUrl} accent="rose" size="sm" online />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold text-white">
              {me?.name ?? "You"}
            </span>
            <span className="block truncate text-[11px] text-ink-500">
              {formatCount(me?.followers ?? 0)} following your work
            </span>
          </span>
          <Users className="h-4 w-4 text-ink-500" />
        </button>
      </div>
    </div>
  );
}

function ChatRow({
  chat,
  last,
  active,
  onOpen,
}: {
  chat: Chat;
  last?: Message;
  active: boolean;
  onOpen: () => void;
}) {
  const preview = previewOf(last, chat.name);
  const isSaved = chat.type === "saved";

  return (
    <button
      type="button"
      onClick={onOpen}
      className={`press group relative flex w-full items-center gap-3 rounded-2xl px-2.5 py-2.5 text-left ${
        active
          ? "bg-gradient-to-r from-rose-500/18 to-violet-500/12 ring-1 ring-rose-400/25"
          : "hover:bg-white/6"
      }`}
    >
      {chat.type === "channel" ? (
        <div className="relative shrink-0">
          <Avatar
            name={chat.name}
            src={chat.avatarUrl}
            accent={chat.accent}
            size="md"
          />
          <span className="absolute -bottom-1 -right-1 grid h-5 w-5 place-items-center rounded-full border-2 border-obsidian-900 bg-gradient-to-br from-rose-400 to-violet-500">
            <Users className="h-2.5 w-2.5 text-white" />
          </span>
        </div>
      ) : (
        <Avatar
          name={chat.name}
          src={chat.avatarUrl}
          accent={chat.accent}
          size="md"
          online={chat.type === "dm" && !chat.isMuted}
        />
      )}

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <span className="truncate text-sm font-semibold text-white">{chat.name}</span>
          {chat.isVerified && <VerifiedBadge className="h-3.5 w-3.5" />}
          {chat.isMuted && <BellOff className="h-3 w-3 text-ink-500" />}
          <span className="ml-auto shrink-0 text-[10px] font-medium tabular-nums text-ink-500">
            {timeAgo(last?.createdAt ?? chat.lastMessageAt)}
          </span>
        </div>
        <div className="mt-0.5 flex items-center gap-1.5">
          <span className="text-ink-500">{preview.icon}</span>
          <span className="truncate text-xs text-ink-300">{preview.text}</span>
          <span className="ml-auto flex shrink-0 items-center gap-1.5">
            {chat.isPinned && <Pin className="h-3 w-3 text-rose-300/80" />}
            {chat.type === "channel" && (
              <span className="hidden text-[10px] text-ink-500 sm:inline">
                {formatCount(chat.memberCount)}
              </span>
            )}
            {chat.unreadCount > 0 ? (
              <UnreadBadge count={chat.unreadCount} muted={chat.isMuted} />
            ) : last && last.senderId === "me" ? (
              <CheckCheck className="h-3.5 w-3.5 text-sky-300" />
            ) : null}
          </span>
        </div>
      </div>

      {isSaved && (
        <span className="absolute right-2.5 top-2.5 text-[10px] text-ink-500">cloud</span>
      )}
    </button>
  );
}
