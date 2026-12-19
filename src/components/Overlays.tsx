"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  CheckCircle2,
  FileText,
  Hash,
  Search,
  Sparkles,
  UserRound,
  X,
  XCircle,
} from "lucide-react";
import { Avatar, VerifiedBadge } from "@/components/Avatar";
import { MediaLightbox, type LightboxAsset } from "@/components/MediaLightbox";
import { useAppStore } from "@/store/useAppStore";
import { formatBytes, formatCount } from "@/lib/types";

export function SearchOverlay({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const chats = useAppStore((s) => s.chats);
  const users = useAppStore((s) => s.users);
  const media = useAppStore((s) => s.media);
  const openChat = useAppStore((s) => s.openChat);
  const setMobileView = useAppStore((s) => s.setMobileView);
  const pushToast = useAppStore((s) => s.pushToast);

  const [query, setQuery] = useState("");
  const [asset, setAsset] = useState<LightboxAsset | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) setQuery("");
  }

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  const needle = query.trim().toLowerCase();

  const chatHits = useMemo(() => {
    if (!needle) return chats.slice(0, 5);
    return chats
      .filter(
        (chat) =>
          chat.name.toLowerCase().includes(needle) ||
          chat.handle.toLowerCase().includes(needle) ||
          chat.description.toLowerCase().includes(needle),
      )
      .slice(0, 6);
  }, [chats, needle]);

  const userHits = useMemo(() => {
    if (!needle) return users.slice(0, 4);
    return users
      .filter(
        (user) =>
          user.name.toLowerCase().includes(needle) ||
          user.handle.toLowerCase().includes(needle) ||
          user.role.toLowerCase().includes(needle),
      )
      .slice(0, 4);
  }, [users, needle]);

  const mediaHits = useMemo(() => {
    if (!needle) return media.slice(0, 4);
    return media
      .filter(
        (item) =>
          item.fileName.toLowerCase().includes(needle) ||
          item.caption.toLowerCase().includes(needle),
      )
      .slice(0, 6);
  }, [media, needle]);

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-85 grid place-items-start justify-center bg-obsidian-950/70 p-3 pt-[8vh] backdrop-blur-md sm:p-6 sm:pt-[12vh]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          >
            <motion.div
              initial={{ y: -18, opacity: 0, scale: 0.98 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: -12, opacity: 0, scale: 0.99 }}
              transition={{ type: "spring", stiffness: 340, damping: 30 }}
              onClick={(event) => event.stopPropagation()}
              className="glass-deep w-full max-w-2xl overflow-hidden rounded-3xl shadow-[0_60px_140px_-40px_rgba(0,0,0,0.95)]"
            >
              <div className="flex items-center gap-3 border-b border-white/8 px-4 py-3.5">
                <Search className="h-5 w-5 text-rose-300" />
                <input
                  ref={inputRef}
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Escape") onClose();
                    if (event.key === "Enter" && chatHits[0]) {
                      openChat(chatHits[0].id);
                      setMobileView("chat");
                      onClose();
                    }
                  }}
                  placeholder="Search chats, channels, people and files…"
                  className="w-full bg-transparent text-[15px] text-white placeholder:text-ink-500"
                />
                <kbd className="hidden rounded-lg border border-white/10 bg-white/6 px-2 py-1 text-[10px] text-ink-500 sm:block">
                  ESC
                </kbd>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close search"
                  className="press grid h-8 w-8 place-items-center rounded-xl bg-white/8 text-ink-300 hover:bg-white/16 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="thin-scroll max-h-[62vh] overflow-y-auto p-3">
                {chatHits.length > 0 && (
                  <Section title="Chats & channels" icon={Hash}>
                    {chatHits.map((chat) => (
                      <button
                        key={chat.id}
                        type="button"
                        onClick={() => {
                          openChat(chat.id);
                          setMobileView("chat");
                          onClose();
                        }}
                        className="press flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left hover:bg-white/8"
                      >
                        <Avatar
                          name={chat.name}
                          src={chat.avatarUrl}
                          accent={chat.accent}
                          size="sm"
                        />
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center gap-1.5">
                            <span className="truncate text-sm font-medium text-white">
                              {chat.name}
                            </span>
                            {chat.isVerified && <VerifiedBadge className="h-3.5 w-3.5" />}
                          </span>
                          <span className="block truncate text-[11px] text-ink-500">
                            @{chat.handle} ·{" "}
                            {chat.type === "channel"
                              ? `${formatCount(chat.memberCount)} members`
                              : chat.description}
                          </span>
                        </span>
                      </button>
                    ))}
                  </Section>
                )}

                {userHits.length > 0 && (
                  <Section title="People" icon={UserRound}>
                    {userHits.map((user) => (
                      <button
                        key={user.id}
                        type="button"
                        onClick={() => {
                          pushToast({
                            title: user.name,
                            description: user.role,
                          });
                          onClose();
                        }}
                        className="press flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left hover:bg-white/8"
                      >
                        <Avatar
                          name={user.name}
                          src={user.avatarUrl}
                          accent={user.accent}
                          size="sm"
                          online={user.isOnline}
                        />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-medium text-white">
                            {user.name}
                          </span>
                          <span className="block truncate text-[11px] text-ink-500">
                            {user.role} · {formatCount(user.followers)} followers
                          </span>
                        </span>
                      </button>
                    ))}
                  </Section>
                )}

                {mediaHits.length > 0 && (
                  <Section title="Vault files" icon={FileText}>
                    {mediaHits.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() =>
                          setAsset({ ...item, thumbUrl: item.thumbUrl || item.url })
                        }
                        className="press flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left hover:bg-white/8"
                      >
                        <span className="h-10 w-10 shrink-0 overflow-hidden rounded-xl border border-white/8 bg-obsidian-950/60">
                          {item.thumbUrl || item.url ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={item.thumbUrl || item.url}
                              alt={item.fileName}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <span className="grid h-full place-items-center text-xs">
                              📄
                            </span>
                          )}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-medium text-white">
                            {item.fileName}
                          </span>
                          <span className="block truncate text-[11px] text-ink-500">
                            {item.kind} · {formatBytes(item.fileSize)} ·{" "}
                            {item.caption || "no caption"}
                          </span>
                        </span>
                      </button>
                    ))}
                  </Section>
                )}

                {needle &&
                  chatHits.length === 0 &&
                  userHits.length === 0 &&
                  mediaHits.length === 0 && (
                    <div className="px-3 py-10 text-center">
                      <Sparkles className="mx-auto h-6 w-6 text-ink-600" />
                      <p className="mt-3 text-sm font-medium text-ink-300">
                        No results for “{query}”
                      </p>
                      <p className="mt-1 text-xs text-ink-500">
                        Try a creator name, a channel, or a file like “pdf”.
                      </p>
                    </div>
                  )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      <MediaLightbox asset={asset} onClose={() => setAsset(null)} />
    </>
  );
}

function Section({
  title,
  icon: Icon,
  children,
}: {
  title: string;
  icon: typeof Hash;
  children: React.ReactNode;
}) {
  return (
    <div className="mb-3">
      <p className="flex items-center gap-2 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-ink-500">
        <Icon className="h-3 w-3" /> {title}
      </p>
      {children}
    </div>
  );
}

export function Toasts() {
  const toasts = useAppStore((s) => s.toasts);
  const dismiss = useAppStore((s) => s.dismissToast);

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-24 z-90 flex flex-col items-center gap-2 px-4 sm:bottom-6">
      <AnimatePresence>
        {toasts.map((toast) => {
          const Icon =
            toast.tone === "error"
              ? XCircle
              : toast.tone === "success"
                ? CheckCircle2
                : Sparkles;
          return (
            <motion.div
              key={toast.id}
              layout
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.97 }}
              transition={{ type: "spring", stiffness: 380, damping: 30 }}
              className="glass-deep pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-2xl px-4 py-3 shadow-[0_30px_70px_-30px_rgba(0,0,0,0.95)]"
            >
              <Icon
                className={`mt-0.5 h-4 w-4 shrink-0 ${
                  toast.tone === "error"
                    ? "text-rose-400"
                    : toast.tone === "success"
                      ? "text-emerald-400"
                      : "text-rose-300"
                }`}
              />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-white">{toast.title}</p>
                {toast.description && (
                  <p className="mt-0.5 text-[11.5px] text-ink-500">
                    {toast.description}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => dismiss(toast.id)}
                aria-label="Dismiss"
                className="press grid h-6 w-6 shrink-0 place-items-center rounded-lg text-ink-500 hover:bg-white/10 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
