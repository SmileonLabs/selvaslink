import { pgTable, text, timestamp, uuid, numeric } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";
import { creatorsTable } from "./creators";

export const productsTable = pgTable("products", {
  id: uuid("id").primaryKey().defaultRandom(),
  brandId: uuid("brand_id").references(() => usersTable.id),
  registeredById: uuid("registered_by_id").references(() => usersTable.id),
  registeredByRole: text("registered_by_role", { enum: ["linker", "brand", "creator", "admin"] }),
  linkerId: uuid("linker_id").references(() => usersTable.id),
  creatorId: uuid("creator_id").references(() => creatorsTable.id),
  name: text("name").notNull(),
  imageUrl: text("image_url"),
  images: text("images").array().notNull().default([]),
  category: text("category").notNull(),
  price: numeric("price", { precision: 12, scale: 2 }).notNull(),
  commissionRate: numeric("commission_rate", { precision: 5, scale: 2 }).notNull(),
  creatorCommissionRate: numeric("creator_commission_rate", { precision: 5, scale: 2 }),
  brandCommissionRate: numeric("brand_commission_rate", { precision: 5, scale: 2 }),
  description: text("description").notNull(),
  targetCustomer: text("target_customer"),
  sellingPoints: text("selling_points").array().notNull().default([]),
  caution: text("caution"),
  stockStatus: text("stock_status", { enum: ["in_stock", "low_stock", "out_of_stock"] }).notNull().default("in_stock"),
  status: text("status", { enum: ["draft", "pending", "active", "paused", "rejected"] }).notNull().default("pending"),
  salesLink: text("sales_link"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertProductSchema = createInsertSchema(productsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertProduct = z.infer<typeof insertProductSchema>;
export type Product = typeof productsTable.$inferSelect;
