"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useState } from "react";
import { Avatar } from "@/components/Avatar";
import { useAppStore } from "@/store/useAppStore";
import { formatCount, timeAgo } from "@/lib/types";
import { Plus, X } from "lucide-react";

export function StoriesRail() {
  const stories = useAppStore((s) => s.stories);
  const users = useAppStore((s) => s.users);
  const me = useAppStore((s) => s.me);
  const pushToast = useAppStore((s) => s.pushToast);
  const setUploadOpen = useAppStore((s) => s.setUploadOpen);

  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const userById = (id: string) =>
    id === "me" ? me : users.find((u) => u.id === id);

  const ordered = [...stories].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );

  const go = useCallback(
    (dir: 1 | -1) => {
      setOpenIndex((current) => {
        if (current === null) return current;
        const next = current + dir;
        if (next < 0 || next >= ordered.length) return null;
        return next;
      });
    },
    [ordered.length],
  );

  useEffect(() => {
    if (openIndex === null) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenIndex(null);
      if (event.key === "ArrowRight") go(1);
      if (event.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openIndex, go]);

  useEffect(() => {
    if (openIndex === null) return;
    const timer = setTimeout(() => go(1), 5600);
    return () => clearTimeout(timer);
  }, [openIndex, go]);

  const activeIdx = openIndex ?? 0;
  const active = openIndex === null ? null : ordered[openIndex];
  const activeUser = active ? userById(active.userId) : null;

  return (
    <>
      <div className="no-scrollbar flex gap-3 overflow-x-auto px-3 py-3">
        <button
          type="button"
          onClick={() => setUploadOpen(true)}
          className="press group flex shrink-0 flex-col items-center gap-2"
        >
          <div className="relative">
            <Avatar
              name={me?.name ?? "You"}
              src={me?.avatarUrl}
              accent={me?.accent ?? "rose"}
              size="lg"
              glow
            />
            <span className="absolute -bottom-1 -right-1 grid h-6 w-6 place-items-center rounded-full border-2 border-obsidian-900 bg-gradient-to-br from-rose-400 to-violet-500 text-white shadow-lg">
              <Plus className="h-3.5 w-3.5" strokeWidth={3} />
            </span>
          </div>
          <span className="text-[11px] font-medium text-ink-300 group-hover:text-white">
            Your story
          </span>
        </button>

        {ordered.map((story, index) => {
          const user = userById(story.userId);
          if (!user) return null;
          return (
            <button
              key={story.id}
              type="button"
              onClick={() => setOpenIndex(index)}
              className="press group flex shrink-0 flex-col items-center gap-2"
            >
              <span className="rounded-2xl bg-gradient-to-br from-rose-400 via-fuchsia-400 to-violet-500 p-[2px]">
                <span className="block rounded-[14px] bg-obsidian-900 p-[2px]">
                  <Avatar
                    name={user.name}
                    src={user.avatarUrl}
                    accent={user.accent}
                    size="lg"
                  />
                </span>
              </span>
              <span className="max-w-[64px] truncate text-[11px] font-medium text-ink-300 group-hover:text-white">
                {user.name.split(" ")[0]}
              </span>
            </button>
          );
        })}
      </div>

      <AnimatePresence>
        {active && activeUser && (
          <motion.div
            className="fixed inset-0 z-70 grid place-items-center bg-obsidian-950/85 p-3 backdrop-blur-xl sm:p-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpenIndex(null)}
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              transition={{ type: "spring", stiffness: 320, damping: 30 }}
              onClick={(event) => event.stopPropagation()}
              className="relative h-[min(84dvh,720px)] w-full max-w-[420px] overflow-hidden rounded-[28px] border border-white/10 bg-obsidian-850 shadow-[0_50px_120px_-40px_rgba(0,0,0,0.95)]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={active.mediaUrl}
                alt={active.caption}
                className="h-full w-full object-cover"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-obsidian-950/80 via-transparent to-obsidian-950/90" />

              <div className="absolute inset-x-0 top-0 space-y-3 p-4">
                <div className="flex gap-1">
                  {ordered.map((story, index) => (
                    <span
                      key={story.id}
                      className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/25"
                    >
                      <motion.span
                        key={`${story.id}-${activeIdx}`}
                        className="block h-full bg-white"
                        initial={{ width: index < activeIdx ? "100%" : "0%" }}
                        animate={{
                          width:
                            index < activeIdx
                              ? "100%"
                              : index === activeIdx
                                ? "100%"
                                : "0%",
                        }}
                        transition={{
                          duration: index === activeIdx ? 5.6 : 0.3,
                          ease: "linear",
                        }}
                      />
                    </span>
                  ))}
                </div>

                <div className="flex items-center gap-3">
                  <Avatar
                    name={activeUser.name}
                    src={activeUser.avatarUrl}
                    accent={activeUser.accent}
                    size="sm"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-white">
                      {activeUser.name}
                    </p>
                    <p className="text-[11px] text-ink-300">
                      {timeAgo(active.createdAt)} ·{" "}
                      {formatCount(active.views)} views
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label="Close story"
                    onClick={() => setOpenIndex(null)}
                    className="press ml-auto grid h-9 w-9 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="absolute inset-x-0 bottom-0 flex items-center gap-2 p-4">
                <input
                  placeholder="Reply to story…"
                  onKeyDown={(event) => {
                    if (event.key === "Enter" && event.currentTarget.value.trim()) {
                      pushToast({
                        title: "Reply sent",
                        description: `To ${activeUser.name}`,
                        tone: "success",
                      });
                      event.currentTarget.value = "";
                    }
                  }}
                  className="h-11 flex-1 rounded-full border border-white/15 bg-white/8 px-4 text-sm text-white placeholder:text-ink-500 backdrop-blur"
                />
                <button
                  type="button"
                  aria-label="React to story"
                  onClick={() =>
                    pushToast({
                      title: "❤️ Sent",
                      description: `${activeUser.name} will see your reaction`,
                      tone: "success",
                    })
                  }
                  className="press grid h-11 w-11 place-items-center rounded-full border border-white/15 bg-white/8 text-lg hover:bg-white/16"
                >
                  ❤️
                </button>
              </div>

              <button
                type="button"
                aria-label="Previous story"
                onClick={() => go(-1)}
                className="absolute inset-y-0 left-0 w-1/3 cursor-pointer"
              />
              <button
                type="button"
                aria-label="Next story"
                onClick={() => go(1)}
                className="absolute inset-y-0 right-0 w-1/3 cursor-pointer"
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
