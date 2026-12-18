import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

export type Reaction = { emoji: string; count: number; reacted?: boolean };

export const users = pgTable("users", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  handle: text("handle").notNull(),
  avatarUrl: text("avatar_url").notNull().default(""),
  accent: text("accent").notNull().default("rose"),
  isOnline: boolean("is_online").notNull().default(false),
  role: text("role").notNull().default("Creator"),
  bio: text("bio").notNull().default(""),
  followers: integer("followers").notNull().default(0),
});

export const chats = pgTable("chats", {
  id: text("id").primaryKey(),
  type: text("type").notNull().default("dm"), // channel | group | dm | saved
  name: text("name").notNull(),
  handle: text("handle").notNull().default(""),
  description: text("description").notNull().default(""),
  avatarUrl: text("avatar_url").notNull().default(""),
  accent: text("accent").notNull().default("violet"),
  memberCount: integer("member_count").notNull().default(0),
  isVerified: boolean("is_verified").notNull().default(false),
  isPinned: boolean("is_pinned").notNull().default(false),
  isMuted: boolean("is_muted").notNull().default(false),
  unreadCount: integer("unread_count").notNull().default(0),
  pinnedMessage: text("pinned_message").notNull().default(""),
  lastMessageAt: timestamp("last_message_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  sortIndex: integer("sort_index").notNull().default(0),
});

export const messages = pgTable(
  "messages",
  {
    id: text("id").primaryKey(),
    chatId: text("chat_id").notNull(),
    senderId: text("sender_id").notNull(),
    kind: text("kind").notNull().default("text"), // text | photo | video | audio | document
    body: text("body").notNull().default(""),
    mediaUrl: text("media_url").notNull().default(""),
    thumbUrl: text("thumb_url").notNull().default(""),
    fileName: text("file_name").notNull().default(""),
    fileSize: integer("file_size").notNull().default(0),
    durationSec: integer("duration_sec").notNull().default(0),
    views: integer("views").notNull().default(0),
    isPinned: boolean("is_pinned").notNull().default(false),
    reactions: jsonb("reactions").$type<Reaction[]>().notNull().default([]),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [index("messages_chat_idx").on(table.chatId, table.createdAt)],
);

export const stories = pgTable("stories", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull(),
  kind: text("kind").notNull().default("photo"),
  mediaUrl: text("media_url").notNull(),
  thumbUrl: text("thumb_url").notNull().default(""),
  caption: text("caption").notNull().default(""),
  views: integer("views").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const mediaAssets = pgTable("media_assets", {
  id: text("id").primaryKey(),
  chatId: text("chat_id").notNull().default(""),
  uploaderId: text("uploader_id").notNull().default("me"),
  kind: text("kind").notNull().default("photo"), // photo | video | audio | document
  url: text("url").notNull(),
  thumbUrl: text("thumb_url").notNull().default(""),
  fileName: text("file_name").notNull().default(""),
  fileSize: integer("file_size").notNull().default(0),
  caption: text("caption").notNull().default(""),
  durationSec: integer("duration_sec").notNull().default(0),
  isFavorite: boolean("is_favorite").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const uploads = pgTable("uploads", {
  id: text("id").primaryKey(),
  fileName: text("file_name").notNull().default(""),
  mimeType: text("mime_type").notNull().default("application/octet-stream"),
  size: integer("size").notNull().default(0),
  data: text("data").notNull().default(""),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const publicFiles = pgTable(
  "public_files",
  {
    id: text("id").primaryKey(),
    slug: text("slug").notNull().unique(),
    title: text("title").notNull(),
    description: text("description").notNull().default(""),
    fileName: text("file_name").notNull(),
    mimeType: text("mime_type").notNull().default("application/pdf"),
    size: integer("size").notNull().default(0),
    thumbUrl: text("thumb_url").notNull().default(""),
    url: text("url").notNull().default(""),
    uploadId: text("upload_id").notNull().default(""),
    mediaAssetId: text("media_asset_id").notNull().default(""),
    category: text("category").notNull().default("document"),
    downloadCount: integer("download_count").notNull().default(0),
    isFeatured: boolean("is_featured").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [index("public_files_slug_idx").on(table.slug)],
);
