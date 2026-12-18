"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  FileText,
  Film,
  Image as ImageIcon,
  Loader2,
  Music,
  Plus,
  Send,
  ShieldCheck,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { formatBytes, type MediaKind } from "@/lib/types";

type QueueItem = {
  id: string;
  file: File;
  previewUrl: string;
  kind: MediaKind;
  progress: number;
  status: "queued" | "uploading" | "done" | "error";
  url?: string;
  error?: string;
};

function kindOf(mime: string): MediaKind {
  if (mime.startsWith("image/")) return "photo";
  if (mime.startsWith("video/")) return "video";
  if (mime.startsWith("audio/")) return "audio";
  return "document";
}

const uid = () => `q_${Math.random().toString(36).slice(2, 9)}`;

export function UploadModal() {
  const open = useAppStore((s) => s.uploadOpen);
  const queue = useAppStore((s) => s.uploadQueue);
  const closeUpload = useAppStore((s) => s.closeUpload);
  const uploadFile = useAppStore((s) => s.uploadFile);
  const sendMessage = useAppStore((s) => s.sendMessage);
  const addMedia = useAppStore((s) => s.addMedia);
  const pushToast = useAppStore((s) => s.pushToast);
  const chats = useAppStore((s) => s.chats);
  const me = useAppStore((s) => s.me);

  const [items, setItems] = useState<QueueItem[]>([]);
  const [caption, setCaption] = useState("");
  const [dragOver, setDragOver] = useState(false);
  const [sending, setSending] = useState(false);
  const [vaultOnly, setVaultOnly] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const chat = useMemo(
    () => chats.find((c) => c.id === queue?.chatId) ?? chats[0],
    [chats, queue?.chatId],
  );

  const addFiles = useCallback(
    (files: File[]) => {
      if (!files.length) return;
      const next: QueueItem[] = files.map((file) => ({
        id: uid(),
        file,
        previewUrl:
          file.type.startsWith("image/") || file.type.startsWith("video/")
            ? URL.createObjectURL(file)
            : "",
        kind: kindOf(file.type),
        progress: 0,
        status: "queued",
      }));
      setItems((current) => [...current, ...next].slice(0, 12));
    },
    [],
  );

  useEffect(() => {
    if (!open) return;
    setCaption("");
    setSending(false);
    setVaultOnly(false);
    if (queue?.files.length) addFiles(queue.files);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, queue]);

  useEffect(() => {
    return () => {
      items.forEach((item) => {
        if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
      });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const startUploads = useCallback(
    async (targets: QueueItem[]) => {
      for (const item of targets) {
        setItems((current) =>
          current.map((i) =>
            i.id === item.id ? { ...i, status: "uploading", progress: 6 } : i,
          ),
        );
        const simulated = setInterval(() => {
          setItems((current) =>
            current.map((i) =>
              i.id === item.id && i.status === "uploading"
                ? { ...i, progress: Math.min(i.progress + Math.random() * 14, 88) }
                : i,
            ),
          );
        }, 220);

        try {
          const result = await uploadFile(item.file);
          clearInterval(simulated);
          setItems((current) =>
            current.map((i) =>
              i.id === item.id
                ? { ...i, status: "done", progress: 100, url: result.url }
                : i,
            ),
          );
        } catch (error) {
          clearInterval(simulated);
          setItems((current) =>
            current.map((i) =>
              i.id === item.id
                ? {
                    ...i,
                    status: "error",
                    progress: 0,
                    error: error instanceof Error ? error.message : "Upload failed",
                  }
                : i,
            ),
          );
        }
      }
    },
    [uploadFile],
  );

  useEffect(() => {
    if (!open) return;
    const pending = items.filter((i) => i.status === "queued");
    if (pending.length) void startUploads(pending);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items.length, open]);

  const overall = items.length
    ? Math.round(items.reduce((sum, i) => sum + i.progress, 0) / items.length)
    : 0;
  const doneCount = items.filter((i) => i.status === "done").length;
  const busy = items.some((i) => i.status === "uploading");

  const confirm = async () => {
    if (!chat) return;
    setSending(true);
    const ready = items.filter((i) => i.status === "done" && i.url);
    for (const item of ready) {
      if (vaultOnly) {
        await addMedia({
          chatId: chat.id,
          uploaderId: me.id,
          kind: item.kind,
          url: item.url!,
          thumbUrl: item.previewUrl || item.url!,
          fileName: item.file.name,
          fileSize: item.file.size,
          caption,
          durationSec: 0,
          isFavorite: false,
        });
      } else {
        await sendMessage({
          kind: item.kind,
          body: caption,
          mediaUrl: item.url,
          thumbUrl: item.previewUrl || item.url,
          fileName: item.file.name,
          fileSize: item.file.size,
          durationSec: item.kind === "video" ? 42 : item.kind === "audio" ? 24 : 0,
        });
      }
    }
    pushToast({
      title: vaultOnly ? "Saved to Media Vault" : `${ready.length} file${ready.length === 1 ? "" : "s"} sent`,
      description: vaultOnly ? "Find it in the Media tab" : `Shared with ${chat.name}`,
      tone: "success",
    });
    setSending(false);
    closeUpload();
    setItems([]);
  };

  const kindIcon = (kind: MediaKind) =>
    kind === "photo" ? ImageIcon : kind === "video" ? Film : kind === "audio" ? Music : FileText;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-75 grid place-items-center bg-obsidian-950/80 p-3 backdrop-blur-xl sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => !busy && !sending && closeUpload()}
        >
          <motion.div
            initial={{ scale: 0.94, y: 24, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.96, y: 16, opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 28 }}
            onClick={(event) => event.stopPropagation()}
            className="glass-deep flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-[28px] shadow-[0_60px_140px_-40px_rgba(0,0,0,0.95)]"
          >
            <div className="flex items-center gap-3 border-b border-white/8 px-5 py-4">
              <span className="grid h-10 w-10 place-items-center rounded-2xl bg-gradient-to-br from-rose-400/30 to-violet-500/30 text-rose-100">
                <UploadCloud className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-white">Upload media</p>
                <p className="truncate text-[11px] text-ink-500">
                  {chat ? `Destination · ${chat.name}` : "No chat selected"} · max 12MB per
                  file
                </p>
              </div>
              <button
                type="button"
                onClick={() => !busy && !sending && closeUpload()}
                aria-label="Close uploader"
                className="press ml-auto grid h-9 w-9 place-items-center rounded-xl bg-white/8 text-ink-300 hover:bg-white/16 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="thin-scroll flex-1 space-y-4 overflow-y-auto p-5">
              <div
                onDragOver={(event) => {
                  event.preventDefault();
                  setDragOver(true);
                }}
                onDragLeave={() => setDragOver(false)}
                onDrop={(event) => {
                  event.preventDefault();
                  setDragOver(false);
                  addFiles(Array.from(event.dataTransfer.files ?? []));
                }}
                onClick={() => inputRef.current?.click()}
                className={`grid cursor-pointer place-items-center rounded-3xl border-2 border-dashed px-6 py-9 text-center transition ${
                  dragOver
                    ? "border-rose-400/70 bg-rose-500/10"
                    : "border-white/12 bg-white/4 hover:border-white/25 hover:bg-white/8"
                }`}
              >
                <span className="grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-rose-400/25 to-violet-500/25 text-rose-100">
                  <Plus className="h-6 w-6" />
                </span>
                <p className="mt-3 text-sm font-semibold text-white">
                  Drag &amp; drop files, or click to browse
                </p>
                <p className="mt-1 text-xs text-ink-500">
                  Photos, videos, audio and documents · previews generated instantly
                </p>
                <input
                  ref={inputRef}
                  type="file"
                  multiple
                  className="hidden"
                  onChange={(event) => {
                    addFiles(Array.from(event.target.files ?? []));
                    event.target.value = "";
                  }}
                />
              </div>

              {items.length > 0 && (
                <>
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold uppercase tracking-wider text-ink-500">
                      {items.length} file{items.length === 1 ? "" : "s"} · {doneCount} ready
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        items.forEach((i) => i.previewUrl && URL.revokeObjectURL(i.previewUrl));
                        setItems([]);
                      }}
                      className="press text-xs font-medium text-ink-500 hover:text-rose-300"
                    >
                      Clear all
                    </button>
                  </div>

                  <div className="grid gap-2.5 sm:grid-cols-2">
                    <AnimatePresence>
                      {items.map((item) => {
                        const Icon = kindIcon(item.kind);
                        return (
                          <motion.div
                            key={item.id}
                            layout
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.96 }}
                            className="relative overflow-hidden rounded-2xl border border-white/8 bg-white/5"
                          >
                            <div className="relative h-28 bg-obsidian-950/60">
                              {item.previewUrl && item.kind === "photo" ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                  src={item.previewUrl}
                                  alt={item.file.name}
                                  className="h-full w-full object-cover"
                                />
                              ) : item.previewUrl && item.kind === "video" ? (
                                <video
                                  src={item.previewUrl}
                                  muted
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <div className="grid h-full place-items-center">
                                  <span className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-rose-400/25 to-violet-500/25 text-rose-100">
                                    <Icon className="h-5 w-5" />
                                  </span>
                                </div>
                              )}
                              <span className="absolute left-2 top-2 rounded-full bg-obsidian-950/80 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white backdrop-blur">
                                {item.kind}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  setItems((current) =>
                                    current.filter((i) => i.id !== item.id),
                                  )
                                }
                                aria-label="Remove file"
                                className="press absolute right-2 top-2 grid h-7 w-7 place-items-center rounded-full bg-obsidian-950/80 text-white backdrop-blur hover:bg-rose-500/80"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>

                            <div className="p-3">
                              <p className="truncate text-xs font-medium text-white">
                                {item.file.name}
                              </p>
                              <p className="mt-0.5 text-[10px] text-ink-500">
                                {formatBytes(item.file.size)} ·{" "}
                                {item.file.type || "unknown"}
                              </p>
                              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
                                <div
                                  className={`h-full rounded-full transition-all duration-300 ${
                                    item.status === "error"
                                      ? "bg-rose-500"
                                      : "bg-gradient-to-r from-rose-400 to-violet-400"
                                  }`}
                                  style={{ width: `${item.progress}%` }}
                                />
                              </div>
                              <div className="mt-1.5 flex items-center gap-1.5 text-[10px]">
                                {item.status === "done" && (
                                  <span className="flex items-center gap-1 font-medium text-emerald-300">
                                    <ShieldCheck className="h-3 w-3" /> Ready to send
                                  </span>
                                )}
                                {item.status === "uploading" && (
                                  <span className="flex items-center gap-1 font-medium text-ink-300">
                                    <Loader2 className="h-3 w-3 animate-spin" />
                                    Uploading {Math.round(item.progress)}%
                                  </span>
                                )}
                                {item.status === "queued" && (
                                  <span className="text-ink-500">Queued</span>
                                )}
                                {item.status === "error" && (
                                  <span className="flex items-center gap-1 font-medium text-rose-300">
                                    <AlertTriangle className="h-3 w-3" /> {item.error}
                                  </span>
                                )}
                              </div>
                            </div>
                          </motion.div>
                        );
                      })}
                    </AnimatePresence>
                  </div>
                </>
              )}

              <div>
                <label className="text-[11px] font-semibold uppercase tracking-wider text-ink-500">
                  Caption
                </label>
                <textarea
                  value={caption}
                  onChange={(event) => setCaption(event.target.value)}
                  rows={2}
                  placeholder="Add a caption for the vault and the chat…"
                  className="mt-1.5 w-full resize-none rounded-2xl border border-white/8 bg-white/6 px-3.5 py-2.5 text-sm text-white placeholder:text-ink-500 focus:border-rose-400/40 focus:bg-white/10"
                />
              </div>

              <button
                type="button"
                onClick={() => setVaultOnly((v) => !v)}
                className={`press flex w-full items-center gap-3 rounded-2xl border px-3.5 py-3 text-left transition ${
                  vaultOnly
                    ? "border-violet-400/50 bg-violet-500/15"
                    : "border-white/8 bg-white/5 hover:bg-white/10"
                }`}
              >
                <span
                  className={`grid h-9 w-9 place-items-center rounded-xl ${
                    vaultOnly ? "bg-violet-500/30 text-violet-100" : "bg-white/10 text-ink-300"
                  }`}
                >
                  <FileText className="h-4 w-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium text-white">
                    Save to Media Vault only
                  </span>
                  <span className="block text-[11px] text-ink-500">
                    Keep it private — no message posted to {chat?.name ?? "chat"}
                  </span>
                </span>
                <span
                  className={`h-5 w-9 shrink-0 rounded-full p-0.5 transition ${
                    vaultOnly ? "bg-gradient-to-r from-rose-400 to-violet-500" : "bg-white/15"
                  }`}
                >
                  <span
                    className={`block h-4 w-4 rounded-full bg-white transition-transform ${
                      vaultOnly ? "translate-x-4" : ""
                    }`}
                  />
                </span>
              </button>
            </div>

            <div className="border-t border-white/8 px-5 py-4">
              <div className="mb-3 flex items-center gap-3">
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-rose-400 via-pink-400 to-violet-500 transition-all duration-300"
                    style={{ width: `${overall}%` }}
                  />
                </div>
                <span className="text-[11px] font-semibold tabular-nums text-ink-300">
                  {overall}%
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => closeUpload()}
                  disabled={busy || sending}
                  className="press rounded-full border border-white/10 bg-white/6 px-4 py-2.5 text-sm font-medium text-ink-200 hover:bg-white/12 disabled:opacity-40"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={confirm}
                  disabled={!doneCount || busy || sending}
                  className="press accent-grad ml-auto flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-white shadow-[0_18px_40px_-16px_rgba(244,114,182,0.9)] disabled:opacity-40"
                >
                  {sending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                  {vaultOnly ? "Save to vault" : `Send ${doneCount || ""}`.trim()}
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
