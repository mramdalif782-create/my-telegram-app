"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  CheckCircle2,
  Copy,
  Download,
  Link2,
  Loader2,
  Lock,
  Share2,
  Timer,
} from "lucide-react";
import { formatBytes, formatCount } from "@/lib/types";

const WAIT_SECONDS = 5;

export function DownloadGate({
  slug,
  title,
  fileName,
  mimeType,
  size,
  downloads,
}: {
  slug: string;
  title: string;
  fileName: string;
  mimeType: string;
  size: number;
  downloads: number;
}) {
  const [remaining, setRemaining] = useState(WAIT_SECONDS);
  const [phase, setPhase] = useState<"idle" | "starting" | "done">("idle");
  const [copied, setCopied] = useState(false);
  const [count, setCount] = useState(downloads);

  const shareUrl = useMemo(() => {
    if (typeof window === "undefined") return "";
    return `${window.location.origin}/download/${slug}`;
  }, [slug]);

  const locked = remaining > 0 && phase === "idle";

  useEffect(() => {
    if (remaining <= 0) return;
    const timer = setTimeout(() => setRemaining((value) => value - 1), 1000);
    return () => clearTimeout(timer);
  }, [remaining]);

  const startDownload = () => {
    if (locked || phase === "starting") return;
    setPhase("starting");
    const anchor = document.createElement("a");
    anchor.href = `/api/downloads/${slug}/file`;
    anchor.download = fileName;
    anchor.rel = "noopener";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    setCount((value) => value + 1);
    setTimeout(() => setPhase("done"), 1400);
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard?.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  const share = async () => {
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title,
          text: `Download ${fileName} from Atelier`,
          url: shareUrl,
        });
        return;
      } catch {
        /* fall through to copy */
      }
    }
    void copyLink();
  };

  const progress = ((WAIT_SECONDS - remaining) / WAIT_SECONDS) * 100;

  return (
    <aside className="glass-deep flex flex-col gap-4 rounded-3xl p-5 sm:p-6">
      <div className="flex items-start gap-3">
        <div className="relative grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-rose-400/30 to-violet-500/30 text-rose-100">
          <Download className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-rose-200">
            {phase === "done" ? "Saved to your device" : "Free download"}
          </p>
          <p className="mt-0.5 truncate text-sm font-medium text-white">{fileName}</p>
          <p className="text-[11px] text-ink-500">
            {mimeType} · {formatBytes(size)}
          </p>
        </div>
        <span className="flex shrink-0 items-center gap-1 rounded-full bg-white/6 px-2.5 py-1 text-[10.5px] font-medium text-ink-300">
          <Timer className="h-3 w-3" /> {formatCount(count)}
        </span>
      </div>

      <div className="rounded-2xl border border-white/8 bg-white/5 p-4">
        <AnimatePresence mode="wait">
          {locked ? (
            <motion.div
              key="waiting"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-3"
            >
              <div className="flex items-center justify-between text-[11px]">
                <span className="flex items-center gap-1.5 font-medium text-ink-300">
                  <Lock className="h-3.5 w-3.5 text-amber-300" />
                  Preparing your download…
                </span>
                <span className="font-semibold tabular-nums text-white">
                  {remaining}s
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-white/10">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-rose-400 via-pink-400 to-violet-500"
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.9, ease: "linear" }}
                />
              </div>
              <p className="text-[11px] leading-relaxed text-ink-500">
                This short wait keeps the vault free for everyone. Your link stays
                active — no sign-up needed.
              </p>
            </motion.div>
          ) : (
            <motion.div
              key="ready"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-3"
            >
              <button
                type="button"
                onClick={startDownload}
                disabled={phase === "starting"}
                className="press accent-grad group relative flex w-full items-center justify-center gap-2.5 overflow-hidden rounded-2xl px-5 py-4 text-[15px] font-semibold text-white shadow-[0_22px_50px_-18px_rgba(244,114,182,0.95)] disabled:opacity-80"
              >
                <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-1000 group-hover:translate-x-full" />
                {phase === "starting" ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" /> Starting…
                  </>
                ) : phase === "done" ? (
                  <>
                    <CheckCircle2 className="h-5 w-5" /> Download again
                  </>
                ) : (
                  <>
                    <Download className="h-5 w-5" /> Download Now
                  </>
                )}
              </button>
              <p className="text-center text-[11px] text-ink-500">
                {phase === "done"
                  ? "Check your downloads folder — the file is yours."
                  : "Link verified · server-side download, no ads or redirects"}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={copyLink}
          className="press flex items-center justify-center gap-2 rounded-2xl border border-white/8 bg-white/5 px-3 py-3 text-xs font-medium text-ink-200 hover:bg-white/10 hover:text-white"
        >
          {copied ? (
            <>
              <Check className="h-4 w-4 text-emerald-300" /> Copied
            </>
          ) : (
            <>
              <Copy className="h-4 w-4" /> Copy link
            </>
          )}
        </button>
        <button
          type="button"
          onClick={share}
          className="press flex items-center justify-center gap-2 rounded-2xl border border-white/8 bg-white/5 px-3 py-3 text-xs font-medium text-ink-200 hover:bg-white/10 hover:text-white"
        >
          <Share2 className="h-4 w-4" /> Share
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          {
            label: "Telegram",
            href: `https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(title)}`,
          },
          {
            label: "WhatsApp",
            href: `https://wa.me/?text=${encodeURIComponent(`${title} — ${shareUrl}`)}`,
          },
          {
            label: "X",
            href: `https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(shareUrl)}`,
          },
        ].map((channel) => (
          <a
            key={channel.label}
            href={channel.href}
            target="_blank"
            rel="noopener noreferrer"
            className="press flex items-center gap-1.5 rounded-full border border-white/8 bg-white/5 px-3 py-1.5 text-[11px] font-medium text-ink-300 hover:bg-white/10 hover:text-white"
          >
            <Link2 className="h-3 w-3" /> {channel.label}
          </a>
        ))}
      </div>

      <p className="flex items-start gap-2 text-[11px] leading-relaxed text-ink-600">
        <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        Files are scanned and served over HTTPS. Atelier never asks for your email to
        hand over a download.
      </p>
    </aside>
  );
}
