"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowLeft,
  BellOff,
  BellRing,
  Download,
  Info,
  MoreVertical,
  Pin,
  PinOff,
  Search,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { Avatar, IconButton, VerifiedBadge } from "@/components/Avatar";
import { Composer } from "@/components/Composer";
import { MediaLightbox, type LightboxAsset } from "@/components/MediaLightbox";
import { MessageItem } from "@/components/MessageItem";
import { useAppStore } from "@/store/useAppStore";
import {
  formatCount,
  formatDayLabel,
  timeAgo,
  type Message,
} from "@/lib/types";

export function ChatWindow() {
  const chat = useAppStore((s) =>
    s.chats.find((c) => c.id === s.activeChatId),
  );
  const chats = useAppStore((s) => s.chats);
  const messages = useAppStore((s) => s.messages);
  const users = useAppStore((s) => s.users);
  const me = useAppStore((s) => s.me);
  const toggleReaction = useAppStore((s) => s.toggleReaction);
  const togglePinMessage = useAppStore((s) => s.togglePinMessage);
  const setPinnedBanner = useAppStore((s) => s.setPinnedBanner);
  const toggleMute = useAppStore((s) => s.toggleMute);
  const setInfoOpen = useAppStore((s) => s.setInfoOpen);
  const infoOpen = useAppStore((s) => s.infoOpen);
  const pushToast = useAppStore((s) => s.pushToast);
  const setMobileView = useAppStore((s) => s.setMobileView);

  const [asset, setAsset] = useState<LightboxAsset | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [chatQuery, setChatQuery] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [bannerEditing, setBannerEditing] = useState(false);
  const [bannerDraft, setBannerDraft] = useState("");
  const [showJump, setShowJump] = useState(false);
  const [typing, setTyping] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const chatMessages = useMemo(
    () =>
      messages
        .filter((m) => m.chatId === chat?.id)
        .sort(
          (a, b) =>
            new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
        ),
    [messages, chat?.id],
  );

  const visible = useMemo(() => {
    const needle = chatQuery.trim().toLowerCase();
    if (!needle) return chatMessages;
    return chatMessages.filter(
      (m) =>
        m.body.toLowerCase().includes(needle) ||
        m.fileName.toLowerCase().includes(needle),
    );
  }, [chatMessages, chatQuery]);

  const pinnedMessage = useMemo(
    () => chatMessages.filter((m) => m.isPinned).at(-1),
    [chatMessages],
  );

  const scrollToBottom = (smooth = true) => {
    const node = scrollRef.current;
    if (!node) return;
    node.scrollTo({ top: node.scrollHeight, behavior: smooth ? "smooth" : "auto" });
  };

  const [lastChatId, setLastChatId] = useState<string | undefined>(undefined);
  if ((chat?.id ?? "") !== (lastChatId ?? "")) {
    setLastChatId(chat?.id);
    setSearchOpen(false);
    setChatQuery("");
    setBannerEditing(false);
  }

  useEffect(() => {
    scrollToBottom(false);
  }, [chat?.id]);

  useEffect(() => {
    const node = scrollRef.current;
    if (!node) return;
    const nearBottom = node.scrollHeight - node.scrollTop - node.clientHeight < 220;
    if (nearBottom) scrollToBottom();
  }, [chatMessages.length]);

  useEffect(() => {
    const node = scrollRef.current;
    if (!node) return;
    const onScroll = () =>
      setShowJump(
        node.scrollHeight - node.scrollTop - node.clientHeight > 420,
      );
    node.addEventListener("scroll", onScroll);
    return () => node.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!chat || chat.type === "channel" || chat.type === "saved") {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setTyping(null);
      return;
    }
    const other = users.find(
      (u) => chat.handle === u.handle && u.id !== "me",
    );
    if (!other) {
      setTyping(null);
      return;
    }
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const loop = () => {
      timer = setTimeout(() => {
        if (cancelled) return;
        setTyping(other.name.split(" ")[0]);
        timer = setTimeout(() => {
          if (cancelled) return;
          setTyping(null);
          loop();
        }, 2600);
      }, 5200);
    };
    loop();
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [chat, users]);

  const grouped = useMemo(() => {
    const blocks: { label: string; items: Message[] }[] = [];
    for (const message of visible) {
      const label = formatDayLabel(message.createdAt);
      const last = blocks.at(-1);
      if (last && last.label === label) last.items.push(message);
      else blocks.push({ label, items: [message] });
    }
    return blocks;
  }, [visible]);

  if (!chat) {
    return (
      <div className="grid h-full place-items-center px-6 text-center">
        <div>
          <p className="text-lg font-semibold text-white">Select a conversation</p>
          <p className="mt-1 text-sm text-ink-500">
            Pick a chat, channel, or your saved messages to continue.
          </p>
        </div>
      </div>
    );
  }

  const isOwn = (id: string) => id === "me";
  const banner = pinnedMessage?.body || chat.pinnedMessage;
  const subtitle =
    chat.type === "channel"
      ? `${formatCount(chat.memberCount)} members · ${formatCount(
          Math.round(chat.memberCount * 0.86),
        )} online`
      : chat.type === "group"
        ? `${chat.memberCount} members, ${users.length + 1} creators`
        : chat.type === "saved"
          ? "Private cloud · only you"
          : `${chat.description}`;

  const exportChat = () => {
    const blob = new Blob([JSON.stringify({ chat, messages: chatMessages }, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${chat.handle || chat.id}-export.json`;
    anchor.click();
    URL.revokeObjectURL(url);
    pushToast({ title: "Chat exported", description: "JSON file downloaded", tone: "success" });
    setMenuOpen(false);
  };

  return (
    <div className="relative flex h-full min-h-0 flex-col">
      <header className="flex items-center gap-3 border-b border-white/8 px-3 py-2.5 sm:px-4">
        <button
          type="button"
          aria-label="Back to chats"
          onClick={() => setMobileView("list")}
          className="press grid h-9 w-9 place-items-center rounded-xl text-ink-300 hover:bg-white/8 hover:text-white lg:hidden"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>

        <button
          type="button"
          onClick={() => setInfoOpen(true)}
          className="press flex min-w-0 items-center gap-3 text-left"
        >
          <Avatar
            name={chat.name}
            src={chat.avatarUrl}
            accent={chat.accent}
            size="md"
            online={chat.type === "dm" && !chat.isMuted}
            glow
          />
          <span className="min-w-0">
            <span className="flex items-center gap-1.5">
              <span className="truncate text-[15px] font-semibold text-white">
                {chat.name}
              </span>
              {chat.isVerified && <VerifiedBadge />}
            </span>
            <span className="mt-0.5 flex items-center gap-1.5 truncate text-[11.5px] text-ink-500">
              {chat.type === "channel" || chat.type === "group" ? (
                <Users className="h-3 w-3" />
              ) : null}
              {typing ? (
                <span className="text-rose-300">{typing} is typing…</span>
              ) : (
                <span className="truncate">{subtitle}</span>
              )}
            </span>
          </span>
        </button>

        <div className="ml-auto flex items-center gap-0.5">
          <IconButton
            label="Search in chat"
            active={searchOpen}
            onClick={() => {
              setSearchOpen((o) => !o);
              setChatQuery("");
            }}
          >
            <Search className="h-4.5 w-4.5" />
          </IconButton>
          <IconButton
            label={chat.isMuted ? "Unmute" : "Mute"}
            onClick={() => {
              toggleMute(chat.id);
              pushToast({
                title: chat.isMuted ? "Notifications on" : "Chat muted",
                tone: "success",
              });
            }}
          >
            {chat.isMuted ? <BellOff className="h-4.5 w-4.5" /> : <BellRing className="h-4.5 w-4.5" />}
          </IconButton>
          <IconButton
            label="Chat info"
            active={infoOpen}
            onClick={() => setInfoOpen(!infoOpen)}
            className="hidden xl:grid"
          >
            <Info className="h-4.5 w-4.5" />
          </IconButton>
          <div className="relative">
            <IconButton label="More" onClick={() => setMenuOpen((o) => !o)}>
              <MoreVertical className="h-4.5 w-4.5" />
            </IconButton>
            <AnimatePresence>
              {menuOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.98 }}
                  transition={{ duration: 0.15 }}
                  className="glass-deep absolute right-0 top-[calc(100%+8px)] z-40 w-56 overflow-hidden rounded-2xl p-1.5 shadow-[0_40px_90px_-30px_rgba(0,0,0,0.95)]"
                >
                  {[
                    { label: "Pin banner", icon: Pin, run: () => setBannerEditing(true) },
                    {
                      label: "Export chat (.json)",
                      icon: Download,
                      run: exportChat,
                    },
                    {
                      label: "Clear messages",
                      icon: Trash2,
                      run: () => {
                        setMenuOpen(false);
                        pushToast({
                          title: "Local view cleared",
                          description: "Messages stay in your cloud",
                        });
                      },
                    },
                  ].map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.label}
                        type="button"
                        onClick={() => {
                          item.run();
                          setMenuOpen(false);
                        }}
                        className="press flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-sm text-ink-200 hover:bg-white/10 hover:text-white"
                      >
                        <Icon className="h-4 w-4" />
                        {item.label}
                      </button>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-b border-white/8"
          >
            <div className="flex items-center gap-2 px-3 py-2.5 sm:px-4">
              <Search className="h-4 w-4 text-ink-500" />
              <input
                autoFocus
                value={chatQuery}
                onChange={(event) => setChatQuery(event.target.value)}
                placeholder={`Search in ${chat.name}`}
                className="w-full bg-transparent text-sm text-white placeholder:text-ink-500"
              />
              <span className="shrink-0 text-[11px] text-ink-500">
                {chatQuery
                  ? `${visible.length} match${visible.length === 1 ? "" : "es"}`
                  : `${chatMessages.length} messages`}
              </span>
              <IconButton label="Close search" onClick={() => setSearchOpen(false)}>
                <X className="h-4 w-4" />
              </IconButton>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {banner && !searchOpen && (
        <div className="border-b border-white/8 bg-white/4 px-3 py-2 sm:px-4">
          <div className="flex items-start gap-2.5">
            <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-gradient-to-br from-rose-400/25 to-violet-500/25 text-rose-100">
              <Pin className="h-3.5 w-3.5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-rose-200/80">
                {pinnedMessage ? `Pinned by ${pinnedMessage.senderId === "me" ? "you" : "admin"}` : "Pinned message"}
              </p>
              {bannerEditing ? (
                <div className="mt-1 flex items-center gap-2">
                  <input
                    autoFocus
                    value={bannerDraft}
                    onChange={(event) => setBannerDraft(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        setPinnedBanner(chat.id, bannerDraft);
                        setBannerEditing(false);
                        pushToast({ title: "Banner updated", tone: "success" });
                      }
                    }}
                    className="w-full rounded-lg border border-white/10 bg-white/8 px-2.5 py-1.5 text-xs text-white"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setPinnedBanner(chat.id, bannerDraft);
                      setBannerEditing(false);
                    }}
                    className="press rounded-lg bg-gradient-to-r from-rose-400 to-violet-500 px-2.5 py-1.5 text-xs font-semibold text-white"
                  >
                    Save
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setBannerDraft(banner);
                    setBannerEditing(true);
                  }}
                  className="block w-full truncate text-left text-xs text-ink-200 hover:text-white"
                >
                  {banner}
                </button>
              )}
            </div>
            <button
              type="button"
              aria-label="Dismiss banner"
              onClick={() => {
                setPinnedBanner(chat.id, "");
                if (pinnedMessage) togglePinMessage(pinnedMessage.id);
              }}
              className="press mt-0.5 grid h-6 w-6 place-items-center rounded-lg text-ink-500 hover:bg-white/10 hover:text-white"
            >
              <PinOff className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      <div
        ref={scrollRef}
        className="thin-scroll relative min-h-0 flex-1 overflow-y-auto py-3"
      >
        <div className="pointer-events-none sticky top-0 z-10 flex justify-center">
          <span className="pointer-events-auto rounded-full border border-white/8 bg-obsidian-800/85 px-3 py-1 text-[10px] font-medium text-ink-300 backdrop-blur">
            {chat.type === "saved"
              ? "Messages here are only visible to you"
              : `${formatCount(chat.memberCount || users.length + 1)} ${
                  chat.type === "channel" ? "subscribers" : "members"
                } · encrypted in transit`}
          </span>
        </div>

        {grouped.map((block) => (
          <div key={block.label}>
            <div className="my-3 flex justify-center">
              <span className="rounded-full bg-white/8 px-3 py-1 text-[10.5px] font-semibold text-ink-300">
                {block.label}
              </span>
            </div>
            {block.items.map((message, index) => {
              const sender =
                users.find((u) => u.id === message.senderId) ??
                (message.senderId === "me" ? me : undefined) ??
                me;
              const previous = block.items[index - 1];
              const sameSender = previous && previous.senderId === message.senderId;
              const closeInTime =
                previous &&
                new Date(message.createdAt).getTime() -
                  new Date(previous.createdAt).getTime() <
                  5 * 60 * 1000;
              return (
                <MessageItem
                  key={message.id}
                  message={message}
                  sender={sender}
                  chat={chat}
                  isOwn={isOwn(message.senderId)}
                  showAvatar={!sameSender || !closeInTime}
                  showName={
                    (chat.type === "channel" || chat.type === "group") &&
                    (!sameSender || !closeInTime)
                  }
                  onReact={(emoji) => toggleReaction(message.id, emoji)}
                  onOpenMedia={setAsset}
                  onPin={() => togglePinMessage(message.id)}
                  onCopy={() => {
                    void navigator.clipboard?.writeText(message.body);
                    pushToast({ title: "Copied to clipboard", tone: "success" });
                  }}
                  onOpenProfile={() =>
                    pushToast({ title: sender.name, description: sender.role })
                  }
                />
              );
            })}
          </div>
        ))}

        <AnimatePresence>
          {typing && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mt-3 flex items-center gap-2 px-4"
            >
              <Avatar
                name={typing}
                accent={chat.accent}
                size="xs"
                src={users.find((u) => u.name.startsWith(typing))?.avatarUrl}
              />
              <span className="bubble-in flex items-center gap-1 rounded-full px-3 py-2">
                {[0, 1, 2].map((i) => (
                  <span
                    key={i}
                    className="h-1.5 w-1.5 rounded-full bg-ink-300 animate-bar"
                    style={{ animationDelay: `${i * 0.15}s` }}
                  />
                ))}
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        {visible.length === 0 && (
          <div className="mt-16 text-center">
            <p className="text-sm font-medium text-ink-300">No matching messages</p>
            <p className="mt-1 text-xs text-ink-500">Try a different keyword.</p>
          </div>
        )}
      </div>

      <AnimatePresence>
        {showJump && (
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            onClick={() => scrollToBottom()}
            className="press absolute bottom-32 right-5 z-20 grid h-11 w-11 place-items-center rounded-full border border-white/10 bg-obsidian-800/90 text-white shadow-xl backdrop-blur hover:bg-obsidian-700"
            aria-label="Jump to latest"
          >
            <ArrowDown className="h-5 w-5" />
          </motion.button>
        )}
      </AnimatePresence>

      <Composer chat={chat} />

      <MediaLightbox asset={asset} onClose={() => setAsset(null)} />
    </div>
  );
}
