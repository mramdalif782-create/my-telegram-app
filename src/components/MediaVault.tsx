"use client";

import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import {
  Check,
  CheckSquare,
  Download,
  Eye,
  FileText,
  Film,
  Heart,
  Image as ImageIcon,
  LayoutGrid,
  Link2,
  List,
  Loader2,
  MoreVertical,
  Music,
  Search,
  Square,
  Star,
  Trash2,
  UploadCloud,
  Users,
  X,
} from "lucide-react";
import { DeleteDialog } from "@/components/DeleteDialog";
import { MediaLightbox, type LightboxAsset } from "@/components/MediaLightbox";
import { useAppStore } from "@/store/useAppStore";
import {
  formatBytes,
  formatCount,
  timeAgo,
  type MediaAsset,
  type MediaKind,
} from "@/lib/types";

type Filter = "all" | MediaKind | "favorites";

const FILTERS: { key: Filter; label: string; icon: typeof ImageIcon }[] = [
  { key: "all", label: "Everything", icon: LayoutGrid },
  { key: "photo", label: "Photos", icon: ImageIcon },
  { key: "video", label: "Videos", icon: Film },
  { key: "audio", label: "Audio", icon: Music },
  { key: "document", label: "Documents", icon: FileText },
  { key: "favorites", label: "Favourites", icon: Star },
];

const QUOTA = 4 * 1024 * 1024 * 1024;

const MIME_FOR: Record<MediaKind, string> = {
  photo: "image/jpeg",
  video: "video/mp4",
  audio: "audio/mpeg",
  document: "application/pdf",
};

export function MediaVault() {
  const media = useAppStore((s) => s.media);
  const chats = useAppStore((s) => s.chats);
  const users = useAppStore((s) => s.users);
  const published = useAppStore((s) => s.published);
  const openUpload = useAppStore((s) => s.openUpload);
  const openChat = useAppStore((s) => s.openChat);
  const toggleFavorite = useAppStore((s) => s.toggleFavorite);
  const removeMedia = useAppStore((s) => s.removeMedia);
  const removeMediaBulk = useAppStore((s) => s.removeMediaBulk);
  const publishAndShare = useAppStore((s) => s.publishAndShare);
  const pushToast = useAppStore((s) => s.pushToast);
  const selectMode = useAppStore((s) => s.selectMode);
  const selectedIds = useAppStore((s) => s.selectedIds);
  const setSelectMode = useAppStore((s) => s.setSelectMode);
  const toggleSelect = useAppStore((s) => s.toggleSelect);
  const selectAllIn = useAppStore((s) => s.selectAllIn);
  const clearSelection = useAppStore((s) => s.clearSelection);

  const [filter, setFilter] = useState<Filter>("all");
  const [layout, setLayout] = useState<"grid" | "list">("grid");
  const [query, setQuery] = useState("");
  const [asset, setAsset] = useState<LightboxAsset | null>(null);
  const [menuFor, setMenuFor] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<{ ids: string[] } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuFor(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const counts = useMemo(() => {
    const map: Record<string, number> = {
      all: media.length,
      photo: 0,
      video: 0,
      audio: 0,
      document: 0,
      favorites: 0,
    };
    for (const item of media) {
      map[item.kind] = (map[item.kind] ?? 0) + 1;
      if (item.isFavorite) map.favorites += 1;
    }
    return map;
  }, [media]);

  const totalBytes = useMemo(
    () => media.reduce((sum, item) => sum + item.fileSize, 0),
    [media],
  );
  const usedPercent = Math.min(100, Math.max(3, Math.round((totalBytes / QUOTA) * 100)));

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return media.filter((item) => {
      if (filter === "favorites" && !item.isFavorite) return false;
      if (filter !== "all" && filter !== "favorites" && item.kind !== filter)
        return false;
      if (!needle) return true;
      return (
        item.fileName.toLowerCase().includes(needle) ||
        item.caption.toLowerCase().includes(needle)
      );
    });
  }, [media, filter, query]);

  const selectedCount = selectedIds.length;
  const allVisibleSelected =
    visible.length > 0 && visible.every((item) => selectedIds.includes(item.id));
  const confirmAssets = confirm
    ? media.filter((item) => confirm.ids.includes(item.id))
    : [];
  const confirmSingle = confirmAssets.length === 1 ? confirmAssets[0] : undefined;

  const chatName = (id: string) =>
    chats.find((c) => c.id === id)?.name ?? "Unsorted";
  const userName = (id: string) =>
    id === "me" ? "You" : (users.find((u) => u.id === id)?.name.split(" ")[0] ?? "Member");

  const publish = (item: MediaAsset) =>
    publishAndShare({
      mediaAssetId: item.id,
      title: item.caption || item.fileName,
      description: item.caption,
      fileName: item.fileName,
      mimeType: MIME_FOR[item.kind],
      size: item.fileSize,
      thumbUrl: item.thumbUrl || item.url,
      url: item.url,
      category: item.kind,
    });

  const publicLinkFor = (mediaAssetId: string) =>
    published.find((file) => file.mediaAssetId === mediaAssetId);

  const copyPublicLink = async (mediaAssetId: string) => {
    const file = publicLinkFor(mediaAssetId);
    if (!file) {
      pushToast({
        title: "No public link yet",
        description: "Use “Publish download link” first",
      });
      return;
    }
    try {
      await navigator.clipboard?.writeText(
        `${window.location.origin}/download/${file.slug}`,
      );
      pushToast({ title: "Public link copied", tone: "success" });
    } catch {
      pushToast({ title: "Clipboard blocked by the browser", tone: "error" });
    }
  };

  const askDelete = (ids: string[]) => {
    setMenuFor(null);
    setConfirm({ ids });
  };

  const runDelete = async () => {
    if (!confirm) return;
    setBusy(true);
    if (confirm.ids.length === 1) await removeMedia(confirm.ids[0]);
    else await removeMediaBulk(confirm.ids);
    setBusy(false);
    setConfirm(null);
  };

  const cardClick = (item: MediaAsset) => {
    if (selectMode) {
      toggleSelect(item.id);
      return;
    }
    setAsset({ ...item, thumbUrl: item.thumbUrl || item.url });
  };

  return (
    <div className="flex h-full min-h-0 flex-col">
      <header className="border-b border-white/8 px-4 py-4 sm:px-5">
        <div className="flex flex-wrap items-center gap-3">
          <div className="min-w-0 flex-1">
            <h1 className="text-[19px] font-semibold tracking-tight text-white">
              Media Vault
            </h1>
            <p className="mt-0.5 text-[11.5px] text-ink-500">
              {media.length} assets · {formatBytes(totalBytes)} of{" "}
              {formatBytes(QUOTA)} used · {counts.favorites} favourites
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectMode(!selectMode)}
              className={`press flex items-center gap-1.5 rounded-full border px-3.5 py-2.5 text-xs font-semibold transition ${
                selectMode
                  ? "border-rose-400/50 bg-rose-500/15 text-rose-100"
                  : "border-white/8 bg-white/6 text-ink-300 hover:bg-white/12 hover:text-white"
              }`}
            >
              {selectMode ? (
                <CheckSquare className="h-4 w-4" />
              ) : (
                <Square className="h-4 w-4" />
              )}
              {selectMode ? "Done" : "Select"}
            </button>
            <div className="flex items-center gap-1 rounded-2xl border border-white/8 bg-white/6 p-1">
              {(["grid", "list"] as const).map((mode) => {
                const Icon = mode === "grid" ? LayoutGrid : List;
                return (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setLayout(mode)}
                    aria-label={`${mode} view`}
                    className={`press grid h-8 w-8 place-items-center rounded-xl ${
                      layout === mode
                        ? "bg-gradient-to-br from-rose-400/30 to-violet-500/30 text-white"
                        : "text-ink-500 hover:text-white"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => openUpload([], "ch_atelier")}
              className="press flex items-center gap-2 rounded-full bg-gradient-to-r from-rose-400 to-violet-500 px-4 py-2.5 text-sm font-semibold text-white shadow-[0_18px_40px_-16px_rgba(244,114,182,0.9)]"
            >
              <UploadCloud className="h-4 w-4" />
              Upload
            </button>
          </div>
        </div>

        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/8">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-rose-400 via-pink-400 to-violet-500"
            animate={{ width: `${usedPercent}%` }}
            transition={{ duration: 0.5, ease: "easeOut" }}
          />
        </div>

        <AnimatePresence>
          {selectMode && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="mt-3 flex flex-wrap items-center gap-2 rounded-2xl border border-rose-400/25 bg-rose-500/8 px-3 py-2.5">
                <span className="text-xs font-semibold text-white">
                  {selectedCount} selected
                </span>
                <button
                  type="button"
                  onClick={() => selectAllIn(visible.map((item) => item.id))}
                  className="press rounded-full border border-white/10 bg-white/8 px-3 py-1.5 text-[11px] font-medium text-ink-200 hover:bg-white/16 hover:text-white"
                >
                  {allVisibleSelected ? "Deselect all" : "Select all"}
                </button>
                <button
                  type="button"
                  onClick={clearSelection}
                  disabled={selectedCount === 0}
                  className="press rounded-full border border-white/10 bg-white/8 px-3 py-1.5 text-[11px] font-medium text-ink-200 hover:bg-white/16 hover:text-white disabled:opacity-40"
                >
                  Clear
                </button>
                <button
                  type="button"
                  onClick={() => askDelete(selectedIds)}
                  disabled={selectedCount === 0}
                  className="press ml-auto flex items-center gap-1.5 rounded-full bg-gradient-to-r from-rose-500 to-rose-600 px-3.5 py-1.5 text-[11px] font-semibold text-white shadow-[0_14px_34px_-14px_rgba(244,63,94,0.95)] disabled:opacity-40"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete {selectedCount > 0 ? selectedCount : ""}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          {FILTERS.map((item) => {
            const Icon = item.icon;
            const active = filter === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setFilter(item.key)}
                className={`press flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                  active
                    ? "border-rose-400/50 bg-rose-500/15 text-rose-100"
                    : "border-white/8 bg-white/5 text-ink-300 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {item.label}
                <span className="tabular-nums text-[10px] opacity-70">
                  {counts[item.key] ?? 0}
                </span>
              </button>
            );
          })}
          <div className="ml-auto flex min-w-[180px] items-center gap-2 rounded-full border border-white/8 bg-white/6 px-3 py-1.5">
            <Search className="h-3.5 w-3.5 text-ink-500" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Filter vault…"
              className="w-full bg-transparent text-xs text-white placeholder:text-ink-500"
            />
          </div>
        </div>
      </header>

      <div className="thin-scroll min-h-0 flex-1 overflow-y-auto p-4 sm:p-5">
        {media.length === 0 ? (
          <div className="grid h-full place-items-center py-20 text-center">
            <div>
              <span className="mx-auto grid h-16 w-16 place-items-center rounded-3xl bg-gradient-to-br from-rose-400/20 to-violet-500/20 text-rose-100">
                <UploadCloud className="h-7 w-7" />
              </span>
              <p className="mt-4 text-sm font-semibold text-white">
                Your vault is empty
              </p>
              <p className="mt-1 text-xs text-ink-500">
                Everything you delete leaves the vault instantly — upload something
                new to fill it again.
              </p>
              <button
                type="button"
                onClick={() => openUpload([], "ch_atelier")}
                className="press accent-grad mt-4 rounded-full px-5 py-2.5 text-sm font-semibold text-white"
              >
                Upload media
              </button>
            </div>
          </div>
        ) : visible.length === 0 ? (
          <div className="grid h-full place-items-center py-20 text-center">
            <div>
              <p className="text-sm font-semibold text-white">No files match</p>
              <p className="mt-1 text-xs text-ink-500">
                Try a different filter or clear the search.
              </p>
              <button
                type="button"
                onClick={() => {
                  setFilter("all");
                  setQuery("");
                }}
                className="press mt-4 rounded-full border border-white/10 bg-white/8 px-4 py-2 text-xs font-medium text-white hover:bg-white/16"
              >
                Reset filters
              </button>
            </div>
          </div>
        ) : layout === "grid" ? (
          <LayoutGroup>
            <motion.div
              layout
              className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4"
            >
              <AnimatePresence>
                {visible.map((item, index) => {
                  const selected = selectedIds.includes(item.id);
                  const publicFile = publicLinkFor(item.id);
                  return (
                    <motion.div
                      key={item.id}
                      layout
                      initial={{ opacity: 0, scale: 0.96 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.94 }}
                      transition={{ duration: 0.2, delay: Math.min(index * 0.02, 0.18) }}
                      className={`group relative rounded-2xl border bg-white/5 transition ${
                        selected
                          ? "border-rose-400/70 ring-2 ring-rose-400/40"
                          : "border-white/8 hover:border-rose-400/30"
                      } ${menuFor === item.id ? "z-30" : ""}`}
                    >
                      <button
                        type="button"
                        aria-label={selected ? `Deselect ${item.fileName}` : `Select ${item.fileName}`}
                        aria-pressed={selected}
                        onClick={(event) => {
                          event.stopPropagation();
                          if (!selectMode) setSelectMode(true);
                          toggleSelect(item.id);
                        }}
                        className={`absolute left-2 top-2 z-20 grid h-6 w-6 place-items-center rounded-lg border transition ${
                          selected
                            ? "border-transparent bg-gradient-to-br from-rose-400 to-violet-500 text-white"
                            : "border-white/30 bg-obsidian-950/75 text-transparent backdrop-blur hover:border-white/60"
                        } ${selectMode ? "opacity-100" : "opacity-0 group-hover:opacity-100"}`}
                      >
                        <Check className="h-3.5 w-3.5" strokeWidth={3} />
                      </button>

                      <div className="absolute right-2 top-2 z-20 flex items-center gap-1">
                        <button
                          type="button"
                          aria-label={`Delete ${item.fileName}`}
                          onClick={(event) => {
                            event.stopPropagation();
                            askDelete([item.id]);
                          }}
                          className="press grid h-7 w-7 place-items-center rounded-full bg-obsidian-950/80 text-ink-200 backdrop-blur transition hover:bg-rose-500/85 hover:text-white"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          aria-label={`More actions for ${item.fileName}`}
                          onClick={(event) => {
                            event.stopPropagation();
                            setMenuFor(menuFor === item.id ? null : item.id);
                          }}
                          className={`press grid h-7 w-7 place-items-center rounded-full bg-obsidian-950/80 backdrop-blur transition hover:bg-white/25 hover:text-white ${
                            menuFor === item.id ? "text-white" : "text-ink-200"
                          }`}
                        >
                          <MoreVertical className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <AnimatePresence>
                        {menuFor === item.id && (
                          <MediaMenu
                            item={item}
                            isFavorite={item.isFavorite}
                            publicSlug={publicFile?.slug}
                            onClose={() => setMenuFor(null)}
                            onPreview={() => {
                              setMenuFor(null);
                              setAsset({ ...item, thumbUrl: item.thumbUrl || item.url });
                            }}
                            onToggleFavorite={() => {
                              setMenuFor(null);
                              toggleFavorite(item.id);
                            }}
                            onPublish={() => {
                              setMenuFor(null);
                              void publish(item);
                            }}
                            onCopyLink={() => {
                              setMenuFor(null);
                              void copyPublicLink(item.id);
                            }}
                            onDelete={() => askDelete([item.id])}
                          />
                        )}
                      </AnimatePresence>

                      <button
                        type="button"
                        onClick={() => cardClick(item)}
                        className="block w-full text-left"
                      >
                        <div className="relative aspect-square overflow-hidden rounded-t-2xl bg-obsidian-950/70">
                          {item.kind === "photo" && item.url ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={item.url}
                              alt={item.fileName}
                              loading="lazy"
                              className={`h-full w-full object-cover transition duration-500 ${
                                selected ? "scale-95" : "group-hover:scale-105"
                              }`}
                            />
                          ) : item.kind === "video" && (item.thumbUrl || item.url) ? (
                            <>
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={item.thumbUrl || item.url}
                                alt={item.fileName}
                                loading="lazy"
                                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                              />
                              <span className="absolute inset-0 grid place-items-center">
                                <span className="grid h-11 w-11 place-items-center rounded-full bg-white/20 backdrop-blur ring-1 ring-white/40">
                                  <Film className="h-5 w-5 text-white" />
                                </span>
                              </span>
                            </>
                          ) : (
                            <span className="grid h-full place-items-center">
                              <span className="grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-rose-400/25 to-violet-500/25 text-rose-100">
                                {item.kind === "audio" ? (
                                  <Music className="h-6 w-6" />
                                ) : (
                                  <FileText className="h-6 w-6" />
                                )}
                              </span>
                            </span>
                          )}

                          {item.isFavorite && (
                            <span className="absolute bottom-2 left-2 grid h-6 w-6 place-items-center rounded-full bg-rose-500/90 text-white shadow-lg">
                              <Heart className="h-3 w-3" fill="currentColor" />
                            </span>
                          )}
                          {publicFile && (
                            <span className="absolute bottom-2 right-2 flex items-center gap-1 rounded-full bg-obsidian-950/85 px-2 py-1 text-[9px] font-semibold uppercase tracking-wide text-rose-200 backdrop-blur">
                              <Link2 className="h-2.5 w-2.5" /> public
                            </span>
                          )}
                        </div>

                        <div className="space-y-1 p-3">
                          <p className="truncate text-xs font-semibold text-white">
                            {item.fileName}
                          </p>
                          <p className="flex items-center gap-1.5 text-[10px] text-ink-500">
                            {formatBytes(item.fileSize)}
                            {item.durationSec ? ` · ${item.durationSec}s` : ""}
                            <span className="ml-auto">{timeAgo(item.createdAt)}</span>
                          </p>
                        </div>
                      </button>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </motion.div>
          </LayoutGroup>
        ) : (
          <div className="space-y-2">
            {visible.map((item) => {
              const selected = selectedIds.includes(item.id);
              const publicFile = publicLinkFor(item.id);
              return (
                <div
                  key={item.id}
                  className={`group relative flex items-center gap-3 rounded-2xl border p-3 transition ${
                    selected
                      ? "border-rose-400/60 bg-rose-500/10"
                      : "border-white/8 bg-white/5 hover:border-rose-400/30 hover:bg-white/8"
                  } ${menuFor === item.id ? "z-30" : ""}`}
                >
                  <button
                    type="button"
                    aria-label={selected ? `Deselect ${item.fileName}` : `Select ${item.fileName}`}
                    aria-pressed={selected}
                    onClick={() => {
                      if (!selectMode) setSelectMode(true);
                      toggleSelect(item.id);
                    }}
                    className={`press grid h-6 w-6 shrink-0 place-items-center rounded-lg border transition ${
                      selected
                        ? "border-transparent bg-gradient-to-br from-rose-400 to-violet-500 text-white"
                        : "border-white/20 bg-white/5 text-transparent hover:border-white/50"
                    }`}
                  >
                    <Check className="h-3.5 w-3.5" strokeWidth={3} />
                  </button>

                  <button
                    type="button"
                    onClick={() => cardClick(item)}
                    className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-white/8 bg-obsidian-950/70"
                  >
                    {item.kind === "photo" && item.url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={item.url}
                        alt={item.fileName}
                        className="h-full w-full object-cover"
                      />
                    ) : item.kind === "video" && (item.thumbUrl || item.url) ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={item.thumbUrl || item.url}
                        alt={item.fileName}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span className="grid h-full place-items-center text-rose-100">
                        {item.kind === "audio" ? (
                          <Music className="h-5 w-5" />
                        ) : (
                          <FileText className="h-5 w-5" />
                        )}
                      </span>
                    )}
                  </button>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-white">
                      {item.fileName}
                    </p>
                    <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-ink-500">
                      <span className="capitalize">{item.kind}</span>·
                      <span>{formatBytes(item.fileSize)}</span>·
                      <span>{userName(item.uploaderId)}</span>·
                      <span>{timeAgo(item.createdAt)}</span>
                      <span className="rounded-full bg-white/8 px-1.5 py-0.5">
                        {chatName(item.chatId)}
                      </span>
                      {publicFile && (
                        <a
                          href={`/download/${publicFile.slug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1 rounded-full bg-rose-500/15 px-1.5 py-0.5 text-rose-200 hover:bg-rose-500/25"
                        >
                          <Link2 className="h-2.5 w-2.5" /> public link
                        </a>
                      )}
                    </p>
                  </div>

                  <div className="relative flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => askDelete([item.id])}
                      aria-label={`Delete ${item.fileName}`}
                      className="press grid h-8 w-8 place-items-center rounded-xl text-ink-400 transition hover:bg-rose-500/20 hover:text-rose-200"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setMenuFor(menuFor === item.id ? null : item.id)}
                      aria-label={`More actions for ${item.fileName}`}
                      className={`press grid h-8 w-8 place-items-center rounded-xl transition hover:bg-white/10 hover:text-white ${
                        menuFor === item.id ? "bg-white/10 text-white" : "text-ink-400"
                      }`}
                    >
                      <MoreVertical className="h-4 w-4" />
                    </button>
                    <AnimatePresence>
                      {menuFor === item.id && (
                        <MediaMenu
                          align="right"
                          item={item}
                          isFavorite={item.isFavorite}
                          publicSlug={publicFile?.slug}
                          onClose={() => setMenuFor(null)}
                          onPreview={() => {
                            setMenuFor(null);
                            setAsset({ ...item, thumbUrl: item.thumbUrl || item.url });
                          }}
                          onToggleFavorite={() => {
                            setMenuFor(null);
                            toggleFavorite(item.id);
                          }}
                          onPublish={() => {
                            setMenuFor(null);
                            void publish(item);
                          }}
                          onCopyLink={() => {
                            setMenuFor(null);
                            void copyPublicLink(item.id);
                          }}
                          onDelete={() => askDelete([item.id])}
                        />
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {media.length > 0 && (
          <div className="mt-6 flex items-center gap-3 rounded-2xl border border-white/8 bg-gradient-to-r from-rose-500/10 to-violet-500/10 p-4">
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-white/10 text-rose-100">
              <Users className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-white">
                {formatCount(media.length * 137)} vault views this month
              </p>
              <p className="text-[11px] text-ink-500">
                {formatBytes(totalBytes)} stored · deletions free space immediately
              </p>
            </div>
            <span className="hidden items-center gap-1.5 rounded-full bg-white/8 px-3 py-1.5 text-[10px] font-medium text-ink-300 sm:flex">
              <Loader2 className="h-3 w-3 animate-spin" /> syncing
            </span>
          </div>
        )}
      </div>

      <MediaLightbox asset={asset} onClose={() => setAsset(null)} />

      <DeleteDialog
        open={Boolean(confirm)}
        count={confirm?.ids.length ?? 0}
        fileName={confirmSingle?.fileName}
        fileSize={confirmAssets.reduce((sum, item) => sum + item.fileSize, 0)}
        thumbUrl={confirmSingle?.thumbUrl || confirmSingle?.url}
        busy={busy}
        onCancel={() => setConfirm(null)}
        onConfirm={() => void runDelete()}
      />
    </div>
  );
}

function MediaMenu({
  item,
  isFavorite,
  publicSlug,
  align = "left",
  onClose,
  onPreview,
  onToggleFavorite,
  onPublish,
  onCopyLink,
  onDelete,
}: {
  item: MediaAsset;
  isFavorite: boolean;
  publicSlug?: string;
  align?: "left" | "right";
  onClose: () => void;
  onPreview: () => void;
  onToggleFavorite: () => void;
  onPublish: () => void;
  onCopyLink: () => void;
  onDelete: () => void;
}) {
  const rows = [
    { label: "Preview file", icon: Eye, run: onPreview, danger: false },
    {
      label: isFavorite ? "Remove from favourites" : "Add to favourites",
      icon: Star,
      run: onToggleFavorite,
      danger: false,
    },
    {
      label: "Publish download link",
      icon: Link2,
      run: onPublish,
      danger: false,
    },
  ];

  if (publicSlug) {
    rows.push({
      label: "Copy public link",
      icon: Link2,
      run: onCopyLink,
      danger: false,
    });
  }

  if (item.url) {
    rows.push({
      label: "Download original",
      icon: Download,
      run: onClose,
      danger: false,
    });
  }

  return (
    <>
      <button
        type="button"
        aria-label="Close menu"
        onClick={(event) => {
          event.stopPropagation();
          onClose();
        }}
        className="fixed inset-0 z-20 cursor-default"
      />
      <motion.div
        initial={{ opacity: 0, y: -6, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -4, scale: 0.98 }}
        transition={{ duration: 0.14 }}
        onClick={(event) => event.stopPropagation()}
        className={`absolute top-11 z-30 w-56 overflow-hidden rounded-2xl border border-white/10 bg-obsidian-800/95 p-1.5 shadow-[0_40px_90px_-30px_rgba(0,0,0,0.95)] backdrop-blur-xl ${
          align === "right" ? "right-0" : "right-0"
        }`}
      >
        <p className="truncate px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-ink-500">
          {item.fileName}
        </p>
        {rows.map((row) => {
          const Icon = row.icon;
          return (
            <button
              key={row.label}
              type="button"
              onClick={row.run}
              className="press flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-sm text-ink-200 hover:bg-white/10 hover:text-white"
            >
              <Icon className="h-4 w-4" />
              {row.label}
            </button>
          );
        })}
        <span className="my-1 block h-px bg-white/8" />
        <button
          type="button"
          onClick={onDelete}
          className="press flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-sm text-rose-300 hover:bg-rose-500/15 hover:text-rose-200"
        >
          <Trash2 className="h-4 w-4" />
          Delete file
        </button>
      </motion.div>
    </>
  );
}
