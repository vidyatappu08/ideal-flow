import { pgTable, text, serial, integer, timestamp, boolean, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const contentTable = pgTable("content", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  prompt: text("prompt").notNull(),
  contentType: text("content_type").notNull().$type<"image" | "video">(),
  status: text("status").notNull().default("draft").$type<"draft" | "approved" | "published" | "processing">(),
  mediaUrl: text("media_url"),
  thumbnailUrl: text("thumbnail_url"),
  videoFormat: text("video_format"),
  videoDuration: text("video_duration"),
  style: text("style"),
  aiCaption: text("ai_caption"),
  hashtags: jsonb("hashtags").$type<string[]>().default([]),
  scheduledAt: timestamp("scheduled_at"),
  publishedPlatforms: jsonb("published_platforms").$type<string[]>().default([]),
  likes: integer("likes").notNull().default(0),
  views: integer("views").notNull().default(0),
  saves: integer("saves").notNull().default(0),
  generationSettings: jsonb("generation_settings").$type<Record<string, unknown>>(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertContentSchema = createInsertSchema(contentTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertContent = z.infer<typeof insertContentSchema>;
export type Content = typeof contentTable.$inferSelect;

export const integrationsTable = pgTable("integrations", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  platform: text("platform").notNull().$type<"instagram" | "youtube" | "pinterest" | "chatgpt" | "webhook" | "tiktok" | "facebook">(),
  connected: boolean("connected").notNull().default(false),
  accountName: text("account_name"),
  accountUrl: text("account_url"),
  profileImageUrl: text("profile_image_url"),
  connectedAt: timestamp("connected_at"),
  followers: integer("followers").default(0),
  webhookUrl: text("webhook_url"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertIntegrationSchema = createInsertSchema(integrationsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertIntegration = z.infer<typeof insertIntegrationSchema>;
export type Integration = typeof integrationsTable.$inferSelect;

export const userSettingsTable = pgTable("user_settings", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().default("Interior Creator"),
  email: text("email").notNull().default("creator@idealflow.io"),
  username: text("username").notNull().default("idealflow_creator"),
  bio: text("bio").default("Interior design content creator | AI-powered aesthetics"),
  avatarUrl: text("avatar_url"),
  instagramUrl: text("instagram_url"),
  youtubeUrl: text("youtube_url"),
  pinterestUrl: text("pinterest_url"),
  theme: text("theme").notNull().default("dark").$type<"light" | "dark" | "system">(),
  language: text("language").notNull().default("en"),
  emailNotifications: boolean("email_notifications").notNull().default(true),
  pushNotifications: boolean("push_notifications").notNull().default(true),
  autoPublish: boolean("auto_publish").notNull().default(false),
  defaultPlatforms: jsonb("default_platforms").$type<string[]>().default([]),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertUserSettingsSchema = createInsertSchema(userSettingsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertUserSettings = z.infer<typeof insertUserSettingsSchema>;
export type UserSettings = typeof userSettingsTable.$inferSelect;
