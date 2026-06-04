import { pgTable, text, timestamp, uuid, integer, numeric } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";

export const creatorsTable = pgTable("creators", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull().references(() => usersTable.id),
  channelName: text("channel_name").notNull(),
  platform: text("platform", { enum: ["instagram", "youtube", "tiktok", "blog", "other"] }).notNull(),
  profileUrl: text("profile_url"),
  avatarUrl: text("avatar_url"),
  followers: integer("followers").notNull().default(0),
  category: text("category").notNull(),
  linkerId: uuid("linker_id").references(() => usersTable.id),
  totalCampaigns: integer("total_campaigns").notNull().default(0),
  totalRevenue: numeric("total_revenue", { precision: 12, scale: 2 }).notNull().default("0"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertCreatorSchema = createInsertSchema(creatorsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertCreator = z.infer<typeof insertCreatorSchema>;
export type Creator = typeof creatorsTable.$inferSelect;
