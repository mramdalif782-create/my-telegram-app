"use client";

import type {
  BootstrapData,
  Chat,
  ChatType,
  MediaAsset,
  Message,
  MessageKind,
  PublicFile,
  Reaction,
  Story,
  TabKey,
  User,
} from "@/lib/types";
import { create } from "zustand";

export type UiMessage = Message & { pending?: boolean; failed?: boolean };

export type Toast = {
  id: string;
  title: string;
  description?: string;
  tone?: "default" | "success" | "error";
};

export type UploadResult = {
  url: string;
  fileName: string;
  size: number;
  mimeType: string;
};

type SendPayload = {
  body?: string;
  kind?: MessageKind;
  mediaUrl?: string;
  thumbUrl?: string;
  fileName?: string;
  fileSize?: number;
  durationSec?: number;
};

type AppState = {
  hydrated: boolean;
  me: User;
  users: User[];
  chats: Chat[];
  messages: UiMessage[];
  stories: Story[];
  media: MediaAsset[];
  published: PublicFile[];
  activeTab: TabKey;
  activeChatId: string;
  settingsSection: string;
  accent: string;
  query: string;
  mobileView: "list" | "chat";
  infoOpen: boolean;
  uploadOpen: boolean;
  uploadQueue: { files: File[]; chatId: string } | null;
  toasts: Toast[];

  init: (data: BootstrapData) => void;
  refresh: () => Promise<void>;
  setTab: (tab: TabKey) => void;
  setSettingsSection: (section: string) => void;
  setAccent: (accent: string) => void;
  openChat: (chatId: string) => void;
  closeChat: () => void;
  setQuery: (query: string) => void;
  setInfoOpen: (open: boolean) => void;
  setUploadOpen: (open: boolean) => void;
  openUpload: (files: File[], chatId: string) => void;
  closeUpload: () => void;
  setMobileView: (view: "list" | "chat") => void;

  sendMessage: (payload: SendPayload) => Promise<void>;
  toggleReaction: (messageId: string, emoji: string) => Promise<void>;
  togglePinMessage: (messageId: string) => Promise<void>;
  setPinnedBanner: (chatId: string, text: string) => Promise<void>;
  toggleMute: (chatId: string) => Promise<void>;
  addMedia: (asset: Omit<MediaAsset, "id" | "createdAt">) => Promise<void>;
  toggleFavorite: (id: string) => Promise<void>;
  removeMedia: (id: string) => Promise<void>;
  removeMediaBulk: (ids: string[]) => Promise<void>;
  selectMode: boolean;
  selectedIds: string[];
  setSelectMode: (on: boolean) => void;
  toggleSelect: (id: string) => void;
  selectAllIn: (ids: string[]) => void;
  clearSelection: () => void;
  deleteSelected: () => Promise<number>;
  loadPublished: () => Promise<void>;
  publishAndShare: (asset: {
    mediaAssetId: string;
    title: string;
    description?: string;
    fileName: string;
    mimeType?: string;
    size?: number;
    thumbUrl?: string;
    url?: string;
    category?: string;
  }) => Promise<PublicFile | null>;
  uploadFile: (file: File) => Promise<UploadResult>;

  pushToast: (toast: Omit<Toast, "id">) => void;
  dismissToast: (id: string) => void;

  messagesForChat: (chatId: string) => UiMessage[];
  chatById: (chatId: string) => Chat | undefined;
  userById: (userId: string) => User | undefined;
};

const tempId = () =>
  `tmp_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36)}`;

export const useAppStore = create<AppState>((set, get) => ({
  hydrated: false,
  me: {} as User,
  users: [],
  chats: [],
  messages: [],
  stories: [],
  media: [],
  published: [],
  activeTab: "chats",
  activeChatId: "ch_atelier",
  selectMode: false,
  selectedIds: [],
  settingsSection: "profile",
  accent: "rose",
  query: "",
  mobileView: "list",
  infoOpen: false,
  uploadOpen: false,
  uploadQueue: null,
  toasts: [],

  init: (data) =>
    set({
      hydrated: true,
      me: data.me,
      users: data.users,
      chats: data.chats,
      messages: data.messages,
      stories: data.stories,
      media: data.media,
      activeChatId: data.chats[0]?.id ?? "",
    }),

  refresh: async () => {
    const response = await fetch("/api/bootstrap", { cache: "no-store" });
    if (!response.ok) return;
    const data = (await response.json()) as BootstrapData;
    set({
      hydrated: true,
      me: data.me,
      users: data.users,
      chats: data.chats,
      messages: data.messages,
      stories: data.stories,
      media: data.media,
    });
  },

  setTab: (tab) => set({ activeTab: tab, query: "" }),

  setSettingsSection: (settingsSection) => set({ settingsSection }),

  setAccent: (accent) => {
    if (typeof document !== "undefined") {
      document.documentElement.dataset.accent = accent;
    }
    if (typeof localStorage !== "undefined") {
      localStorage.setItem("atelier.accent", accent);
    }
    set({ accent });
  },

  openChat: (chatId) => {
    set({ activeChatId: chatId, mobileView: "chat", query: "" });
    const chat = get().chats.find((c) => c.id === chatId);
    if (chat && chat.unreadCount > 0) {
      set({
        chats: get().chats.map((c) =>
          c.id === chatId ? { ...c, unreadCount: 0 } : c,
        ),
      });
      void fetch(`/api/chats/${chatId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ unreadCount: 0 }),
      }).catch(() => undefined);
    }
  },

  closeChat: () => set({ mobileView: "list" }),
  setQuery: (query) => set({ query }),
  setInfoOpen: (open) => set({ infoOpen: open }),
  setUploadOpen: (open) => set({ uploadOpen: open }),
  openUpload: (files, chatId) =>
    set({ uploadOpen: true, uploadQueue: { files, chatId } }),
  closeUpload: () => set({ uploadOpen: false, uploadQueue: null }),
  setMobileView: (view) => set({ mobileView: view }),

  sendMessage: async (payload) => {
    const chatId = get().activeChatId;
    if (!chatId) return;
    const id = tempId();
    const optimistic: UiMessage = {
      id,
      chatId,
      senderId: get().me.id,
      kind: payload.kind ?? "text",
      body: payload.body ?? "",
      mediaUrl: payload.mediaUrl ?? "",
      thumbUrl: payload.thumbUrl ?? "",
      fileName: payload.fileName ?? "",
      fileSize: payload.fileSize ?? 0,
      durationSec: payload.durationSec ?? 0,
      views: 0,
      isPinned: false,
      reactions: [],
      createdAt: new Date().toISOString(),
      pending: true,
    };

    set((state) => ({
      messages: [...state.messages, optimistic],
      chats: state.chats.map((c) =>
        c.id === chatId ? { ...c, lastMessageAt: optimistic.createdAt } : c,
      ),
    }));

    try {
      const response = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chatId, senderId: get().me.id, ...payload }),
      });
      if (!response.ok) throw new Error("send failed");
      const { message } = (await response.json()) as { message: Message };
      set((state) => ({
        messages: state.messages.map((m) => (m.id === id ? message : m)),
      }));

      if (payload.mediaUrl && payload.kind && payload.kind !== "text") {
        await get().addMedia({
          chatId,
          uploaderId: get().me.id,
          kind: payload.kind,
          url: payload.mediaUrl,
          thumbUrl: payload.thumbUrl ?? payload.mediaUrl,
          fileName: payload.fileName ?? "upload",
          fileSize: payload.fileSize ?? 0,
          caption: payload.body ?? "",
          durationSec: payload.durationSec ?? 0,
          isFavorite: false,
        });
      }
    } catch {
      set((state) => ({
        messages: state.messages.map((m) =>
          m.id === id ? { ...m, pending: false, failed: true } : m,
        ),
      }));
      get().pushToast({
        title: "Message not sent",
        description: "Check your connection and try again.",
        tone: "error",
      });
    }
  },

  toggleReaction: async (messageId, emoji) => {
    const message = get().messages.find((m) => m.id === messageId);
    if (!message) return;
    const reactions = [...message.reactions];
    const index = reactions.findIndex((r) => r.emoji === emoji);
    if (index === -1) {
      reactions.push({ emoji, count: 1, reacted: true });
    } else {
      const existing = reactions[index];
      if (existing.reacted) {
        const nextCount = existing.count - 1;
        if (nextCount <= 0) reactions.splice(index, 1);
        else reactions[index] = { ...existing, count: nextCount, reacted: false };
      } else {
        reactions[index] = { ...existing, count: existing.count + 1, reacted: true };
      }
    }
    set((state) => ({
      messages: state.messages.map((m) =>
        m.id === messageId ? { ...m, reactions } : m,
      ),
    }));
    try {
      await fetch(`/api/messages/${messageId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reactions }),
      });
    } catch {
      /* optimistic only */
    }
  },

  togglePinMessage: async (messageId) => {
    const message = get().messages.find((m) => m.id === messageId);
    if (!message) return;
    const next = !message.isPinned;
    set((state) => ({
      messages: state.messages.map((m) =>
        m.id === messageId ? { ...m, isPinned: next } : m,
      ),
    }));
    try {
      await fetch(`/api/messages/${messageId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPinned: next }),
      });
      get().pushToast({
        title: next ? "Message pinned" : "Message unpinned",
        tone: "success",
      });
    } catch {
      /* optimistic only */
    }
  },

  setPinnedBanner: async (chatId, text) => {
    set((state) => ({
      chats: state.chats.map((c) =>
        c.id === chatId ? { ...c, pinnedMessage: text } : c,
      ),
    }));
    try {
      await fetch(`/api/chats/${chatId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pinnedMessage: text }),
      });
    } catch {
      /* optimistic only */
    }
  },

  toggleMute: async (chatId) => {
    const chat = get().chats.find((c) => c.id === chatId);
    if (!chat) return;
    const next = !chat.isMuted;
    set((state) => ({
      chats: state.chats.map((c) =>
        c.id === chatId ? { ...c, isMuted: next } : c,
      ),
    }));
    try {
      await fetch(`/api/chats/${chatId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isMuted: next }),
      });
    } catch {
      /* optimistic only */
    }
  },

  addMedia: async (asset) => {
    try {
      const response = await fetch("/api/media", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(asset),
      });
      if (!response.ok) throw new Error("media failed");
      const { media } = (await response.json()) as { media: MediaAsset };
      set((state) => ({ media: [media, ...state.media] }));
    } catch {
      const local: MediaAsset = {
        ...asset,
        id: tempId(),
        createdAt: new Date().toISOString(),
      };
      set((state) => ({ media: [local, ...state.media] }));
    }
  },

  toggleFavorite: async (id) => {
    const asset = get().media.find((m) => m.id === id);
    if (!asset) return;
    const next = !asset.isFavorite;
    set((state) => ({
      media: state.media.map((m) =>
        m.id === id ? { ...m, isFavorite: next } : m,
      ),
    }));
    try {
      await fetch(`/api/media/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isFavorite: next }),
      });
    } catch {
      /* optimistic only */
    }
  },

  removeMedia: async (id) => {
    const asset = get().media.find((m) => m.id === id);
    set((state) => ({
      media: state.media.filter((m) => m.id !== id),
      published: state.published.filter((p) => p.mediaAssetId !== id),
      selectedIds: state.selectedIds.filter((selected) => selected !== id),
    }));
    try {
      await fetch(`/api/media/${id}`, { method: "DELETE" });
      get().pushToast({
        title: "File deleted",
        description: asset ? `${asset.fileName} removed from the vault` : undefined,
        tone: "success",
      });
    } catch {
      get().pushToast({ title: "Delete failed", tone: "error" });
    }
  },

  removeMediaBulk: async (ids) => {
    const idSet = new Set(ids);
    if (!idSet.size) return;
    set((state) => ({
      media: state.media.filter((m) => !idSet.has(m.id)),
      published: state.published.filter(
        (p) => !p.mediaAssetId || !idSet.has(p.mediaAssetId),
      ),
      selectedIds: state.selectedIds.filter((id) => !idSet.has(id)),
    }));
    try {
      await fetch("/api/media/bulk-delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids }),
      });
      get().pushToast({
        title: `${idSet.size} file${idSet.size === 1 ? "" : "s"} deleted`,
        description: "Storage reclaimed instantly",
        tone: "success",
      });
    } catch {
      get().pushToast({ title: "Bulk delete failed", tone: "error" });
    }
  },

  setSelectMode: (on) =>
    set({ selectMode: on, selectedIds: on ? get().selectedIds : [] }),

  toggleSelect: (id) =>
    set((state) => ({
      selectedIds: state.selectedIds.includes(id)
        ? state.selectedIds.filter((selected) => selected !== id)
        : [...state.selectedIds, id],
    })),

  selectAllIn: (ids) =>
    set((state) => ({
      selectedIds:
        ids.length > 0 && ids.every((id) => state.selectedIds.includes(id))
          ? state.selectedIds.filter((id) => !ids.includes(id))
          : [...new Set([...state.selectedIds, ...ids])],
    })),

  clearSelection: () => set({ selectedIds: [], selectMode: false }),

  deleteSelected: async () => {
    const ids = get().selectedIds;
    await get().removeMediaBulk(ids);
    set({ selectedIds: [], selectMode: false });
    return ids.length;
  },

  loadPublished: async () => {
    try {
      const response = await fetch("/api/downloads", { cache: "no-store" });
      if (!response.ok) return;
      const { files } = (await response.json()) as { files: PublicFile[] };
      set({ published: files });
    } catch {
      /* offline — keep local list */
    }
  },

  publishAndShare: async (asset) => {
    try {
      const response = await fetch("/api/downloads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(asset),
      });
      if (!response.ok) throw new Error("publish failed");
      const { file } = (await response.json()) as { file: PublicFile };
      set((state) => ({
        published: [
          file,
          ...state.published.filter((p) => p.mediaAssetId !== file.mediaAssetId),
        ],
      }));
      const link = `${window.location.origin}/download/${file.slug}`;
      try {
        await navigator.clipboard?.writeText(link);
      } catch {
        /* clipboard may be blocked — link is still returned */
      }
      get().pushToast({
        title: "Public download link copied",
        description: link.replace(/^https?:\/\//, ""),
        tone: "success",
      });
      return file;
    } catch {
      get().pushToast({
        title: "Could not publish this file",
        description: "Try again in a moment",
        tone: "error",
      });
      return null;
    }
  },

  uploadFile: async (file) => {
    const form = new FormData();
    form.append("file", file);
    const response = await fetch("/api/uploads", {
      method: "POST",
      body: form,
    });
    if (!response.ok) {
      const detail = (await response.json().catch(() => ({}))) as {
        error?: string;
      };
      throw new Error(detail.error ?? "Upload failed");
    }
    return (await response.json()) as UploadResult;
  },

  pushToast: (toast) => {
    const id = tempId();
    set((state) => ({
      toasts: [...state.toasts, { ...toast, id }].slice(-3),
    }));
    setTimeout(() => {
      set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) }));
    }, 4200);
  },

  dismissToast: (id) =>
    set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),

  messagesForChat: (chatId) =>
    get().messages.filter((m) => m.chatId === chatId),
  chatById: (chatId) => get().chats.find((c) => c.id === chatId),
  userById: (userId) =>
    userId === "me"
      ? get().me
      : get().users.find((u) => u.id === userId),
}));

export type { Chat, ChatType, Message, Reaction, Story, User };
