import { pgTable, text, timestamp, uuid, numeric, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";
import { productsTable } from "./products";
import { creatorsTable } from "./creators";

export const dealsTable = pgTable("deals", {
  id: uuid("id").primaryKey().defaultRandom(),
  productId: uuid("product_id").notNull().references(() => productsTable.id),
  brandId: uuid("brand_id").notNull().references(() => usersTable.id),
  linkerId: uuid("linker_id").notNull().references(() => usersTable.id),
  creatorId: uuid("creator_id").notNull().references(() => creatorsTable.id),
  status: text("status", { enum: ["proposed", "accepted", "rejected", "in_progress", "completed", "cancelled"] }).notNull().default("proposed"),
  proposalMessage: text("proposal_message"),
  contentFormat: text("content_format"),
  memo: text("memo"),
  trackingLink: text("tracking_link"),
  discountCode: text("discount_code"),
  clicks: integer("clicks").notNull().default(0),
  salesCount: integer("sales_count").notNull().default(0),
  revenue: numeric("revenue", { precision: 12, scale: 2 }).notNull().default("0"),
  linkerCommission: numeric("linker_commission", { precision: 12, scale: 2 }).notNull().default("0"),
  creatorCommission: numeric("creator_commission", { precision: 12, scale: 2 }).notNull().default("0"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertDealSchema = createInsertSchema(dealsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertDeal = z.infer<typeof insertDealSchema>;
export type Deal = typeof dealsTable.$inferSelect;
