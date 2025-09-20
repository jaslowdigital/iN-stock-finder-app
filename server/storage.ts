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
  type StoreWithInventory
} from "@shared/schema";
import { randomUUID } from "crypto";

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

export class MemStorage implements IStorage {
  private stores: Map<string, Store> = new Map();
  private products: Map<string, Product> = new Map();
  private inventory: Map<string, StoreInventory> = new Map();
  private stockReports: Map<string, StockReport> = new Map();
  private categories: Map<string, Category> = new Map();

  constructor() {
    this.seedData();
  }

  private seedData() {
    // Seed categories
    const categoriesData = [
      { name: "Electronics", slug: "electronics" },
      { name: "Clothing", slug: "clothing" },
      { name: "Home & Garden", slug: "home" },
      { name: "Sports", slug: "sports" },
      { name: "Toys", slug: "toys" },
      { name: "Grocery", slug: "grocery" }
    ];

    categoriesData.forEach(cat => {
      const category: Category = { id: randomUUID(), ...cat };
      this.categories.set(category.id, category);
    });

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

    storesData.forEach(store => {
      const storeEntity: Store = { 
        id: randomUUID(), 
        ...store,
        isOpen: store.isOpen ?? true 
      };
      this.stores.set(storeEntity.id, storeEntity);
    });

    // Seed products
    const productsData = [
      {
        name: "iPhone 15 Pro 128GB",
        description: "Latest iPhone with titanium design and advanced camera system",
        category: "electronics",
        price: "999.00",
        imageUrl: "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300",
        rating: "4.8",
        reviewCount: 1200,
        sku: "IPHONE15PRO128"
      },
      {
        name: "ASUS ROG Strix Gaming Laptop",
        description: "High-performance gaming laptop with RTX 4060 and 16GB RAM",
        category: "electronics",
        price: "1299.99",
        imageUrl: "https://images.unsplash.com/photo-1603302576837-37561b2e2302?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300",
        rating: "4.3",
        reviewCount: 856,
        sku: "ASUSROGSTRIX"
      }
    ];

    const storeIds = Array.from(this.stores.keys());
    
    productsData.forEach(product => {
      const productEntity: Product = { 
        id: randomUUID(), 
        ...product,
        description: product.description ?? null,
        imageUrl: product.imageUrl ?? null,
        rating: product.rating ?? "0",
        reviewCount: product.reviewCount ?? 0,
        sku: product.sku ?? null
      };
      this.products.set(productEntity.id, productEntity);

      // Add inventory for each store
      storeIds.forEach((storeId, index) => {
        const quantity = Math.floor(Math.random() * 10);
        let status: string;
        if (quantity === 0) status = "out-of-stock";
        else if (quantity <= 2) status = "low-stock";
        else status = "in-stock";

        const inventoryItem: StoreInventory = {
          id: randomUUID(),
          storeId,
          productId: productEntity.id,
          quantity,
          status,
          lastUpdated: new Date()
        };
        this.inventory.set(inventoryItem.id, inventoryItem);
      });
    });

    // Seed some stock reports
    const reportsData = [
      {
        storeId: storeIds[0],
        productId: Array.from(this.products.keys())[0],
        reportedBy: "Sarah M.",
        status: "in-stock",
        content: "Confirmed iPhone 15 Pro in stock at Best Buy Union Square - just picked one up!",
        isVerified: true,
        upvotes: 12
      },
      {
        storeId: storeIds[2],
        productId: Array.from(this.products.keys())[1],
        reportedBy: "Mike D.",
        status: "out-of-stock",
        content: "Target SOMA is out of gaming laptops - employee said next shipment Tuesday",
        isVerified: false,
        upvotes: 8
      }
    ];

    reportsData.forEach(report => {
      const reportEntity: StockReport = {
        id: randomUUID(),
        ...report,
        createdAt: new Date()
      };
      this.stockReports.set(reportEntity.id, reportEntity);
    });
  }

  private calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371; // Earth's radius in kilometers
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  }

  async getStores(): Promise<Store[]> {
    return Array.from(this.stores.values());
  }

  async getStore(id: string): Promise<Store | undefined> {
    return this.stores.get(id);
  }

  async createStore(store: InsertStore): Promise<Store> {
    const id = randomUUID();
    const storeEntity: Store = { ...store, id };
    this.stores.set(id, storeEntity);
    return storeEntity;
  }

  async getNearbyStores(latitude: number, longitude: number, radiusKm: number = 50): Promise<StoreWithInventory[]> {
    const stores = Array.from(this.stores.values());
    const nearbyStores = stores
      .map(store => {
        const distance = this.calculateDistance(
          latitude, 
          longitude, 
          parseFloat(store.latitude), 
          parseFloat(store.longitude)
        );
        return { ...store, distance };
      })
      .filter(store => store.distance <= radiusKm)
      .sort((a, b) => a.distance - b.distance);

    const storesWithInventory = await Promise.all(
      nearbyStores.map(async store => {
        const inventory = await this.getStoreInventory(store.id);
        const inventoryWithProducts = await Promise.all(
          inventory.map(async inv => {
            const product = await this.getProduct(inv.productId);
            return { ...inv, product: product! };
          })
        );
        return { ...store, inventory: inventoryWithProducts };
      })
    );

    return storesWithInventory;
  }

  async getProducts(): Promise<Product[]> {
    return Array.from(this.products.values());
  }

  async getProduct(id: string): Promise<Product | undefined> {
    return this.products.get(id);
  }

  async createProduct(product: InsertProduct): Promise<Product> {
    const id = randomUUID();
    const productEntity: Product = { ...product, id };
    this.products.set(id, productEntity);
    return productEntity;
  }

  async searchProducts(query: string, category?: string): Promise<ProductWithAvailability[]> {
    const products = Array.from(this.products.values());
    let filteredProducts = products.filter(product => 
      product.name.toLowerCase().includes(query.toLowerCase()) ||
      product.description?.toLowerCase().includes(query.toLowerCase())
    );

    if (category && category !== "all") {
      filteredProducts = filteredProducts.filter(product => product.category === category);
    }

    const productsWithAvailability = await Promise.all(
      filteredProducts.map(async product => {
        const availability = await this.getProductAvailability(product.id);
        const stores = availability.map(inv => ({
          ...inv.store,
          inventory: inv,
          distance: 0.3 + Math.random() * 2 // Mock distance for demo
        }));

        const recentReports = Array.from(this.stockReports.values())
          .filter(report => report.productId === product.id)
          .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
          .slice(0, 5);

        return {
          ...product,
          stores,
          recentReports
        };
      })
    );

    return productsWithAvailability;
  }

  async getProductsByCategory(category: string): Promise<Product[]> {
    const products = Array.from(this.products.values());
    return products.filter(product => product.category === category);
  }

  async getStoreInventory(storeId: string): Promise<StoreInventory[]> {
    const inventory = Array.from(this.inventory.values());
    return inventory.filter(inv => inv.storeId === storeId);
  }

  async updateInventory(inventory: InsertStoreInventory): Promise<StoreInventory> {
    const existing = Array.from(this.inventory.values())
      .find(inv => inv.storeId === inventory.storeId && inv.productId === inventory.productId);

    if (existing) {
      const updated: StoreInventory = {
        ...existing,
        ...inventory,
        lastUpdated: new Date()
      };
      this.inventory.set(existing.id, updated);
      return updated;
    } else {
      const id = randomUUID();
      const newInventory: StoreInventory = {
        ...inventory,
        id,
        quantity: inventory.quantity ?? 0,
        lastUpdated: new Date()
      };
      this.inventory.set(id, newInventory);
      return newInventory;
    }
  }

  async getProductAvailability(productId: string): Promise<(StoreInventory & { store: Store })[]> {
    const inventory = Array.from(this.inventory.values());
    const productInventory = inventory.filter(inv => inv.productId === productId);
    
    return await Promise.all(
      productInventory.map(async inv => {
        const store = await this.getStore(inv.storeId);
        return { ...inv, store: store! };
      })
    );
  }

  async getStockReports(): Promise<StockReport[]> {
    return Array.from(this.stockReports.values());
  }

  async createStockReport(report: InsertStockReport): Promise<StockReport> {
    const id = randomUUID();
    const reportEntity: StockReport = {
      ...report,
      id,
      content: report.content ?? null,
      createdAt: new Date(),
      upvotes: 0,
      isVerified: false
    };
    this.stockReports.set(id, reportEntity);
    return reportEntity;
  }

  async getRecentReports(limit: number = 10): Promise<(StockReport & { store: Store; product: Product })[]> {
    const reports = Array.from(this.stockReports.values())
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, limit);

    return await Promise.all(
      reports.map(async report => {
        const store = await this.getStore(report.storeId);
        const product = await this.getProduct(report.productId);
        return { ...report, store: store!, product: product! };
      })
    );
  }

  async upvoteReport(reportId: string): Promise<void> {
    const report = this.stockReports.get(reportId);
    if (report) {
      const updated = { ...report, upvotes: (report.upvotes || 0) + 1 };
      this.stockReports.set(reportId, updated);
    }
  }

  async getCategories(): Promise<Category[]> {
    return Array.from(this.categories.values());
  }

  async createCategory(category: InsertCategory): Promise<Category> {
    const id = randomUUID();
    const categoryEntity: Category = { ...category, id };
    this.categories.set(id, categoryEntity);
    return categoryEntity;
  }
}

export const storage = new MemStorage();
