"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Bell,
  Camera,
  Check,
  ChevronRight,
  Cloud,
  Download,
  HardDrive,
  KeyRound,
  LogOut,
  MonitorSmartphone,
  Moon,
  Palette,
  Shield,
  Sparkles,
  Star,
  Sun,
  Trash2,
  UploadCloud,
  UserRound,
  Volume2,
} from "lucide-react";
import { Avatar } from "@/components/Avatar";
import { useAppStore } from "@/store/useAppStore";
import { formatBytes, formatCount } from "@/lib/types";

const SECTIONS = [
  { key: "profile", label: "Profile", icon: UserRound },
  { key: "appearance", label: "Appearance", icon: Palette },
  { key: "privacy", label: "Privacy & Safety", icon: Shield },
  { key: "notifications", label: "Notifications", icon: Bell },
  { key: "storage", label: "Storage", icon: HardDrive },
  { key: "sessions", label: "Devices", icon: MonitorSmartphone },
];

const ACCENTS = [
  { key: "rose", label: "Rose Noir", from: "#fb7185", to: "#a78bfa" },
  { key: "violet", label: "Ultra Violet", from: "#a78bfa", to: "#e879f9" },
  { key: "sky", label: "Aurora Sky", from: "#38bdf8", to: "#818cf8" },
  { key: "emerald", label: "Emerald Hour", from: "#34d399", to: "#22d3ee" },
];

export function SettingsNav() {
  const section = useAppStore((s) => s.settingsSection);
  const setSection = useAppStore((s) => s.setSettingsSection);
  const media = useAppStore((s) => s.media);

  const counts: Record<string, string> = {
    storage: formatBytes(media.reduce((sum, item) => sum + item.fileSize, 0)),
    sessions: "3 active",
  };

  return (
    <div className="flex h-full min-h-0 flex-col">
      <header className="border-b border-white/8 px-4 pb-3 pt-4">
        <h1 className="text-[19px] font-semibold tracking-tight text-white">Settings</h1>
        <p className="text-[11px] text-ink-500">Profile, theme, privacy</p>
      </header>
      <div className="thin-scroll min-h-0 flex-1 overflow-y-auto p-2">
        {SECTIONS.map((item) => {
          const Icon = item.icon;
          const active = section === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setSection(item.key)}
              className={`press mb-0.5 flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left text-sm transition ${
                active
                  ? "bg-gradient-to-r from-rose-500/18 to-violet-500/12 text-white ring-1 ring-rose-400/25"
                  : "text-ink-300 hover:bg-white/6 hover:text-white"
              }`}
            >
              <Icon className={`h-4 w-4 ${active ? "text-rose-200" : ""}`} />
              <span className="flex-1">{item.label}</span>
              {counts[item.key] && (
                <span className="text-[10px] text-ink-500">{counts[item.key]}</span>
              )}
              <ChevronRight className="h-3.5 w-3.5 text-ink-600" />
            </button>
          );
        })}
      </div>
      <div className="border-t border-white/8 p-3 text-[10px] leading-relaxed text-ink-600">
        Atelier v3.4.0 · build 2026.02 · Obsidian theme
      </div>
    </div>
  );
}

function Toggle({
  label,
  description,
  defaultOn = false,
}: {
  label: string;
  description: string;
  defaultOn?: boolean;
}) {
  const [on, setOn] = useState(defaultOn);
  return (
    <button
      type="button"
      onClick={() => setOn((v) => !v)}
      className="press flex w-full items-center gap-4 rounded-2xl border border-white/8 bg-white/5 px-4 py-3 text-left hover:bg-white/8"
    >
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-medium text-white">{label}</span>
        <span className="mt-0.5 block text-[11px] text-ink-500">{description}</span>
      </span>
      <span
        className={`h-6 w-11 shrink-0 rounded-full p-0.5 transition ${
          on ? "bg-gradient-to-r from-rose-400 to-violet-500" : "bg-white/15"
        }`}
      >
        <span
          className={`block h-5 w-5 rounded-full bg-white transition-transform ${
            on ? "translate-x-5" : ""
          }`}
        />
      </span>
    </button>
  );
}

export function SettingsPanel() {
  const me = useAppStore((s) => s.me);
  const setSection = useAppStore((s) => s.setSettingsSection);
  const media = useAppStore((s) => s.media);
  const chats = useAppStore((s) => s.chats);
  const accent = useAppStore((s) => s.accent);
  const setAccent = useAppStore((s) => s.setAccent);
  const section = useAppStore((s) => s.settingsSection);
  const pushToast = useAppStore((s) => s.pushToast);
  const openUpload = useAppStore((s) => s.openUpload);

  const storage = useMemo(
    () => ({
      photos: media.filter((m) => m.kind === "photo").reduce((s, m) => s + m.fileSize, 0),
      video: media.filter((m) => m.kind === "video").reduce((s, m) => s + m.fileSize, 0),
      audio: media.filter((m) => m.kind === "audio").reduce((s, m) => s + m.fileSize, 0),
      docs: media.filter((m) => m.kind === "document").reduce((s, m) => s + m.fileSize, 0),
    }),
    [media],
  );
  const totalStorage = Object.values(storage).reduce((a, b) => a + b, 0);
  const quota = 4 * 1024 * 1024 * 1024;
  const percent = Math.min(100, Math.round((totalStorage / quota) * 100));

  const panel = (
    <div className="glass rounded-3xl p-5">
      {section === "profile" && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-4">
            <div className="relative">
              <Avatar
                name={me?.name ?? "You"}
                src={me?.avatarUrl}
                accent="rose"
                size="xl"
                online
                glow
              />
              <button
                type="button"
                onClick={() => openUpload([], "ch_atelier")}
                className="press absolute -bottom-1 -right-1 grid h-8 w-8 place-items-center rounded-full border-2 border-obsidian-900 bg-gradient-to-br from-rose-400 to-violet-500 text-white"
                aria-label="Change avatar"
              >
                <Camera className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="text-xl font-semibold text-white">{me?.name}</h2>
              <p className="text-sm text-ink-500">@{me?.handle}</p>
              <p className="mt-2 max-w-xl text-sm text-ink-300">{me?.bio}</p>
            </div>
            <button
              type="button"
              onClick={() => pushToast({ title: "Profile editing is a demo action", tone: "default" })}
              className="press rounded-full border border-white/10 bg-white/8 px-4 py-2 text-sm font-medium text-white hover:bg-white/16"
            >
              Edit profile
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            {[
              { label: "Followers", value: formatCount(me?.followers ?? 0) },
              { label: "Vault assets", value: `${media.length}` },
              { label: "Active threads", value: `${chats.length}` },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-white/8 bg-white/5 px-4 py-3"
              >
                <p className="text-lg font-semibold text-white">{stat.value}</p>
                <p className="text-[11px] uppercase tracking-wide text-ink-500">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {[
              { label: "Display name", value: me?.name ?? "" },
              { label: "Username", value: `@${me?.handle ?? ""}` },
              { label: "Role", value: me?.role ?? "" },
              { label: "Phone", value: "+1 (415) •••-2288" },
            ].map((field) => (
              <label key={field.label} className="block">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-ink-500">
                  {field.label}
                </span>
                <input
                  defaultValue={field.value}
                  className="mt-1.5 w-full rounded-2xl border border-white/8 bg-white/6 px-3.5 py-2.5 text-sm text-white focus:border-rose-400/40 focus:bg-white/10"
                />
              </label>
            ))}
          </div>
        </div>
      )}

      {section === "appearance" && (
        <div className="space-y-5">
          <div>
            <h3 className="text-sm font-semibold text-white">Accent theme</h3>
            <p className="mt-1 text-[11px] text-ink-500">
              Applies to buttons, badges and glows across the app.
            </p>
            <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
              {ACCENTS.map((option) => (
                <button
                  key={option.key}
                  type="button"
                  onClick={() => {
                    setAccent(option.key);
                    pushToast({ title: `${option.label} applied`, tone: "success" });
                  }}
                  className={`press flex items-center gap-3 rounded-2xl border px-3.5 py-3 text-left ${
                    accent === option.key
                      ? "border-rose-400/50 bg-rose-500/12"
                      : "border-white/8 bg-white/5 hover:bg-white/10"
                  }`}
                >
                  <span
                    className="h-9 w-9 shrink-0 rounded-xl"
                    style={{
                      background: `linear-gradient(140deg, ${option.from}, ${option.to})`,
                    }}
                  />
                  <span className="flex-1 text-sm font-medium text-white">
                    {option.label}
                  </span>
                  {accent === option.key && (
                    <Check className="h-4 w-4 text-rose-200" />
                  )}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2">
            <Toggle label="Auto-play videos" description="Start muted playback in channel feeds" defaultOn />
            <Toggle label="Compact bubbles" description="Tighter spacing in message lists" />
            <Toggle label="Reduce motion" description="Minimise transitions and animations" />
            <Toggle label="High-quality uploads" description="Send originals instead of compressed copies" defaultOn />
          </div>

          <div className="flex flex-wrap gap-2">
            {[
              { label: "Dark Obsidian", icon: Moon, active: true },
              { label: "Soft Light", icon: Sun, active: false },
            ].map((mode) => {
              const Icon = mode.icon;
              return (
                <button
                  key={mode.label}
                  type="button"
                  disabled={!mode.active}
                  onClick={() =>
                    pushToast({
                      title: "Light mode is coming soon",
                      description: "Atelier ships obsidian-first for night-time creators",
                    })
                  }
                  className={`press flex items-center gap-2 rounded-full border px-4 py-2 text-sm ${
                    mode.active
                      ? "border-rose-400/50 bg-rose-500/15 text-rose-100"
                      : "border-white/8 bg-white/5 text-ink-500"
                  }`}
                >
                  <Icon className="h-4 w-4" /> {mode.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {section === "privacy" && (
        <div className="space-y-2.5">
          <Toggle label="Private vault by default" description="New uploads stay invisible to members" defaultOn />
          <Toggle label="Allow DMs from channels" description="Let subscribers start a conversation" />
          <Toggle label="Two-step verification" description="Require a code on new devices" defaultOn />
          <Toggle label="Read receipts" description="Show when you've opened a message" defaultOn />
          <Toggle label="Discoverable via username" description="Appear in global search results" defaultOn />
          <div className="mt-3 flex items-start gap-3 rounded-2xl border border-amber-400/25 bg-amber-500/10 p-4">
            <KeyRound className="mt-0.5 h-4 w-4 text-amber-200" />
            <p className="text-[11px] leading-relaxed text-amber-100/90">
              Your vault uses end-to-end encryption keys stored on this device. Clearing
              site data will require re-linking your session.
            </p>
          </div>
        </div>
      )}

      {section === "notifications" && (
        <div className="space-y-2.5">
          <Toggle label="Channel broadcasts" description="Push for new posts in The Atelier" defaultOn />
          <Toggle label="Mentions & replies" description="Only when someone tags you" defaultOn />
          <Toggle label="Vault activity" description="When a collaborator adds media" />
          <Toggle label="Sound effects" description="Subtle chime on send and receive" defaultOn />
          <div className="mt-3 flex items-center gap-3 rounded-2xl border border-white/8 bg-white/5 px-4 py-3">
            <Volume2 className="h-4 w-4 text-ink-300" />
            <div className="flex-1">
              <p className="text-sm font-medium text-white">Message tone</p>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
                <div className="h-full w-2/3 rounded-full bg-gradient-to-r from-rose-400 to-violet-400" />
              </div>
            </div>
            <button
              type="button"
              onClick={() => pushToast({ title: "Preview playing…", tone: "success" })}
              className="press rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/16"
            >
              Preview
            </button>
          </div>
        </div>
      )}

      {section === "storage" && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-white/8 bg-white/5 p-4">
            <div className="flex items-end justify-between">
              <div>
                <p className="text-2xl font-semibold text-white">
                  {formatBytes(totalStorage)}
                </p>
                <p className="text-[11px] text-ink-500">
                  of {formatBytes(quota)} creator quota used
                </p>
              </div>
              <Cloud className="h-5 w-5 text-rose-200" />
            </div>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-rose-400 via-pink-400 to-violet-500"
                style={{ width: `${Math.max(percent, 4)}%` }}
              />
            </div>
            <div className="mt-4 grid gap-2 sm:grid-cols-4">
              {[
                { label: "Photos", value: storage.photos, icon: Sparkles },
                { label: "Video", value: storage.video, icon: Download },
                { label: "Audio", value: storage.audio, icon: Volume2 },
                { label: "Docs", value: storage.docs, icon: Cloud },
              ].map((row) => {
                const Icon = row.icon;
                return (
                  <div
                    key={row.label}
                    className="rounded-xl border border-white/8 bg-white/5 px-3 py-2"
                  >
                    <Icon className="h-3.5 w-3.5 text-rose-200" />
                    <p className="mt-1.5 text-sm font-semibold text-white">
                      {formatBytes(row.value)}
                    </p>
                    <p className="text-[10px] text-ink-500">{row.label}</p>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => openUpload([], "ch_saved")}
              className="press flex items-center gap-2 rounded-full bg-gradient-to-r from-rose-400 to-violet-500 px-4 py-2.5 text-sm font-semibold text-white"
            >
              <UploadCloud className="h-4 w-4" /> Upload to vault
            </button>
            <button
              type="button"
              onClick={() =>
                pushToast({
                  title: "Cache cleared",
                  description: "Reclaimed 128 MB of temporary media",
                  tone: "success",
                })
              }
              className="press rounded-full border border-white/10 bg-white/6 px-4 py-2.5 text-sm font-medium text-white hover:bg-white/12"
            >
              Clear cache
            </button>
          </div>
        </div>
      )}

      {section === "sessions" && (
        <div className="space-y-2.5">
          {[
            { name: "This iPhone · Obsidian Web", meta: "San Francisco · active now", current: true },
            { name: "MacBook Pro · Chrome", meta: "San Francisco · 2 hours ago" },
            { name: "iPad Air · Safari", meta: "Oakland · yesterday" },
          ].map((device) => (
            <div
              key={device.name}
              className="flex items-center gap-3 rounded-2xl border border-white/8 bg-white/5 px-4 py-3"
            >
              <MonitorSmartphone className="h-4 w-4 text-ink-300" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-white">{device.name}</p>
                <p className="text-[11px] text-ink-500">{device.meta}</p>
              </div>
              {device.current ? (
                <span className="flex items-center gap-1 rounded-full bg-emerald-400/15 px-2.5 py-1 text-[10px] font-semibold text-emerald-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> current
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() =>
                    pushToast({
                      title: "Session terminated",
                      description: device.name,
                      tone: "success",
                    })
                  }
                  className="press rounded-full border border-white/10 bg-white/6 px-3 py-1.5 text-xs text-ink-200 hover:bg-white/12"
                >
                  Terminate
                </button>
              )}
            </div>
          ))}
          <button
            type="button"
            onClick={() => pushToast({ title: "Signed out of 2 devices", tone: "success" })}
            className="press flex items-center gap-2 rounded-2xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-sm font-medium text-rose-200 hover:bg-rose-500/16"
          >
            <LogOut className="h-4 w-4" /> Sign out of all other devices
          </button>
          <button
            type="button"
            onClick={() => pushToast({ title: "Demo only — account intact", tone: "default" })}
            className="press flex items-center gap-2 rounded-2xl border border-white/8 bg-white/5 px-4 py-3 text-sm font-medium text-ink-300 hover:bg-white/10"
          >
            <Trash2 className="h-4 w-4" /> Delete account
          </button>
        </div>
      )}
    </div>
  );

  return (
    <div className="thin-scroll h-full min-h-0 overflow-y-auto p-4 sm:p-6">
      <div className="mx-auto max-w-3xl space-y-4">
        <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto pb-1 lg:hidden">
          {SECTIONS.map((item) => {
            const Icon = item.icon;
            const active = section === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setSection(item.key)}
                className={`press flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium ${
                  active
                    ? "border-rose-400/50 bg-rose-500/15 text-rose-100"
                    : "border-white/8 bg-white/5 text-ink-300"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {item.label}
              </button>
            );
          })}
        </div>
        <AnimatePresence mode="wait">
          <motion.div
            key={section}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22 }}
          >
            {panel}
          </motion.div>
        </AnimatePresence>
        <div className="flex items-center justify-center gap-2 pb-6 text-[11px] text-ink-600">
          <Star className="h-3 w-3" /> Atelier · a private club for women who build
        </div>
      </div>
    </div>
  );
}
