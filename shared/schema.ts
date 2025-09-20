import { sql } from "drizzle-orm";
import { pgTable, text, varchar, decimal, integer, timestamp, boolean, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const stores = pgTable("stores", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  address: text("address").notNull(),
  city: text("city").notNull(),
  state: text("state").notNull(),
  zipCode: text("zip_code").notNull(),
  phone: text("phone"),
  latitude: decimal("latitude", { precision: 10, scale: 8 }).notNull(),
  longitude: decimal("longitude", { precision: 11, scale: 8 }).notNull(),
  hours: jsonb("hours").notNull(), // Store hours as JSON object
  isOpen: boolean("is_open").default(true),
});

export const products = pgTable("products", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  description: text("description"),
  category: text("category").notNull(),
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  imageUrl: text("image_url"),
  rating: decimal("rating", { precision: 3, scale: 2 }).default("0"),
  reviewCount: integer("review_count").default(0),
  sku: text("sku").unique(),
  qrCode: text("qr_code").unique(),
});

export const storeInventory = pgTable("store_inventory", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  storeId: varchar("store_id").notNull().references(() => stores.id),
  productId: varchar("product_id").notNull().references(() => products.id),
  quantity: integer("quantity").notNull().default(0),
  status: text("status").notNull(), // 'in-stock', 'low-stock', 'out-of-stock'
  lastUpdated: timestamp("last_updated").notNull().defaultNow(),
});

export const stockReports = pgTable("stock_reports", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  storeId: varchar("store_id").notNull().references(() => stores.id),
  productId: varchar("product_id").notNull().references(() => products.id),
  reportedBy: text("reported_by").notNull(),
  status: text("status").notNull(), // 'in-stock', 'low-stock', 'out-of-stock'
  content: text("content"),
  isVerified: boolean("is_verified").default(false),
  upvotes: integer("upvotes").default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const categories = pgTable("categories", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull().unique(),
  slug: text("slug").notNull().unique(),
});

export const insertStoreSchema = createInsertSchema(stores).omit({
  id: true,
});

export const insertProductSchema = createInsertSchema(products).omit({
  id: true,
});

export const insertStoreInventorySchema = createInsertSchema(storeInventory).omit({
  id: true,
  lastUpdated: true,
});

export const insertStockReportSchema = createInsertSchema(stockReports).omit({
  id: true,
  createdAt: true,
  upvotes: true,
  isVerified: true,
});

export const insertCategorySchema = createInsertSchema(categories).omit({
  id: true,
});

export type Store = typeof stores.$inferSelect;
export type Product = typeof products.$inferSelect;
export type StoreInventory = typeof storeInventory.$inferSelect;
export type StockReport = typeof stockReports.$inferSelect;
export type Category = typeof categories.$inferSelect;

export type InsertStore = z.infer<typeof insertStoreSchema>;
export type InsertProduct = z.infer<typeof insertProductSchema>;
export type InsertStoreInventory = z.infer<typeof insertStoreInventorySchema>;
export type InsertStockReport = z.infer<typeof insertStockReportSchema>;
export type InsertCategory = z.infer<typeof insertCategorySchema>;

// Additional types for API responses
export type ProductWithAvailability = Product & {
  stores: (Store & {
    inventory: StoreInventory;
    distance?: number;
  })[];
  recentReports: StockReport[];
};

export type StoreWithInventory = Store & {
  inventory: (StoreInventory & { product: Product })[];
  distance?: number;
};
