import { 
  type Store, 
  type Product, 
  type StoreInventory, 
  type StockReport, 
  type Category,
  type InsertStore, 
  type InsertProduct, 
  type InsertStoreInventory, 
  type InsertStockReport,
  type InsertCategory,
  type ProductWithAvailability,
  type StoreWithInventory,
  stores,
  products,
  storeInventory,
  stockReports,
  categories
} from "@shared/schema";
import { db } from "./db";
import { eq, like, and, sql, desc } from "drizzle-orm";

export interface IStorage {
  // Store methods
  getStores(): Promise<Store[]>;
  getStore(id: string): Promise<Store | undefined>;
  createStore(store: InsertStore): Promise<Store>;
  getNearbyStores(latitude: number, longitude: number, radiusKm?: number): Promise<StoreWithInventory[]>;

  // Product methods
  getProducts(): Promise<Product[]>;
  getProduct(id: string): Promise<Product | undefined>;
  createProduct(product: InsertProduct): Promise<Product>;
  searchProducts(query: string, category?: string): Promise<ProductWithAvailability[]>;
  getProductsByCategory(category: string): Promise<Product[]>;

  // Inventory methods
  getStoreInventory(storeId: string): Promise<StoreInventory[]>;
  updateInventory(inventory: InsertStoreInventory): Promise<StoreInventory>;
  getProductAvailability(productId: string): Promise<(StoreInventory & { store: Store })[]>;

  // Stock reports
  getStockReports(): Promise<StockReport[]>;
  createStockReport(report: InsertStockReport): Promise<StockReport>;
  getRecentReports(limit?: number): Promise<(StockReport & { store: Store; product: Product })[]>;
  upvoteReport(reportId: string): Promise<void>;

  // Categories
  getCategories(): Promise<Category[]>;
  createCategory(category: InsertCategory): Promise<Category>;
}

export class DatabaseStorage implements IStorage {
  constructor() {
    this.initializeData();
  }

  private async initializeData() {
    // Check if we have any data
    const existingStores = await db.select().from(stores).limit(1);
    
    if (existingStores.length === 0) {
      await this.seedData();
    }
  }

  private async seedData() {
    console.log("Seeding database with initial data...");

    try {
      // Seed categories first
      const categoriesData = [
        { name: "Electronics", slug: "electronics" },
        { name: "Clothing", slug: "clothing" },
        { name: "Home & Garden", slug: "home" },
        { name: "Sports", slug: "sports" },
        { name: "Toys", slug: "toys" },
        { name: "Grocery", slug: "grocery" }
      ];

      const insertedCategories = await db.insert(categories).values(categoriesData).returning();
      console.log(`Seeded ${insertedCategories.length} categories`);

      // Seed stores
      const storesData = [
        {
          name: "Best Buy - Union Square",
          address: "845 Market St",
          city: "San Francisco",
          state: "CA",
          zipCode: "94103",
          phone: "(415) 555-0123",
          latitude: "37.7849",
          longitude: "-122.4063",
          hours: {
            monday: "10:00-21:00",
            tuesday: "10:00-21:00",
            wednesday: "10:00-21:00",
            thursday: "10:00-21:00",
            friday: "10:00-21:00",
            saturday: "10:00-21:00",
            sunday: "11:00-19:00"
          },
          isOpen: true
        },
        {
          name: "Apple Store - Stockton",
          address: "300 Post St",
          city: "San Francisco",
          state: "CA",
          zipCode: "94108",
          phone: "(415) 555-0156",
          latitude: "37.7879",
          longitude: "-122.4075",
          hours: {
            monday: "10:00-20:00",
            tuesday: "10:00-20:00",
            wednesday: "10:00-20:00",
            thursday: "10:00-20:00",
            friday: "10:00-20:00",
            saturday: "10:00-20:00",
            sunday: "11:00-18:00"
          },
          isOpen: true
        },
        {
          name: "Target - SOMA",
          address: "789 Mission St",
          city: "San Francisco",
          state: "CA",
          zipCode: "94103",
          phone: "(415) 555-0189",
          latitude: "37.7854",
          longitude: "-122.4056",
          hours: {
            monday: "08:00-22:00",
            tuesday: "08:00-22:00",
            wednesday: "08:00-22:00",
            thursday: "08:00-22:00",
            friday: "08:00-22:00",
            saturday: "08:00-22:00",
            sunday: "08:00-21:00"
          },
          isOpen: true
        }
      ];

      const insertedStores = await db.insert(stores).values(storesData).returning();
      console.log(`Seeded ${insertedStores.length} stores`);

      // Seed products
      const productsData = [
        {
          name: "iPhone 15 Pro 128GB",
          description: "Latest iPhone with A17 Pro chip, titanium design, and advanced camera system",
          category: "Electronics",
          price: "999.00",
          imageUrl: "/images/iphone-15-pro.jpg",
          rating: "4.8",
          reviewCount: 1247,
          sku: "IPHONE15PRO128"
        },
        {
          name: "ASUS ROG Strix Gaming Laptop",
          description: "High-performance gaming laptop with RTX 4060 and Intel i7 processor",
          category: "Electronics",
          price: "1299.99",
          imageUrl: "/images/asus-rog.jpg",
          rating: "4.6",
          reviewCount: 892,
          sku: "ASUSROG15"
        }
      ];

      const insertedProducts = await db.insert(products).values(productsData).returning();
      console.log(`Seeded ${insertedProducts.length} products`);

      // Seed inventory
      const inventoryData = [];
      for (const store of insertedStores) {
        for (const product of insertedProducts) {
          inventoryData.push({
            storeId: store.id,
            productId: product.id,
            quantity: Math.floor(Math.random() * 10) + 1,
            status: Math.random() > 0.3 ? "in-stock" : Math.random() > 0.5 ? "low-stock" : "out-of-stock"
          });
        }
      }

      const insertedInventory = await db.insert(storeInventory).values(inventoryData).returning();
      console.log(`Seeded ${insertedInventory.length} inventory items`);

      // Seed stock reports
      const reportsData = [
        {
          storeId: insertedStores[0].id,
          productId: insertedProducts[0].id,
          reportedBy: "Sarah M.",
          status: "in-stock",
          content: "Just picked one up! They have about 5-6 units left on display",
          isVerified: true,
          upvotes: 12
        },
        {
          storeId: insertedStores[1].id,
          productId: insertedProducts[1].id,
          reportedBy: "Mike D.",
          status: "out-of-stock",
          content: "Target SOMA is out of gaming laptops - employee said next shipment Tuesday",
          isVerified: false,
          upvotes: 8
        }
      ];

      const insertedReports = await db.insert(stockReports).values(reportsData).returning();
      console.log(`Seeded ${insertedReports.length} stock reports`);

      console.log("Database seeding completed successfully!");
    } catch (error) {
      console.error("Error seeding database:", error);
      throw error;
    }
  }

  async getStores(): Promise<Store[]> {
    return await db.select().from(stores);
  }

  async getStore(id: string): Promise<Store | undefined> {
    const [store] = await db.select().from(stores).where(eq(stores.id, id));
    return store || undefined;
  }

  async createStore(store: InsertStore): Promise<Store> {
    const [newStore] = await db.insert(stores).values(store).returning();
    return newStore;
  }

  async getNearbyStores(latitude: number, longitude: number, radiusKm = 10): Promise<StoreWithInventory[]> {
    // Simple distance calculation for now - in production would use PostGIS
    const allStores = await db.select().from(stores);
    const nearbyStores: StoreWithInventory[] = [];

    for (const store of allStores) {
      const distance = this.calculateDistance(
        latitude, longitude,
        parseFloat(store.latitude), parseFloat(store.longitude)
      );

      if (distance <= radiusKm) {
        const storeInventories = await db
          .select({
            id: storeInventory.id,
            storeId: storeInventory.storeId,
            productId: storeInventory.productId,
            quantity: storeInventory.quantity,
            status: storeInventory.status,
            lastUpdated: storeInventory.lastUpdated,
            product: products
          })
          .from(storeInventory)
          .innerJoin(products, eq(storeInventory.productId, products.id))
          .where(eq(storeInventory.storeId, store.id));

        nearbyStores.push({
          ...store,
          inventory: storeInventories,
          distance
        });
      }
    }

    return nearbyStores.sort((a, b) => (a.distance || 0) - (b.distance || 0));
  }

  private calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371; // Earth's radius in km
    const dLat = this.deg2rad(lat2 - lat1);
    const dLon = this.deg2rad(lon2 - lon1);
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(this.deg2rad(lat1)) * Math.cos(this.deg2rad(lat2)) * 
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  }

  private deg2rad(deg: number): number {
    return deg * (Math.PI/180);
  }

  async getProducts(): Promise<Product[]> {
    return await db.select().from(products);
  }

  async getProduct(id: string): Promise<Product | undefined> {
    const [product] = await db.select().from(products).where(eq(products.id, id));
    return product || undefined;
  }

  async createProduct(product: InsertProduct): Promise<Product> {
    const [newProduct] = await db.insert(products).values(product).returning();
    return newProduct;
  }

  async searchProducts(query: string, category?: string): Promise<ProductWithAvailability[]> {
    const whereClause = category 
      ? and(like(products.name, `%${query}%`), eq(products.category, category))
      : like(products.name, `%${query}%`);

    const matchingProducts = await db
      .select()
      .from(products)
      .where(whereClause);
    const productsWithAvailability: ProductWithAvailability[] = [];

    for (const product of matchingProducts) {
      const availability = await this.getProductAvailability(product.id);
      const recentReports = await db
        .select()
        .from(stockReports)
        .where(eq(stockReports.productId, product.id))
        .orderBy(desc(stockReports.createdAt))
        .limit(5);

      productsWithAvailability.push({
        ...product,
        stores: availability.map(inv => ({
          ...inv.store,
          inventory: {
            id: inv.id,
            storeId: inv.storeId,
            productId: inv.productId,
            quantity: inv.quantity,
            status: inv.status,
            lastUpdated: inv.lastUpdated
          }
        })),
        recentReports
      });
    }

    return productsWithAvailability;
  }

  async getProductsByCategory(category: string): Promise<Product[]> {
    return await db.select().from(products).where(eq(products.category, category));
  }

  async getStoreInventory(storeId: string): Promise<StoreInventory[]> {
    return await db.select().from(storeInventory).where(eq(storeInventory.storeId, storeId));
  }

  async updateInventory(inventory: InsertStoreInventory): Promise<StoreInventory> {
    const [updated] = await db
      .insert(storeInventory)
      .values(inventory)
      .onConflictDoUpdate({
        target: [storeInventory.storeId, storeInventory.productId],
        set: {
          quantity: inventory.quantity,
          status: inventory.status,
          lastUpdated: sql`now()`
        }
      })
      .returning();
    
    return updated;
  }

  async getProductAvailability(productId: string): Promise<(StoreInventory & { store: Store })[]> {
    const availability = await db
      .select({
        id: storeInventory.id,
        storeId: storeInventory.storeId,
        productId: storeInventory.productId,
        quantity: storeInventory.quantity,
        status: storeInventory.status,
        lastUpdated: storeInventory.lastUpdated,
        store: stores
      })
      .from(storeInventory)
      .innerJoin(stores, eq(storeInventory.storeId, stores.id))
      .where(eq(storeInventory.productId, productId));

    return availability;
  }

  async getStockReports(): Promise<StockReport[]> {
    return await db.select().from(stockReports).orderBy(desc(stockReports.createdAt));
  }

  async createStockReport(report: InsertStockReport): Promise<StockReport> {
    const [newReport] = await db.insert(stockReports).values({
      ...report,
      upvotes: 0,
      isVerified: false
    }).returning();
    return newReport;
  }

  async getRecentReports(limit = 10): Promise<(StockReport & { store: Store; product: Product })[]> {
    const reports = await db
      .select({
        id: stockReports.id,
        storeId: stockReports.storeId,
        productId: stockReports.productId,
        reportedBy: stockReports.reportedBy,
        status: stockReports.status,
        content: stockReports.content,
        isVerified: stockReports.isVerified,
        upvotes: stockReports.upvotes,
        createdAt: stockReports.createdAt,
        store: stores,
        product: products
      })
      .from(stockReports)
      .innerJoin(stores, eq(stockReports.storeId, stores.id))
      .innerJoin(products, eq(stockReports.productId, products.id))
      .orderBy(desc(stockReports.createdAt))
      .limit(limit);

    return reports;
  }

  async upvoteReport(reportId: string): Promise<void> {
    await db
      .update(stockReports)
      .set({ upvotes: sql`${stockReports.upvotes} + 1` })
      .where(eq(stockReports.id, reportId));
  }

  async getCategories(): Promise<Category[]> {
    return await db.select().from(categories);
  }

  async createCategory(category: InsertCategory): Promise<Category> {
    const [newCategory] = await db.insert(categories).values(category).returning();
    return newCategory;
  }
}

export const storage = new DatabaseStorage();