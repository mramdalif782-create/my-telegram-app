"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, Trash2, X } from "lucide-react";
import { formatBytes } from "@/lib/types";

export function DeleteDialog({
  open,
  count,
  fileName,
  fileSize,
  thumbUrl,
  busy = false,
  onCancel,
  onConfirm,
}: {
  open: boolean;
  count: number;
  fileName?: string;
  fileSize?: number;
  thumbUrl?: string;
  busy?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !busy) onCancel();
      if (event.key === "Enter" && !busy) onConfirm();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, busy, onCancel, onConfirm]);

  const bulk = count > 1;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-85 grid place-items-center bg-obsidian-950/80 p-4 backdrop-blur-md"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => !busy && onCancel()}
        >
          <motion.div
            initial={{ scale: 0.94, y: 20, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.96, y: 12, opacity: 0 }}
            transition={{ type: "spring", stiffness: 340, damping: 28 }}
            onClick={(event) => event.stopPropagation()}
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-dialog-title"
            className="glass-deep w-full max-w-md overflow-hidden rounded-3xl shadow-[0_60px_140px_-40px_rgba(0,0,0,0.95)]"
          >
            <div className="relative border-b border-white/8 px-5 py-4">
              <button
                type="button"
                aria-label="Close"
                onClick={() => !busy && onCancel()}
                className="press absolute right-4 top-4 grid h-8 w-8 place-items-center rounded-xl bg-white/8 text-ink-300 hover:bg-white/16 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
              <span className="relative grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-rose-500/35 to-rose-700/25 text-rose-100 ring-1 ring-rose-400/30">
                <span className="absolute inset-0 rounded-2xl bg-rose-500/25 animate-pulse-ring" />
                <Trash2 className="relative h-5 w-5" />
              </span>
              <h2
                id="delete-dialog-title"
                className="mt-3 pr-8 text-lg font-semibold text-white"
              >
                {bulk
                  ? `Are you sure you want to delete ${count} files?`
                  : "Are you sure you want to delete this file?"}
              </h2>
              <p className="mt-1.5 text-[12.5px] leading-relaxed text-ink-500">
                This removes the file from your Media Vault and frees{" "}
                {formatBytes(fileSize ?? 0)} of storage. Any public download link
                for it will stop working. This action can&apos;t be undone.
              </p>
            </div>

            {!bulk && fileName && (
              <div className="mx-5 mt-4 flex items-center gap-3 rounded-2xl border border-white/8 bg-white/5 p-3">
                <span className="h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-white/8 bg-obsidian-950/60">
                  {thumbUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={thumbUrl}
                      alt={fileName}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="grid h-full place-items-center text-xs text-ink-500">
                      📄
                    </span>
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium text-white">
                    {fileName}
                  </span>
                  <span className="block text-[11px] text-ink-500">
                    {formatBytes(fileSize ?? 0)}
                  </span>
                </span>
              </div>
            )}

            <div className="flex items-start gap-2 px-5 pt-4 text-[11px] leading-relaxed text-amber-200/80">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              Collaborators in shared channels will no longer see this asset.
            </div>

            <div className="mt-4 flex items-center gap-2 border-t border-white/8 bg-white/3 px-5 py-4">
              <button
                type="button"
                onClick={onCancel}
                disabled={busy}
                className="press rounded-full border border-white/10 bg-white/6 px-4 py-2.5 text-sm font-medium text-ink-200 hover:bg-white/12 disabled:opacity-40"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={onConfirm}
                disabled={busy}
                className="press ml-auto flex items-center gap-2 rounded-full bg-gradient-to-r from-rose-500 to-rose-600 px-5 py-2.5 text-sm font-semibold text-white shadow-[0_18px_40px_-16px_rgba(244,63,94,0.9)] hover:brightness-110 disabled:opacity-60"
              >
                <Trash2 className="h-4 w-4" />
                {busy ? "Deleting…" : bulk ? `Delete ${count} files` : "Delete file"}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
