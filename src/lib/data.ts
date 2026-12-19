import { db } from "@/db";
import { asc, desc } from "drizzle-orm";
import {
  chats as chatsTable,
  mediaAssets as mediaTable,
  messages as messagesTable,
  stories as storiesTable,
  users as usersTable,
} from "@/db/schema";
import { ensureSeed } from "@/lib/seed";
import type {
  Accent,
  BootstrapData,
  Chat,
  ChatType,
  MediaAsset,
  MediaKind,
  Message,
  MessageKind,
  Reaction,
  Story,
  User,
} from "@/lib/types";

function toUser(row: typeof usersTable.$inferSelect): User {
  return {
    id: row.id,
    name: row.name,
    handle: row.handle,
    avatarUrl: row.avatarUrl,
    accent: row.accent as Accent,
    isOnline: row.isOnline,
    role: row.role,
    bio: row.bio,
    followers: row.followers,
  };
}

function toChat(row: typeof chatsTable.$inferSelect): Chat {
  return {
    id: row.id,
    type: row.type as ChatType,
    name: row.name,
    handle: row.handle,
    description: row.description,
    avatarUrl: row.avatarUrl,
    accent: row.accent as Accent,
    memberCount: row.memberCount,
    isVerified: row.isVerified,
    isPinned: row.isPinned,
    isMuted: row.isMuted,
    unreadCount: row.unreadCount,
    pinnedMessage: row.pinnedMessage,
    lastMessageAt: row.lastMessageAt.toISOString(),
    sortIndex: row.sortIndex,
  };
}

export function toMessage(row: typeof messagesTable.$inferSelect): Message {
  return {
    id: row.id,
    chatId: row.chatId,
    senderId: row.senderId,
    kind: row.kind as MessageKind,
    body: row.body,
    mediaUrl: row.mediaUrl,
    thumbUrl: row.thumbUrl,
    fileName: row.fileName,
    fileSize: row.fileSize,
    durationSec: row.durationSec,
    views: row.views,
    isPinned: row.isPinned,
    reactions: (row.reactions ?? []) as Reaction[],
    createdAt: row.createdAt.toISOString(),
  };
}

export function toMedia(row: typeof mediaTable.$inferSelect): MediaAsset {
  return {
    id: row.id,
    chatId: row.chatId,
    uploaderId: row.uploaderId,
    kind: row.kind as MediaKind,
    url: row.url,
    thumbUrl: row.thumbUrl,
    fileName: row.fileName,
    fileSize: row.fileSize,
    caption: row.caption,
    durationSec: row.durationSec,
    isFavorite: row.isFavorite,
    createdAt: row.createdAt.toISOString(),
  };
}

export function toStory(row: typeof storiesTable.$inferSelect): Story {
  return {
    id: row.id,
    userId: row.userId,
    kind: row.kind as MediaKind,
    mediaUrl: row.mediaUrl,
    thumbUrl: row.thumbUrl,
    caption: row.caption,
    views: row.views,
    createdAt: row.createdAt.toISOString(),
  };
}

export async function getBootstrapData(): Promise<BootstrapData> {
  await ensureSeed();

  const [userRows, chatRows, messageRows, storyRows, mediaRows] =
    await Promise.all([
      db.select().from(usersTable),
      db.select().from(chatsTable).orderBy(asc(chatsTable.sortIndex)),
      db.select().from(messagesTable).orderBy(asc(messagesTable.createdAt)),
      db.select().from(storiesTable).orderBy(desc(storiesTable.createdAt)),
      db.select().from(mediaTable).orderBy(desc(mediaTable.createdAt)),
    ]);

  const users = userRows.map(toUser);
  const me = users.find((u) => u.id === "me") ?? users[0];

  return {
    me,
    users,
    chats: chatRows.map(toChat),
    messages: messageRows.map(toMessage),
    stories: storyRows.map(toStory),
    media: mediaRows.map(toMedia),
  };
}
