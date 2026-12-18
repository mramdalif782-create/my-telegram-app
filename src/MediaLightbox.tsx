"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { Download, Pause, Play, X } from "lucide-react";
import { durationLabel, formatBytes } from "@/lib/types";
import type { MediaKind } from "@/lib/types";

export type LightboxAsset = {
  kind: MediaKind;
  url: string;
  thumbUrl?: string;
  fileName?: string;
  fileSize?: number;
  durationSec?: number;
  caption?: string;
};

export function MediaLightbox({
  asset,
  onClose,
}: {
  asset: LightboxAsset | null;
  onClose: () => void;
}) {
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const assetKey = asset?.url ?? "";
  const [lastKey, setLastKey] = useState(assetKey);
  if (assetKey !== lastKey) {
    setLastKey(assetKey);
    setPlaying(false);
    setProgress(0);
  }

  useEffect(() => {
    if (!playing || !asset?.durationSec) return;
    timer.current = setInterval(() => {
      setProgress((p) => {
        const next = p + 0.4 / asset.durationSec!;
        if (next >= 1) {
          setPlaying(false);
          return 1;
        }
        return next;
      });
    }, 400);
    return () => {
      if (timer.current) clearInterval(timer.current);
    };
  }, [playing, asset]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key === " " && asset?.durationSec) {
        event.preventDefault();
        setPlaying((p) => !p);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [asset, onClose]);

  const elapsed = Math.round((asset?.durationSec ?? 0) * progress);

  return (
    <AnimatePresence>
      {asset && (
        <motion.div
          className="fixed inset-0 z-80 grid place-items-center bg-obsidian-950/90 p-3 backdrop-blur-2xl sm:p-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.97, opacity: 0 }}
            onClick={(event) => event.stopPropagation()}
            className="glass-deep relative flex max-h-[92dvh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl"
          >
            <div className="flex items-center gap-3 border-b border-white/8 px-4 py-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-white">
                  {asset.fileName || "Media"}
                </p>
                <p className="text-[11px] uppercase tracking-wide text-ink-500">
                  {asset.kind} · {formatBytes(asset.fileSize ?? 0)}
                  {asset.durationSec ? ` · ${durationLabel(asset.durationSec)}` : ""}
                </p>
              </div>
              <div className="ml-auto flex items-center gap-2">
                {asset.url && (
                  <a
                    href={asset.url}
                    download={asset.fileName}
                    className="press grid h-9 w-9 place-items-center rounded-xl bg-white/8 text-ink-300 hover:bg-white/16 hover:text-white"
                    aria-label="Download"
                  >
                    <Download className="h-4 w-4" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close"
                  className="press grid h-9 w-9 place-items-center rounded-xl bg-white/8 text-ink-300 hover:bg-white/16 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="relative grid min-h-0 flex-1 place-items-center overflow-hidden bg-obsidian-950/70 p-3">
              {asset.kind === "photo" && asset.url && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={asset.url}
                  alt={asset.fileName ?? "photo"}
                  className="max-h-[70dvh] w-auto rounded-2xl object-contain"
                />
              )}

              {asset.kind === "video" && (
                <div className="relative w-full overflow-hidden rounded-2xl">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={asset.thumbUrl || asset.url}
                    alt={asset.fileName ?? "video"}
                    className={`max-h-[64dvh] w-full object-cover transition ${
                      playing ? "brightness-[0.55]" : "brightness-100"
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setPlaying((p) => !p)}
                    aria-label={playing ? "Pause" : "Play"}
                    className="press absolute inset-0 grid place-items-center"
                  >
                    <span className="grid h-20 w-20 place-items-center rounded-full bg-white/15 backdrop-blur-md ring-1 ring-white/30">
                      {playing ? (
                        <Pause className="h-8 w-8 text-white" />
                      ) : (
                        <Play className="ml-1 h-8 w-8 text-white" />
                      )}
                    </span>
                  </button>
                  {playing && (
                    <div className="absolute inset-x-0 bottom-0 flex items-center gap-3 bg-gradient-to-t from-obsidian-950/90 to-transparent px-4 pb-4 pt-10">
                      <span className="text-xs font-medium text-white">
                        {durationLabel(elapsed)}
                      </span>
                      <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/25">
                        <span
                          className="block h-full rounded-full bg-gradient-to-r from-rose-400 to-violet-400 transition-[width] duration-300"
                          style={{ width: `${progress * 100}%` }}
                        />
                      </span>
                      <span className="text-xs font-medium text-white/80">
                        {durationLabel(asset.durationSec ?? 0)}
                      </span>
                    </div>
                  )}
                </div>
              )}

              {asset.kind === "audio" && (
                <div className="w-full max-w-lg rounded-2xl border border-white/10 bg-white/5 p-6">
                  <div className="flex items-center gap-4">
                    <button
                      type="button"
                      onClick={() => setPlaying((p) => !p)}
                      aria-label={playing ? "Pause audio" : "Play audio"}
                      className="press grid h-14 w-14 shrink-0 place-items-center rounded-full bg-gradient-to-br from-rose-400 to-violet-500 text-white"
                    >
                      {playing ? (
                        <Pause className="h-6 w-6" />
                      ) : (
                        <Play className="ml-0.5 h-6 w-6" />
                      )}
                    </button>
                    <div className="min-w-0 flex-1">
                      <div className="flex h-12 items-center gap-[3px]">
                        {Array.from({ length: 44 }).map((_, i) => {
                          const filled = i / 44 <= progress;
                          return (
                            <span
                              key={i}
                              className={`w-[3px] rounded-full transition-all duration-200 ${
                                filled
                                  ? "bg-gradient-to-t from-rose-400 to-violet-400"
                                  : "bg-white/20"
                              }`}
                              style={{
                                height: `${28 + Math.abs(Math.sin(i * 1.7)) * 70}%`,
                                transform: playing && filled ? "scaleY(1.1)" : undefined,
                              }}
                            />
                          );
                        })}
                      </div>
                      <div className="mt-2 flex justify-between text-[11px] text-ink-500">
                        <span>{durationLabel(elapsed)}</span>
                        <span>{durationLabel(asset.durationSec ?? 0)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {asset.kind === "document" && (
                <div className="w-full max-w-md rounded-2xl border border-white/10 bg-white/5 p-8 text-center">
                  <div className="mx-auto grid h-20 w-20 place-items-center rounded-2xl bg-gradient-to-br from-rose-400/30 to-violet-500/30 text-2xl">
                    📄
                  </div>
                  <p className="mt-4 truncate text-sm font-semibold text-white">
                    {asset.fileName || "Document"}
                  </p>
                  <p className="mt-1 text-xs text-ink-500">
                    {formatBytes(asset.fileSize ?? 0)} · PDF
                  </p>
                  {asset.url ? (
                    <a
                      href={asset.url}
                      download={asset.fileName}
                      className="press mt-5 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-rose-400 to-violet-500 px-5 py-2.5 text-sm font-semibold text-white"
                    >
                      <Download className="h-4 w-4" /> Download
                    </a>
                  ) : (
                    <p className="mt-5 text-xs text-ink-500">
                      Preview unavailable in this demo vault.
                    </p>
                  )}
                </div>
              )}
            </div>

            {asset.caption && (
              <div className="border-t border-white/8 px-4 py-3 text-sm text-ink-300">
                {asset.caption}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
