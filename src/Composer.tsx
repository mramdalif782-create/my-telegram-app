"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import {
  FileText,
  Film,
  Image as ImageIcon,
  Mic,
  Music,
  Paperclip,
  SendHorizontal,
  Smile,
  Square,
  Trash2,
  X,
} from "lucide-react";
import { EmojiPicker } from "@/components/EmojiPicker";
import { useAppStore } from "@/store/useAppStore";
import { durationLabel, formatCount, type Chat } from "@/lib/types";

const ATTACHMENTS = [
  { kind: "photo", label: "Photos", icon: ImageIcon, accept: "image/*" },
  { kind: "video", label: "Videos", icon: Film, accept: "video/*" },
  { kind: "audio", label: "Audio", icon: Music, accept: "audio/*" },
  { kind: "document", label: "Documents", icon: FileText, accept: ".pdf,.doc,.docx,.zip,.txt,.csv,.ppt,.pptx,.xls,.xlsx" },
] as const;

export function Composer({ chat }: { chat: Chat }) {
  const sendMessage = useAppStore((s) => s.sendMessage);
  const openUpload = useAppStore((s) => s.openUpload);
  const pushToast = useAppStore((s) => s.pushToast);

  const [value, setValue] = useState("");
  const [emojiOpen, setEmojiOpen] = useState(false);
  const [attachOpen, setAttachOpen] = useState(false);
  const [recording, setRecording] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [dragging, setDragging] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const node = textareaRef.current;
    if (!node) return;
    node.style.height = "auto";
    node.style.height = `${Math.min(node.scrollHeight, 132)}px`;
  }, [value]);

  useEffect(() => {
    if (!recording) return;
    const timer = setInterval(() => setElapsed((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [recording]);

  const submit = () => {
    const body = value.trim();
    if (!body) return;
    void sendMessage({ body, kind: "text" });
    setValue("");
    setEmojiOpen(false);
  };

  const pickFiles = (accept: string) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = accept;
    input.multiple = true;
    input.onchange = () => {
      const files = Array.from(input.files ?? []);
      if (files.length) openUpload(files, chat.id);
    };
    input.click();
    setAttachOpen(false);
  };

  const stopRecording = (send: boolean) => {
    setRecording(false);
    if (send && elapsed >= 1) {
      void sendMessage({
        kind: "audio",
        body: `Voice note · ${durationLabel(elapsed)}`,
        durationSec: elapsed,
        fileName: `voice-note-${Date.now()}.m4a`,
        fileSize: elapsed * 16000,
      });
      pushToast({ title: "Voice note sent", tone: "success" });
    } else if (send) {
      pushToast({ title: "Hold a little longer", description: "Voice notes need at least 1s." });
    }
    setElapsed(0);
  };

  const isChannel = chat.type === "channel";

  return (
    <div
      className="relative border-t border-white/8 bg-obsidian-900/70 px-2 py-2.5 backdrop-blur-xl sm:px-4 sm:py-3"
      onDragOver={(event) => {
        event.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(event) => {
        event.preventDefault();
        setDragging(false);
        const files = Array.from(event.dataTransfer.files ?? []);
        if (files.length) openUpload(files, chat.id);
      }}
    >
      <AnimatePresence>
        {dragging && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-30 grid place-items-center rounded-2xl border-2 border-dashed border-rose-400/60 bg-obsidian-900/85 backdrop-blur-sm"
          >
            <p className="text-sm font-semibold text-rose-200">
              Drop to attach to {chat.name}
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence mode="wait">
        {recording ? (
          <motion.div
            key="recording"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className="flex items-center gap-3 rounded-3xl border border-rose-400/30 bg-rose-500/10 px-3 py-2.5"
          >
            <span className="relative grid h-10 w-10 place-items-center">
              <span className="absolute inline-flex h-8 w-8 rounded-full bg-rose-500/40 animate-pulse-ring" />
              <span className="relative h-3 w-3 rounded-full bg-rose-400" />
            </span>
            <div className="flex h-9 flex-1 items-center gap-[3px] overflow-hidden">
              {Array.from({ length: 40 }).map((_, i) => (
                <span
                  key={i}
                  className="w-[3px] rounded-full bg-gradient-to-t from-rose-400 to-violet-400 animate-bar"
                  style={{
                    height: `${30 + Math.abs(Math.sin(i * 0.9 + elapsed)) * 70}%`,
                    animationDelay: `${(i % 7) * 0.08}s`,
                  }}
                />
              ))}
            </div>
            <span className="text-sm font-semibold tabular-nums text-rose-100">
              {durationLabel(elapsed)}
            </span>
            <button
              type="button"
              onClick={() => stopRecording(false)}
              className="press grid h-10 w-10 place-items-center rounded-full bg-white/10 text-ink-200 hover:bg-white/16 hover:text-white"
              aria-label="Cancel recording"
            >
              <Trash2 className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => stopRecording(true)}
              className="press grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br from-rose-400 to-violet-500 text-white"
              aria-label="Send voice note"
            >
              <SendHorizontal className="h-4 w-4" />
            </button>
          </motion.div>
        ) : (
          <motion.div
            key="composer"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className="relative flex items-end gap-2"
          >
            <div className="flex items-center gap-0.5">
              <div className="relative">
                <button
                  type="button"
                  aria-label="Add reaction"
                  onClick={() => {
                    setEmojiOpen((o) => !o);
                    setAttachOpen(false);
                  }}
                  className={`press grid h-10 w-10 place-items-center rounded-2xl text-ink-300 hover:bg-white/8 hover:text-white ${
                    emojiOpen ? "bg-white/10 text-white" : ""
                  }`}
                >
                  <Smile className="h-5 w-5" />
                </button>
                <AnimatePresence>
                  {emojiOpen && (
                    <EmojiPicker
                      align="left"
                      onSelect={(emoji) =>
                        setValue((v) => `${v}${emoji}`)
                      }
                      onClose={() => setEmojiOpen(false)}
                    />
                  )}
                </AnimatePresence>
              </div>

              <div className="relative">
                <button
                  type="button"
                  aria-label="Attach files"
                  onClick={() => {
                    setAttachOpen((o) => !o);
                    setEmojiOpen(false);
                  }}
                  className={`press grid h-10 w-10 place-items-center rounded-2xl text-ink-300 hover:bg-white/8 hover:text-white ${
                    attachOpen ? "bg-white/10 text-white" : ""
                  }`}
                >
                  <Paperclip className={`h-5 w-5 transition ${attachOpen ? "rotate-45" : ""}`} />
                </button>
                <AnimatePresence>
                  {attachOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 12, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.97 }}
                      transition={{ duration: 0.16 }}
                      className="glass-deep absolute bottom-[calc(100%+10px)] left-0 z-40 w-56 overflow-hidden rounded-2xl p-1.5 shadow-[0_40px_90px_-30px_rgba(0,0,0,0.95)]"
                    >
                      <p className="px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-ink-500">
                        Attach to {chat.name}
                      </p>
                      {ATTACHMENTS.map((item) => {
                        const Icon = item.icon;
                        return (
                          <button
                            key={item.kind}
                            type="button"
                            onClick={() => pickFiles(item.accept)}
                            className="press flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-sm text-ink-200 hover:bg-white/10 hover:text-white"
                          >
                            <span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-rose-400/25 to-violet-500/25 text-rose-100">
                              <Icon className="h-4 w-4" />
                            </span>
                            {item.label}
                          </button>
                        );
                      })}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            <div className="relative flex-1">
              <textarea
                ref={textareaRef}
                rows={1}
                value={value}
                onChange={(event) => setValue(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.shiftKey) {
                    event.preventDefault();
                    submit();
                  }
                }}
                placeholder={
                  isChannel
                    ? `Broadcast to ${formatCount(chat.memberCount)} members…`
                    : `Message ${chat.name.split(" ")[0]}…`
                }
                className="thin-scroll max-h-[132px] w-full resize-none rounded-3xl border border-white/8 bg-white/6 px-4 py-3 text-[15px] text-white placeholder:text-ink-500 focus:border-rose-400/40 focus:bg-white/10"
              />
            </div>

            <button
              type="button"
              aria-label="Record voice note"
              onClick={() => {
                setRecording(true);
                setElapsed(0);
              }}
              className="press grid h-11 w-11 shrink-0 place-items-center rounded-2xl border border-white/8 bg-white/6 text-ink-300 hover:bg-white/12 hover:text-white"
            >
              <Mic className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={submit}
              disabled={!value.trim()}
              aria-label="Send message"
              className={`press accent-grad grid h-11 w-11 shrink-0 place-items-center rounded-2xl text-white transition ${
                value.trim()
                  ? "shadow-[0_16px_40px_-14px_rgba(244,114,182,0.85)] hover:brightness-110"
                  : "bg-white/8 text-ink-600"
              }`}
            >
              {isChannel ? <SendHorizontal className="h-5 w-5" /> : <SendHorizontal className="h-5 w-5" />}
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mt-1.5 flex items-center justify-between px-1 text-[10px] text-ink-600">
        <span className="flex items-center gap-1.5">
          <Square className="h-2.5 w-2.5" /> Hold to record · Enter to send
        </span>
        <span className="hidden items-center gap-1.5 sm:flex">
          <X className="h-2.5 w-2.5" /> Drop files anywhere in this chat to upload
        </span>
      </div>
    </div>
  );
}
