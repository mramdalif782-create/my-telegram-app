"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useMemo, useState } from "react";
import {
  Check,
  CheckCheck,
  Copy,
  Download,
  Eye,
  FileText,
  Pin,
  Play,
  SmilePlus,
} from "lucide-react";
import { Avatar, VerifiedBadge } from "@/components/Avatar";
import type { LightboxAsset } from "@/components/MediaLightbox";
import type { UiMessage } from "@/store/useAppStore";
import {
  ACCENTS,
  durationLabel,
  formatBytes,
  formatClock,
  formatCount,
  type Chat,
  type User,
} from "@/lib/types";

const QUICK = ["❤️", "🔥", "😍", "👏", "💜", "😂"];

function useWaveform(seed: string, bars = 32) {
  return useMemo(() => {
    let hash = 0;
    for (let i = 0; i < seed.length; i += 1) {
      hash = (hash * 31 + seed.charCodeAt(i)) % 100000;
    }
    return Array.from({ length: bars }, (_, i) => {
      const v = Math.abs(Math.sin(hash * 0.013 + i * 1.31));
      return 0.22 + v * 0.78;
    });
  }, [seed, bars]);
}

function AudioBubble({ message, isOwn }: { message: UiMessage; isOwn: boolean }) {
  const bars = useWaveform(message.id);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const total = message.durationSec || 30;

  return (
    <div className="flex w-full max-w-[300px] items-center gap-3">
      <button
        type="button"
        aria-label={playing ? "Pause voice note" : "Play voice note"}
        onClick={() => setPlaying((p) => !p)}
        className={`press grid h-10 w-10 shrink-0 place-items-center rounded-full ${
          isOwn
            ? "bg-white/20 text-white"
            : "bg-gradient-to-br from-rose-400 to-violet-500 text-white"
        }`}
      >
        <Play className="ml-0.5 h-4 w-4" fill="currentColor" />
      </button>
      <div className="min-w-0 flex-1">
        <div className="flex h-8 items-center gap-[2px]">
          {bars.map((value, i) => {
            const filled = i / bars.length <= progress;
            return (
              <span
                key={i}
                className={`w-[2.5px] rounded-full transition-all duration-150 ${
                  filled
                    ? "bg-gradient-to-t from-rose-400 to-violet-400"
                    : isOwn
                      ? "bg-white/35"
                      : "bg-white/25"
                }`}
                style={{ height: `${value * 100}%` }}
              />
            );
          })}
        </div>
        <span className="mt-1 block text-[10px] tabular-nums text-ink-500">
          {playing ? durationLabel(Math.round(total * progress)) : durationLabel(total)}
        </span>
      </div>
    </div>
  );
}

function DocumentBubble({
  message,
  isOwn,
  onOpen,
}: {
  message: UiMessage;
  isOwn: boolean;
  onOpen: (asset: LightboxAsset) => void;
}) {
  return (
    <button
      type="button"
      onClick={() =>
        onOpen({
          kind: "document",
          url: message.mediaUrl,
          thumbUrl: message.thumbUrl,
          fileName: message.fileName,
          fileSize: message.fileSize,
          caption: message.body,
        })
      }
      className={`press flex w-[min(100%,320px)] items-center gap-3 rounded-2xl border p-3 text-left ${
        isOwn
          ? "border-white/15 bg-white/10 hover:bg-white/16"
          : "border-white/8 bg-white/6 hover:bg-white/12"
      }`}
    >
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-rose-400/35 to-violet-500/35 text-rose-100">
        <FileText className="h-5 w-5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-medium text-white">
          {message.fileName || "Document"}
        </span>
        <span className="mt-0.5 block text-[11px] uppercase tracking-wide text-ink-500">
          {formatBytes(message.fileSize)} · PDF
        </span>
      </span>
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/10 text-ink-200">
        <Download className="h-4 w-4" />
      </span>
    </button>
  );
}

export function MessageItem({
  message,
  sender,
  chat,
  isOwn,
  showAvatar,
  showName,
  onReact,
  onOpenMedia,
  onPin,
  onCopy,
  onOpenProfile,
}: {
  message: UiMessage;
  sender: User;
  chat: Chat;
  isOwn: boolean;
  showAvatar: boolean;
  showName: boolean;
  onReact: (emoji: string) => void;
  onOpenMedia: (asset: LightboxAsset) => void;
  onPin: () => void;
  onCopy: () => void;
  onOpenProfile: (userId: string) => void;
}) {
  const [hovered, setHovered] = useState(false);
  const palette = ACCENTS[sender.accent];
  const isBroadcast = chat.type === "channel";
  const showMedia = message.kind !== "text" && message.kind !== "audio" && message.kind !== "document";

  const mediaAsset: LightboxAsset = {
    kind: message.kind === "text" ? "photo" : message.kind,
    url: message.mediaUrl,
    thumbUrl: message.thumbUrl || message.mediaUrl,
    fileName: message.fileName,
    fileSize: message.fileSize,
    durationSec: message.durationSec,
    caption: message.body,
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`group flex w-full gap-2 px-3 ${isOwn ? "justify-end" : "justify-start"} ${
        showAvatar ? "mt-3" : "mt-0.5"
      }`}
    >
      {!isOwn && (
        <div className="w-9 shrink-0">
          {showAvatar ? (
            <button
              type="button"
              onClick={() => onOpenProfile(sender.id)}
              className="press"
              aria-label={sender.name}
            >
              <Avatar
                name={sender.name}
                src={sender.avatarUrl}
                accent={sender.accent}
                size="sm"
              />
            </button>
          ) : null}
        </div>
      )}

      <div className={`flex max-w-[86%] flex-col sm:max-w-[70%] ${isOwn ? "items-end" : "items-start"}`}>
        {showName && !isOwn && (
          <button
            type="button"
            onClick={() => onOpenProfile(sender.id)}
            className={`mb-1 flex items-center gap-1 pl-1 text-xs font-semibold ${palette.text}`}
          >
            {sender.name}
            {sender.role.includes("Founder") || chat.isVerified ? (
              <VerifiedBadge className="h-3.5 w-3.5" />
            ) : null}
          </button>
        )}

        <div className="relative">
          {/* hover quick actions */}
          <AnimatePresence>
            {hovered && !message.pending && (
              <motion.div
                initial={{ opacity: 0, y: 6, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 4, scale: 0.97 }}
                transition={{ duration: 0.14 }}
                className={`absolute -top-11 z-20 flex items-center gap-0.5 rounded-full border border-white/10 bg-obsidian-800/95 px-1.5 py-1 shadow-[0_18px_40px_-18px_rgba(0,0,0,0.9)] backdrop-blur-xl ${
                  isOwn ? "right-0" : "left-0"
                }`}
              >
                {QUICK.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => onReact(emoji)}
                    className="press grid h-8 w-8 place-items-center rounded-full text-base hover:bg-white/12"
                    aria-label={`React ${emoji}`}
                  >
                    {emoji}
                  </button>
                ))}
                <span className="mx-0.5 h-5 w-px bg-white/10" />
                <button
                  type="button"
                  onClick={onPin}
                  className="press grid h-8 w-8 place-items-center rounded-full text-ink-300 hover:bg-white/12 hover:text-white"
                  aria-label="Pin message"
                >
                  <Pin className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={onCopy}
                  className="press grid h-8 w-8 place-items-center rounded-full text-ink-300 hover:bg-white/12 hover:text-white"
                  aria-label="Copy text"
                >
                  <Copy className="h-3.5 w-3.5" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          <div
            className={`relative overflow-hidden rounded-3xl px-3.5 py-2.5 shadow-[0_16px_40px_-28px_rgba(0,0,0,0.9)] ${
              isOwn ? "bubble-out rounded-br-lg" : "bubble-in rounded-bl-lg"
            }`}
          >
            {message.isPinned && (
              <span className="mb-1.5 flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-rose-200/80">
                <Pin className="h-3 w-3" /> Pinned
              </span>
            )}

            {message.kind === "photo" && message.mediaUrl && (
              <button
                type="button"
                onClick={() => onOpenMedia(mediaAsset)}
                className="press -mx-1 -mt-1 mb-2 block overflow-hidden rounded-2xl"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={message.mediaUrl}
                  alt={message.fileName || "photo"}
                  loading="lazy"
                  className="max-h-[320px] w-full object-cover"
                />
              </button>
            )}

            {message.kind === "video" && (
              <button
                type="button"
                onClick={() => onOpenMedia(mediaAsset)}
                className="press relative -mx-1 -mt-1 mb-2 block w-full overflow-hidden rounded-2xl"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={message.thumbUrl || message.mediaUrl}
                  alt={message.fileName || "video"}
                  loading="lazy"
                  className="max-h-[300px] w-full object-cover"
                />
                <span className="absolute inset-0 grid place-items-center bg-obsidian-950/25">
                  <span className="grid h-14 w-14 place-items-center rounded-full bg-white/20 backdrop-blur-md ring-1 ring-white/40">
                    <Play className="ml-0.5 h-6 w-6 text-white" fill="currentColor" />
                  </span>
                </span>
                <span className="absolute bottom-2 right-2 rounded-full bg-obsidian-950/75 px-2 py-0.5 text-[11px] font-semibold text-white backdrop-blur">
                  {durationLabel(message.durationSec)}
                </span>
              </button>
            )}

            {message.kind === "audio" && (
              <AudioBubble message={message} isOwn={isOwn} />
            )}

            {message.kind === "document" && (
              <DocumentBubble
                message={message}
                isOwn={isOwn}
                onOpen={onOpenMedia}
              />
            )}

            {message.body && (
              <p
                className={`whitespace-pre-wrap text-[14.5px] leading-relaxed text-ink-100 ${
                  showMedia || message.kind === "audio" || message.kind === "document"
                    ? "mt-1"
                    : ""
                }`}
              >
                {message.body}
              </p>
            )}

            <div
              className={`mt-1.5 flex items-center gap-2 text-[10.5px] text-ink-500 ${
                isOwn ? "justify-end" : "justify-start"
              }`}
            >
              {message.views > 0 && (
                <span className="flex items-center gap-1">
                  <Eye className="h-3 w-3" />
                  {formatCount(message.views)}
                </span>
              )}
              <span className="tabular-nums">{formatClock(message.createdAt)}</span>
              {isOwn &&
                (message.pending ? (
                  <span className="h-3 w-3 animate-spin rounded-full border border-white/40 border-t-transparent" />
                ) : message.failed ? (
                  <span className="font-semibold text-rose-300">failed</span>
                ) : (
                  <CheckCheck className="h-3.5 w-3.5 text-sky-300" />
                ))}
            </div>
          </div>
        </div>

        {message.reactions.length > 0 && (
          <div className={`mt-1.5 flex flex-wrap gap-1 ${isOwn ? "justify-end" : "justify-start"}`}>
            {message.reactions.map((reaction) => (
              <button
                key={reaction.emoji}
                type="button"
                onClick={() => onReact(reaction.emoji)}
                className={`press flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs transition ${
                  reaction.reacted
                    ? "border-rose-400/60 bg-rose-400/20 text-rose-100"
                    : "border-white/10 bg-white/6 text-ink-300 hover:bg-white/12"
                }`}
              >
                <span className="text-[13px] leading-none">{reaction.emoji}</span>
                <span className="font-semibold tabular-nums">{reaction.count}</span>
              </button>
            ))}
            <button
              type="button"
              onClick={() => onReact("❤️")}
              className="press grid h-6 w-6 place-items-center rounded-full border border-white/10 bg-white/6 text-ink-300 hover:bg-white/12 hover:text-white"
              aria-label="Add reaction"
            >
              <SmilePlus className="h-3 w-3" />
            </button>
          </div>
        )}
      </div>

      {isOwn && (
        <div className="w-0 shrink-0 sm:w-2">
          {showAvatar ? (
            <span className="mt-2 grid h-9 w-9 place-items-center rounded-2xl bg-gradient-to-br from-rose-400/25 to-violet-500/25 ring-1 ring-white/10">
              <Check className="h-4 w-4 text-rose-200" />
            </span>
          ) : null}
        </div>
      )}

    </motion.div>
  );
}
