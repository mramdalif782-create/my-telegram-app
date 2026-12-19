"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  AtSign,
  Bookmark,
  Image as ImageIcon,
  Megaphone,
  MessagesSquare,
  Search,
  Settings as SettingsIcon,
  Sparkles,
} from "lucide-react";
import { Avatar } from "@/components/Avatar";
import { ChatList } from "@/components/ChatList";
import { ChatWindow } from "@/components/ChatWindow";
import { InfoPanel } from "@/components/InfoPanel";
import { MediaVault } from "@/components/MediaVault";
import { SearchOverlay, Toasts } from "@/components/Overlays";
import { SettingsNav, SettingsPanel } from "@/components/SettingsPanel";
import { VaultSidebar } from "@/components/VaultSidebar";
import { UploadModal } from "@/components/UploadModal";
import { useAppStore } from "@/store/useAppStore";
import type { BootstrapData, TabKey } from "@/lib/types";

const useIsoLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

const RAIL: { key: TabKey; label: string; icon: typeof AtSign }[] = [
  { key: "chats", label: "All chats", icon: MessagesSquare },
  { key: "channels", label: "Channels", icon: Megaphone },
  { key: "direct", label: "Direct messages", icon: AtSign },
  { key: "media", label: "Media vault", icon: ImageIcon },
  { key: "saved", label: "Saved messages", icon: Bookmark },
  { key: "settings", label: "Settings", icon: SettingsIcon },
];

export function AppShell({ initialData }: { initialData: BootstrapData }) {
  const init = useAppStore((s) => s.init);
  const activeTab = useAppStore((s) => s.activeTab);
  const setTab = useAppStore((s) => s.setTab);
  const mobileView = useAppStore((s) => s.mobileView);
  const infoOpen = useAppStore((s) => s.infoOpen);
  const chats = useAppStore((s) => s.chats);
  const me = useAppStore((s) => s.me);
  const setAccent = useAppStore((s) => s.setAccent);
  const setInfoOpen = useAppStore((s) => s.setInfoOpen);
  const pushToast = useAppStore((s) => s.pushToast);

  const [searchOpen, setSearchOpen] = useState(false);
  const booted = useRef(false);

  useIsoLayoutEffect(() => {
    if (booted.current) return;
    booted.current = true;
    init(initialData);
    const savedAccent =
      typeof localStorage !== "undefined"
        ? localStorage.getItem("atelier.accent")
        : null;
    if (savedAccent) setAccent(savedAccent);
  }, [init, initialData, setAccent]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen((open) => !open);
      }
      if (event.key === "Escape") setSearchOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const totalUnread = useMemo(
    () => chats.reduce((sum, chat) => sum + chat.unreadCount, 0),
    [chats],
  );

  const isChatTab =
    activeTab === "chats" || activeTab === "channels" || activeTab === "direct" || activeTab === "saved";
  const isWorkspace = activeTab === "media" || activeTab === "settings";

  const middleClass = isWorkspace
    ? "hidden lg:flex"
    : mobileView === "list"
      ? "flex"
      : "hidden lg:flex";
  const mainClass = isWorkspace
    ? "flex"
    : mobileView === "chat"
      ? "flex"
      : "hidden lg:flex";

  return (
    <div className="aurora relative h-dvh w-full overflow-hidden">
      <div className="pointer-events-none absolute inset-0 grid-noise opacity-60" />
      <div className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-rose-500/20 blur-[110px] animate-float-slow" />
      <div className="pointer-events-none absolute right-0 top-1/3 h-80 w-80 rounded-full bg-violet-500/20 blur-[120px] animate-float-slow" />

      <div className="relative z-10 flex h-full gap-3 p-0 sm:p-3">
        {/* Icon rail */}
        <nav className="hidden w-[76px] shrink-0 flex-col items-center gap-1 rounded-3xl border border-white/8 bg-obsidian-900/60 py-4 backdrop-blur-xl lg:flex">
          <div className="mb-2 grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-rose-400 via-pink-500 to-violet-500 shadow-[0_16px_40px_-14px_rgba(244,114,182,0.9)]">
            <Sparkles className="h-5 w-5 text-white" />
          </div>

          <button
            type="button"
            aria-label="Search"
            onClick={() => setSearchOpen(true)}
            className="press mb-2 grid h-10 w-10 place-items-center rounded-2xl text-ink-300 hover:bg-white/8 hover:text-white"
          >
            <Search className="h-5 w-5" />
          </button>

          {RAIL.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                title={item.label}
                aria-label={item.label}
                onClick={() => setTab(item.key)}
                className={`press relative grid h-11 w-11 place-items-center rounded-2xl transition ${
                  active
                    ? "bg-gradient-to-br from-rose-500/25 to-violet-500/20 text-white ring-1 ring-rose-400/30"
                    : "text-ink-400 hover:bg-white/8 hover:text-white"
                }`}
              >
                <Icon className="h-5 w-5" />
                {item.key === "chats" && totalUnread > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-gradient-to-r from-rose-400 to-violet-500 px-1 text-[10px] font-bold text-white shadow-lg">
                    {totalUnread}
                  </span>
                )}
              </button>
            );
          })}

          <div className="mt-auto flex flex-col items-center gap-3">
            <button
              type="button"
              aria-label="Your profile"
              onClick={() => setTab("settings")}
              className="press"
            >
              <Avatar
                name={me?.name ?? "You"}
                src={me?.avatarUrl}
                accent="rose"
                size="md"
                online
                glow
              />
            </button>
            <button
              type="button"
              onClick={() => pushToast({ title: "Press ⌘K anywhere to search" })}
              className="press grid h-9 w-9 place-items-center rounded-2xl text-ink-500 hover:bg-white/8 hover:text-white"
              aria-label="Shortcuts"
            >
              <Search className="h-4 w-4" />
            </button>
          </div>
        </nav>

        {/* Middle column */}
        <div
          className={`${middleClass} glass-deep min-h-0 w-full flex-col overflow-hidden rounded-none pb-[68px] sm:rounded-3xl lg:w-[340px] lg:pb-0 xl:w-[372px]`}
        >
          {activeTab === "media" ? (
            <VaultSidebar />
          ) : activeTab === "settings" ? (
            <SettingsNav />
          ) : (
            <ChatList />
          )}
        </div>

        {/* Main area */}
        <div
          className={`${mainClass} glass-deep relative min-h-0 flex-1 flex-col overflow-hidden rounded-none sm:rounded-3xl`}
        >
          {activeTab === "media" ? (
            <MediaVault />
          ) : activeTab === "settings" ? (
            <SettingsPanel />
          ) : (
            <ChatWindow />
          )}
        </div>

        {infoOpen && isChatTab && (
          <>
            <div className="hidden xl:flex">
              <InfoPanel />
            </div>
            <div
              className="fixed inset-0 z-60 flex bg-obsidian-950/75 p-3 backdrop-blur-sm xl:hidden"
              onClick={() => setInfoOpen(false)}
            >
              <div className="mx-auto mt-14 flex h-[calc(100dvh-6rem)] w-full max-w-md">
                <InfoPanel />
              </div>
            </div>
          </>
        )}
      </div>

      {/* Mobile bottom navigation */}
      <nav
        className={`safe-bottom fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-obsidian-900/92 px-2 pb-1.5 pt-2 backdrop-blur-xl transition-transform lg:hidden ${
          mobileView === "chat" ? "translate-y-full" : "translate-y-0"
        }`}
      >
        <div className="flex items-center justify-between">
          {RAIL.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setTab(item.key)}
                className="press relative flex flex-1 flex-col items-center gap-1 rounded-2xl py-1.5"
                aria-label={item.label}
              >
                <span
                  className={`grid h-9 w-12 place-items-center rounded-2xl transition ${
                    active
                      ? "bg-gradient-to-br from-rose-500/25 to-violet-500/20 text-white ring-1 ring-rose-400/25"
                      : "text-ink-400"
                  }`}
                >
                  <Icon className="h-5 w-5" />
                </span>
                <span
                  className={`text-[9.5px] font-medium ${
                    active ? "text-white" : "text-ink-600"
                  }`}
                >
                  {item.label.split(" ")[0]}
                </span>
                {item.key === "chats" && totalUnread > 0 && (
                  <span className="absolute right-2 top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-gradient-to-r from-rose-400 to-violet-500 px-1 text-[9px] font-bold text-white">
                    {totalUnread}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </nav>

      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
      <UploadModal />
      <Toasts />
    </div>
  );
}
