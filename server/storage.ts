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
import { eq, like, and, sql, desc, ilike } from "drizzle-orm";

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
  getProductByQRCode(qrCode: string, latitude: number, longitude: number, radiusKm?: number): Promise<ProductWithAvailability | null>;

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

      // Seed stores from major cities across all states
      const storesData = [
        // California - San Francisco
        {
          name: "Best Buy - Union Square",
          address: "845 Market St",
          city: "San Francisco",
          state: "CA",
          zipCode: "94103",
          phone: "(415) 555-0123",
          latitude: "37.7849",
          longitude: "-122.4063",
          hours: { monday: "10:00-21:00", tuesday: "10:00-21:00", wednesday: "10:00-21:00", thursday: "10:00-21:00", friday: "10:00-21:00", saturday: "10:00-21:00", sunday: "11:00-19:00" },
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
          hours: { monday: "10:00-20:00", tuesday: "10:00-20:00", wednesday: "10:00-20:00", thursday: "10:00-20:00", friday: "10:00-20:00", saturday: "10:00-20:00", sunday: "11:00-18:00" },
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
          hours: { monday: "08:00-22:00", tuesday: "08:00-22:00", wednesday: "08:00-22:00", thursday: "08:00-22:00", friday: "08:00-22:00", saturday: "08:00-22:00", sunday: "08:00-21:00" },
          isOpen: true
        },
        // California - Los Angeles
        {
          name: "Best Buy - Beverly Hills",
          address: "8801 Beverly Blvd",
          city: "Los Angeles",
          state: "CA",
          zipCode: "90048",
          phone: "(310) 555-0234",
          latitude: "34.0754",
          longitude: "-118.3774",
          hours: { monday: "10:00-21:00", tuesday: "10:00-21:00", wednesday: "10:00-21:00", thursday: "10:00-21:00", friday: "10:00-21:00", saturday: "10:00-21:00", sunday: "11:00-19:00" },
          isOpen: true
        },
        {
          name: "Apple Store - Grove",
          address: "189 The Grove Dr",
          city: "Los Angeles",
          state: "CA",
          zipCode: "90036",
          phone: "(323) 555-0567",
          latitude: "34.0719",
          longitude: "-118.3560",
          hours: { monday: "10:00-21:00", tuesday: "10:00-21:00", wednesday: "10:00-21:00", thursday: "10:00-21:00", friday: "10:00-21:00", saturday: "10:00-21:00", sunday: "11:00-19:00" },
          isOpen: true
        },
        // New York - Manhattan
        {
          name: "Best Buy - Union Square",
          address: "52 E 14th St",
          city: "Manhattan",
          state: "NY",
          zipCode: "10003",
          phone: "(212) 555-0890",
          latitude: "40.7359",
          longitude: "-73.9911",
          hours: { monday: "10:00-21:00", tuesday: "10:00-21:00", wednesday: "10:00-21:00", thursday: "10:00-21:00", friday: "10:00-21:00", saturday: "10:00-21:00", sunday: "11:00-19:00" },
          isOpen: true
        },
        {
          name: "Apple Store - Fifth Avenue",
          address: "767 5th Ave",
          city: "Manhattan",
          state: "NY",
          zipCode: "10153",
          phone: "(212) 555-0123",
          latitude: "40.7637",
          longitude: "-73.9723",
          hours: { monday: "10:00-22:00", tuesday: "10:00-22:00", wednesday: "10:00-22:00", thursday: "10:00-22:00", friday: "10:00-22:00", saturday: "10:00-22:00", sunday: "10:00-20:00" },
          isOpen: true
        },
        // Texas - Houston
        {
          name: "Best Buy - Galleria",
          address: "4082 Westheimer Rd",
          city: "Houston",
          state: "TX",
          zipCode: "77027",
          phone: "(713) 555-0456",
          latitude: "29.7370",
          longitude: "-95.4597",
          hours: { monday: "10:00-21:00", tuesday: "10:00-21:00", wednesday: "10:00-21:00", thursday: "10:00-21:00", friday: "10:00-21:00", saturday: "10:00-21:00", sunday: "11:00-19:00" },
          isOpen: true
        },
        {
          name: "Apple Store - Highland Village",
          address: "4076 Westheimer Rd",
          city: "Houston",
          state: "TX",
          zipCode: "77027",
          phone: "(713) 555-0789",
          latitude: "29.7368",
          longitude: "-95.4593",
          hours: { monday: "10:00-21:00", tuesday: "10:00-21:00", wednesday: "10:00-21:00", thursday: "10:00-21:00", friday: "10:00-21:00", saturday: "10:00-21:00", sunday: "11:00-19:00" },
          isOpen: true
        },
        // Illinois - Chicago
        {
          name: "Best Buy - North Michigan",
          address: "830 N Michigan Ave",
          city: "Chicago",
          state: "IL",
          zipCode: "60611",
          phone: "(312) 555-0123",
          latitude: "41.8981",
          longitude: "-87.6242",
          hours: { monday: "10:00-21:00", tuesday: "10:00-21:00", wednesday: "10:00-21:00", thursday: "10:00-21:00", friday: "10:00-21:00", saturday: "10:00-21:00", sunday: "11:00-19:00" },
          isOpen: true
        },
        {
          name: "Apple Store - North Michigan Avenue",
          address: "679 N Michigan Ave",
          city: "Chicago",
          state: "IL",
          zipCode: "60611",
          phone: "(312) 555-0456",
          latitude: "41.8943",
          longitude: "-87.6238",
          hours: { monday: "10:00-20:00", tuesday: "10:00-20:00", wednesday: "10:00-20:00", thursday: "10:00-20:00", friday: "10:00-20:00", saturday: "10:00-20:00", sunday: "11:00-18:00" },
          isOpen: true
        },
        // Florida - Miami
        {
          name: "Best Buy - Dadeland",
          address: "9555 S Dixie Hwy",
          city: "Miami",
          state: "FL",
          zipCode: "33156",
          phone: "(305) 555-0789",
          latitude: "25.6866",
          longitude: "-80.3151",
          hours: { monday: "10:00-21:00", tuesday: "10:00-21:00", wednesday: "10:00-21:00", thursday: "10:00-21:00", friday: "10:00-21:00", saturday: "10:00-21:00", sunday: "11:00-19:00" },
          isOpen: true
        },
        {
          name: "Apple Store - Lincoln Road",
          address: "1021 Lincoln Rd",
          city: "Miami",
          state: "FL",
          zipCode: "33139",
          phone: "(305) 555-0012",
          latitude: "25.7907",
          longitude: "-80.1448",
          hours: { monday: "10:00-22:00", tuesday: "10:00-22:00", wednesday: "10:00-22:00", thursday: "10:00-22:00", friday: "10:00-22:00", saturday: "10:00-22:00", sunday: "11:00-20:00" },
          isOpen: true
        },
        // Washington - Seattle
        {
          name: "Best Buy - Downtown",
          address: "302 Pine St",
          city: "Seattle",
          state: "WA",
          zipCode: "98101",
          phone: "(206) 555-0345",
          latitude: "47.6106",
          longitude: "-122.3356",
          hours: { monday: "10:00-21:00", tuesday: "10:00-21:00", wednesday: "10:00-21:00", thursday: "10:00-21:00", friday: "10:00-21:00", saturday: "10:00-21:00", sunday: "11:00-19:00" },
          isOpen: true
        },
        {
          name: "Apple Store - University Village",
          address: "4622 26th Ave NE",
          city: "Seattle",
          state: "WA",
          zipCode: "98105",
          phone: "(206) 555-0678",
          latitude: "47.6606",
          longitude: "-122.2978",
          hours: { monday: "10:00-21:00", tuesday: "10:00-21:00", wednesday: "10:00-21:00", thursday: "10:00-21:00", friday: "10:00-21:00", saturday: "10:00-21:00", sunday: "11:00-19:00" },
          isOpen: true
        },
        // Georgia - Atlanta
        {
          name: "Best Buy - Lenox Square",
          address: "3393 Peachtree Rd NE",
          city: "Atlanta",
          state: "GA",
          zipCode: "30326",
          phone: "(404) 555-0901",
          latitude: "33.8470",
          longitude: "-84.3634",
          hours: { monday: "10:00-21:00", tuesday: "10:00-21:00", wednesday: "10:00-21:00", thursday: "10:00-21:00", friday: "10:00-21:00", saturday: "10:00-21:00", sunday: "12:00-18:00" },
          isOpen: true
        },
        {
          name: "Apple Store - Lenox Square",
          address: "3393 Peachtree Rd NE",
          city: "Atlanta",
          state: "GA",
          zipCode: "30326",
          phone: "(404) 555-0234",
          latitude: "33.8468",
          longitude: "-84.3632",
          hours: { monday: "10:00-21:00", tuesday: "10:00-21:00", wednesday: "10:00-21:00", thursday: "10:00-21:00", friday: "10:00-21:00", saturday: "10:00-21:00", sunday: "12:00-18:00" },
          isOpen: true
        },
        // Massachusetts - Boston
        {
          name: "Best Buy - Back Bay",
          address: "401 Park Dr",
          city: "Boston",
          state: "MA",
          zipCode: "02215",
          phone: "(617) 555-0567",
          latitude: "42.3467",
          longitude: "-71.1000",
          hours: { monday: "10:00-21:00", tuesday: "10:00-21:00", wednesday: "10:00-21:00", thursday: "10:00-21:00", friday: "10:00-21:00", saturday: "10:00-21:00", sunday: "11:00-19:00" },
          isOpen: true
        },
        {
          name: "Apple Store - Boylston Street",
          address: "815 Boylston St",
          city: "Boston",
          state: "MA",
          zipCode: "02116",
          phone: "(617) 555-0890",
          latitude: "42.3495",
          longitude: "-71.0814",
          hours: { monday: "10:00-20:00", tuesday: "10:00-20:00", wednesday: "10:00-20:00", thursday: "10:00-20:00", friday: "10:00-20:00", saturday: "10:00-20:00", sunday: "11:00-18:00" },
          isOpen: true
        },
        // Arizona - Phoenix
        {
          name: "Best Buy - Desert Sky",
          address: "7611 W Thomas Rd",
          city: "Phoenix",
          state: "AZ",
          zipCode: "85033",
          phone: "(623) 555-0345",
          latitude: "33.4734",
          longitude: "-112.2384",
          hours: { monday: "10:00-21:00", tuesday: "10:00-21:00", wednesday: "10:00-21:00", thursday: "10:00-21:00", friday: "10:00-21:00", saturday: "10:00-21:00", sunday: "11:00-19:00" },
          isOpen: true
        },
        {
          name: "Apple Store - Scottsdale Fashion Square",
          address: "7014 E Camelback Rd",
          city: "Phoenix",
          state: "AZ",
          zipCode: "85251",
          phone: "(480) 555-0678",
          latitude: "33.5026",
          longitude: "-111.9295",
          hours: { monday: "10:00-21:00", tuesday: "10:00-21:00", wednesday: "10:00-21:00", thursday: "10:00-21:00", friday: "10:00-21:00", saturday: "10:00-21:00", sunday: "11:00-19:00" },
          isOpen: true
        },
        // Nevada - Las Vegas
        {
          name: "Best Buy - Paradise",
          address: "4500 W Tropicana Ave",
          city: "Las Vegas",
          state: "NV",
          zipCode: "89103",
          phone: "(702) 555-0901",
          latitude: "36.1002",
          longitude: "-115.2039",
          hours: { monday: "10:00-21:00", tuesday: "10:00-21:00", wednesday: "10:00-21:00", thursday: "10:00-21:00", friday: "10:00-21:00", saturday: "10:00-21:00", sunday: "11:00-19:00" },
          isOpen: true
        },
        {
          name: "Apple Store - Fashion Show",
          address: "3200 Las Vegas Blvd S",
          city: "Las Vegas",
          state: "NV",
          zipCode: "89109",
          phone: "(702) 555-0234",
          latitude: "36.1281",
          longitude: "-115.1742",
          hours: { monday: "10:00-22:00", tuesday: "10:00-22:00", wednesday: "10:00-22:00", thursday: "10:00-22:00", friday: "10:00-22:00", saturday: "10:00-22:00", sunday: "11:00-20:00" },
          isOpen: true
        },
        // Colorado - Denver
        {
          name: "Best Buy - Cherry Creek",
          address: "3000 E 1st Ave",
          city: "Denver",
          state: "CO",
          zipCode: "80206",
          phone: "(303) 555-0567",
          latitude: "39.7175",
          longitude: "-104.9564",
          hours: { monday: "10:00-21:00", tuesday: "10:00-21:00", wednesday: "10:00-21:00", thursday: "10:00-21:00", friday: "10:00-21:00", saturday: "10:00-21:00", sunday: "11:00-19:00" },
          isOpen: true
        },
        {
          name: "Apple Store - Cherry Creek",
          address: "3000 E 1st Ave",
          city: "Denver",
          state: "CO",
          zipCode: "80206",
          phone: "(303) 555-0890",
          latitude: "39.7173",
          longitude: "-104.9562",
          hours: { monday: "10:00-21:00", tuesday: "10:00-21:00", wednesday: "10:00-21:00", thursday: "10:00-21:00", friday: "10:00-21:00", saturday: "10:00-21:00", sunday: "11:00-19:00" },
          isOpen: true
        },
        // Oregon - Portland
        {
          name: "Best Buy - Cascade Station",
          address: "9500 NE Cascades Pkwy",
          city: "Portland",
          state: "OR",
          zipCode: "97220",
          phone: "(503) 555-0123",
          latitude: "45.5577",
          longitude: "-122.5636",
          hours: { monday: "10:00-21:00", tuesday: "10:00-21:00", wednesday: "10:00-21:00", thursday: "10:00-21:00", friday: "10:00-21:00", saturday: "10:00-21:00", sunday: "11:00-19:00" },
          isOpen: true
        },
        {
          name: "Apple Store - Pioneer Place",
          address: "700 SW 5th Ave",
          city: "Portland",
          state: "OR",
          zipCode: "97204",
          phone: "(503) 555-0456",
          latitude: "45.5189",
          longitude: "-122.6751",
          hours: { monday: "10:00-21:00", tuesday: "10:00-21:00", wednesday: "10:00-21:00", thursday: "10:00-21:00", friday: "10:00-21:00", saturday: "10:00-21:00", sunday: "11:00-19:00" },
          isOpen: true
        },
        // Tennessee - Nashville
        {
          name: "Best Buy - Cool Springs",
          address: "1800 Galleria Blvd",
          city: "Nashville",
          state: "TN",
          zipCode: "37067",
          phone: "(615) 555-0789",
          latitude: "35.9875",
          longitude: "-86.8595",
          hours: { monday: "10:00-21:00", tuesday: "10:00-21:00", wednesday: "10:00-21:00", thursday: "10:00-21:00", friday: "10:00-21:00", saturday: "10:00-21:00", sunday: "11:00-19:00" },
          isOpen: true
        },
        {
          name: "Apple Store - Green Hills",
          address: "2126 Abbott Martin Rd",
          city: "Nashville",
          state: "TN",
          zipCode: "37215",
          phone: "(615) 555-0012",
          latitude: "36.1073",
          longitude: "-86.8144",
          hours: { monday: "10:00-21:00", tuesday: "10:00-21:00", wednesday: "10:00-21:00", thursday: "10:00-21:00", friday: "10:00-21:00", saturday: "10:00-21:00", sunday: "12:00-18:00" },
          isOpen: true
        },
        // North Carolina - Charlotte  
        {
          name: "Best Buy - SouthPark",
          address: "4400 Sharon Rd",
          city: "Charlotte",
          state: "NC",
          zipCode: "28211",
          phone: "(704) 555-0345",
          latitude: "35.1580",
          longitude: "-80.8314",
          hours: { monday: "10:00-21:00", tuesday: "10:00-21:00", wednesday: "10:00-21:00", thursday: "10:00-21:00", friday: "10:00-21:00", saturday: "10:00-21:00", sunday: "11:00-19:00" },
          isOpen: true
        },
        {
          name: "Apple Store - SouthPark",
          address: "4400 Sharon Rd",
          city: "Charlotte",
          state: "NC",
          zipCode: "28211",
          phone: "(704) 555-0678",
          latitude: "35.1578",
          longitude: "-80.8312",
          hours: { monday: "10:00-21:00", tuesday: "10:00-21:00", wednesday: "10:00-21:00", thursday: "10:00-21:00", friday: "10:00-21:00", saturday: "10:00-21:00", sunday: "12:00-18:00" },
          isOpen: true
        },
        // Pennsylvania - Philadelphia
        {
          name: "Best Buy - South Street",
          address: "1818 South St",
          city: "Philadelphia",
          state: "PA",
          zipCode: "19146",
          phone: "(215) 555-0901",
          latitude: "39.9446",
          longitude: "-75.1707",
          hours: { monday: "10:00-21:00", tuesday: "10:00-21:00", wednesday: "10:00-21:00", thursday: "10:00-21:00", friday: "10:00-21:00", saturday: "10:00-21:00", sunday: "11:00-19:00" },
          isOpen: true
        },
        {
          name: "Apple Store - Walnut Street",
          address: "1607 Walnut St",
          city: "Philadelphia",
          state: "PA",
          zipCode: "19103",
          phone: "(215) 555-0234",
          latitude: "39.9489",
          longitude: "-75.1651",
          hours: { monday: "10:00-20:00", tuesday: "10:00-20:00", wednesday: "10:00-20:00", thursday: "10:00-20:00", friday: "10:00-20:00", saturday: "10:00-20:00", sunday: "11:00-18:00" },
          isOpen: true
        },
        // Michigan - Detroit
        {
          name: "Best Buy - Troy",
          address: "2209 W Maple Rd",
          city: "Detroit",
          state: "MI",
          zipCode: "48084",
          phone: "(248) 555-0567",
          latitude: "42.5445",
          longitude: "-83.1838",
          hours: { monday: "10:00-21:00", tuesday: "10:00-21:00", wednesday: "10:00-21:00", thursday: "10:00-21:00", friday: "10:00-21:00", saturday: "10:00-21:00", sunday: "11:00-19:00" },
          isOpen: true
        },
        {
          name: "Apple Store - Somerset Collection",
          address: "2800 W Big Beaver Rd",
          city: "Detroit",
          state: "MI",
          zipCode: "48084",
          phone: "(248) 555-0890",
          latitude: "42.5590",
          longitude: "-83.1883",
          hours: { monday: "10:00-21:00", tuesday: "10:00-21:00", wednesday: "10:00-21:00", thursday: "10:00-21:00", Friday: "10:00-21:00", saturday: "10:00-21:00", sunday: "11:00-18:00" },
          isOpen: true
        },
        // Minnesota - Minneapolis
        {
          name: "Best Buy - Mall of America",
          address: "60 E Broadway",
          city: "Minneapolis",
          state: "MN",
          zipCode: "55425",
          phone: "(952) 555-0123",
          latitude: "44.8548",
          longitude: "-93.2422",
          hours: { monday: "10:00-21:00", tuesday: "10:00-21:00", wednesday: "10:00-21:00", thursday: "10:00-21:00", friday: "10:00-21:00", saturday: "10:00-21:00", sunday: "11:00-19:00" },
          isOpen: true
        },
        {
          name: "Apple Store - Mall of America",
          address: "60 E Broadway",
          city: "Minneapolis",
          state: "MN",
          zipCode: "55425",
          phone: "(952) 555-0456",
          latitude: "44.8546",
          longitude: "-93.2420",
          hours: { monday: "10:00-21:00", tuesday: "10:00-21:00", wednesday: "10:00-21:00", thursday: "10:00-21:00", friday: "10:00-21:00", saturday: "10:00-21:00", sunday: "11:00-18:00" },
          isOpen: true
        },
        // Wisconsin - Milwaukee
        {
          name: "Best Buy - Mayfair",
          address: "2500 N Mayfair Rd",
          city: "Milwaukee",
          state: "WI",
          zipCode: "53226",
          phone: "(414) 555-0789",
          latitude: "43.0642",
          longitude: "-88.0340",
          hours: { monday: "10:00-21:00", tuesday: "10:00-21:00", wednesday: "10:00-21:00", thursday: "10:00-21:00", friday: "10:00-21:00", saturday: "10:00-21:00", sunday: "11:00-19:00" },
          isOpen: true
        },
        {
          name: "Apple Store - Mayfair",
          address: "2500 N Mayfair Rd",
          city: "Milwaukee",
          state: "WI",
          zipCode: "53226", 
          phone: "(414) 555-0012",
          latitude: "43.0640",
          longitude: "-88.0338",
          hours: { monday: "10:00-20:00", tuesday: "10:00-20:00", wednesday: "10:00-20:00", thursday: "10:00-20:00", friday: "10:00-20:00", saturday: "10:00-20:00", sunday: "11:00-18:00" },
          isOpen: true
        },
        // Missouri - Kansas City
        {
          name: "Best Buy - Independence",
          address: "19010 E Valley View Pkwy",
          city: "Kansas City",
          state: "MO",
          zipCode: "64055",
          phone: "(816) 555-0345",
          latitude: "39.0921",
          longitude: "-94.3593",
          hours: { monday: "10:00-21:00", tuesday: "10:00-21:00", wednesday: "10:00-21:00", thursday: "10:00-21:00", friday: "10:00-21:00", saturday: "10:00-21:00", sunday: "11:00-19:00" },
          isOpen: true
        },
        {
          name: "Apple Store - Leawood",
          address: "4700 W 119th St",
          city: "Kansas City",
          state: "MO",
          zipCode: "66209",
          phone: "(913) 555-0678",
          latitude: "38.9131",
          longitude: "-94.6472",
          hours: { monday: "10:00-21:00", tuesday: "10:00-21:00", wednesday: "10:00-21:00", thursday: "10:00-21:00", friday: "10:00-21:00", saturday: "10:00-21:00", sunday: "11:00-19:00" },
          isOpen: true
        },
        // Louisiana - New Orleans  
        {
          name: "Best Buy - Metairie",
          address: "3301 Veterans Memorial Blvd",
          city: "New Orleans",
          state: "LA",
          zipCode: "70002",
          phone: "(504) 555-0901",
          latitude: "29.9967",
          longitude: "-90.1548",
          hours: { monday: "10:00-21:00", tuesday: "10:00-21:00", wednesday: "10:00-21:00", thursday: "10:00-21:00", friday: "10:00-21:00", saturday: "10:00-21:00", sunday: "11:00-19:00" },
          isOpen: true
        },
        {
          name: "Apple Store - The Shops at Canal Place",
          address: "333 Canal St",
          city: "New Orleans",
          state: "LA",
          zipCode: "70130",
          phone: "(504) 555-0234",
          latitude: "29.9508",
          longitude: "-90.0671",
          hours: { monday: "10:00-20:00", tuesday: "10:00-20:00", wednesday: "10:00-20:00", thursday: "10:00-20:00", friday: "10:00-20:00", saturday: "10:00-20:00", sunday: "12:00-18:00" },
          isOpen: true
        },
        // Utah - Salt Lake City
        {
          name: "Best Buy - Fashion Place",
          address: "6191 S State St",
          city: "Salt Lake City",
          state: "UT",
          zipCode: "84107",
          phone: "(801) 555-0567",
          latitude: "40.6501",
          longitude: "-111.8932",
          hours: { monday: "10:00-21:00", tuesday: "10:00-21:00", wednesday: "10:00-21:00", thursday: "10:00-21:00", friday: "10:00-21:00", saturday: "10:00-21:00", sunday: "11:00-19:00" },
          isOpen: true
        },
        {
          name: "Apple Store - Fashion Place",
          address: "6191 S State St",
          city: "Salt Lake City",
          state: "UT",
          zipCode: "84107",
          phone: "(801) 555-0890",
          latitude: "40.6499",
          longitude: "-111.8930",
          hours: { monday: "10:00-21:00", tuesday: "10:00-21:00", wednesday: "10:00-21:00", thursday: "10:00-21:00", friday: "10:00-21:00", saturday: "10:00-21:00", sunday: "12:00-18:00" },
          isOpen: true
        },
        // Oklahoma - Oklahoma City
        {
          name: "Best Buy - Penn Square",
          address: "1901 NW Expressway",
          city: "Oklahoma City",
          state: "OK",
          zipCode: "73118",
          phone: "(405) 555-0123",
          latitude: "35.5341",
          longitude: "-97.6103",
          hours: { monday: "10:00-21:00", tuesday: "10:00-21:00", wednesday: "10:00-21:00", thursday: "10:00-21:00", friday: "10:00-21:00", saturday: "10:00-21:00", sunday: "11:00-19:00" },
          isOpen: true
        },
        {
          name: "Apple Store - Penn Square Mall",
          address: "1901 NW Expressway",
          city: "Oklahoma City",
          state: "OK",
          zipCode: "73118",
          phone: "(405) 555-0456",
          latitude: "35.5339",
          longitude: "-97.6101",
          hours: { monday: "10:00-21:00", tuesday: "10:00-21:00", wednesday: "10:00-21:00", thursday: "10:00-21:00", friday: "10:00-21:00", saturday: "10:00-21:00", sunday: "12:00-18:00" },
          isOpen: true
        },
        // New Mexico - Albuquerque
        {
          name: "Best Buy - Coronado Center",
          address: "6600 Menaul Blvd NE",
          city: "Albuquerque",
          state: "NM",
          zipCode: "87110",
          phone: "(505) 555-0789",
          latitude: "35.1084",
          longitude: "-106.5894",
          hours: { monday: "10:00-21:00", tuesday: "10:00-21:00", wednesday: "10:00-21:00", thursday: "10:00-21:00", friday: "10:00-21:00", saturday: "10:00-21:00", sunday: "11:00-19:00" },
          isOpen: true
        },
        {
          name: "Apple Store - ABQ Uptown",
          address: "2200 Q St NE",
          city: "Albuquerque",
          state: "NM",
          zipCode: "87110",
          phone: "(505) 555-0012",
          latitude: "35.1183",
          longitude: "-106.5394",
          hours: { monday: "10:00-21:00", tuesday: "10:00-21:00", wednesday: "10:00-21:00", thursday: "10:00-21:00", friday: "10:00-21:00", saturday: "10:00-21:00", sunday: "11:00-19:00" },
          isOpen: true
        },
        
        // GROCERY STORES NATIONWIDE
        
        // California - Major Grocery Chains
        {
          name: "Walmart Supercenter - San Francisco",
          address: "735 Gateway Blvd",
          city: "San Francisco",
          state: "CA",
          zipCode: "94080",
          phone: "(650) 555-0100",
          latitude: "37.6624",
          longitude: "-122.4661",
          hours: { monday: "06:00-23:00", tuesday: "06:00-23:00", wednesday: "06:00-23:00", thursday: "06:00-23:00", friday: "06:00-23:00", saturday: "06:00-23:00", sunday: "06:00-23:00" },
          isOpen: true
        },
        {
          name: "Safeway - Mission District",
          address: "2020 Market St",
          city: "San Francisco", 
          state: "CA",
          zipCode: "94114",
          phone: "(415) 555-0200",
          latitude: "37.7672",
          longitude: "-122.4297",
          hours: { monday: "05:00-01:00", tuesday: "05:00-01:00", wednesday: "05:00-01:00", thursday: "05:00-01:00", friday: "05:00-01:00", saturday: "05:00-01:00", sunday: "05:00-01:00" },
          isOpen: true
        },
        {
          name: "Whole Foods Market - SOMA",
          address: "399 4th St",
          city: "San Francisco",
          state: "CA",
          zipCode: "94107",
          phone: "(415) 555-0300",
          latitude: "37.7816",
          longitude: "-122.4052",
          hours: { monday: "07:00-22:00", tuesday: "07:00-22:00", wednesday: "07:00-22:00", thursday: "07:00-22:00", friday: "07:00-22:00", saturday: "07:00-22:00", sunday: "08:00-21:00" },
          isOpen: true
        },
        {
          name: "Kroger - Los Angeles",
          address: "8150 Santa Monica Blvd",
          city: "Los Angeles",
          state: "CA", 
          zipCode: "90046",
          phone: "(323) 555-0400",
          latitude: "34.0901",
          longitude: "-118.3712",
          hours: { monday: "06:00-24:00", tuesday: "06:00-24:00", wednesday: "06:00-24:00", thursday: "06:00-24:00", friday: "06:00-24:00", saturday: "06:00-24:00", sunday: "06:00-24:00" },
          isOpen: true
        },
        
        // New York - Major Grocery Chains
        {
          name: "Walmart Neighborhood Market - Manhattan",
          address: "517 E 117th St",
          city: "Manhattan",
          state: "NY",
          zipCode: "10029",
          phone: "(212) 555-0500",
          latitude: "40.7978",
          longitude: "-73.9442",
          hours: { monday: "06:00-24:00", tuesday: "06:00-24:00", wednesday: "06:00-24:00", thursday: "06:00-24:00", friday: "06:00-24:00", saturday: "06:00-24:00", sunday: "06:00-24:00" },
          isOpen: true
        },
        {
          name: "Whole Foods Market - Union Square",
          address: "4 Union Square S",
          city: "Manhattan",
          state: "NY",
          zipCode: "10003",
          phone: "(212) 555-0600",
          latitude: "40.7359",
          longitude: "-73.9906",
          hours: { monday: "07:00-23:00", tuesday: "07:00-23:00", Wednesday: "07:00-23:00", thursday: "07:00-23:00", friday: "07:00-23:00", saturday: "07:00-23:00", sunday: "08:00-22:00" },
          isOpen: true
        },
        {
          name: "Key Food - East Village",
          address: "52 Avenue B",
          city: "Manhattan",
          state: "NY",
          zipCode: "10009",
          phone: "(212) 555-0700",
          latitude: "40.7247",
          longitude: "-73.9833",
          hours: { monday: "07:00-23:00", tuesday: "07:00-23:00", wednesday: "07:00-23:00", thursday: "07:00-23:00", friday: "07:00-23:00", saturday: "07:00-23:00", sunday: "08:00-22:00" },
          isOpen: true
        },
        
        // Texas - Major Grocery Chains
        {
          name: "H-E-B - Houston",
          address: "4121 San Felipe St",
          city: "Houston", 
          state: "TX",
          zipCode: "77027",
          phone: "(713) 555-0800",
          latitude: "29.7437",
          longitude: "-95.4329",
          hours: { monday: "06:00-24:00", tuesday: "06:00-24:00", wednesday: "06:00-24:00", thursday: "06:00-24:00", friday: "06:00-24:00", saturday: "06:00-24:00", sunday: "06:00-24:00" },
          isOpen: true
        },
        {
          name: "Kroger - Houston Galleria",
          address: "3300 Chimney Rock Rd",
          city: "Houston",
          state: "TX",
          zipCode: "77056",
          phone: "(713) 555-0900",
          latitude: "29.7372",
          longitude: "-95.4602",
          hours: { monday: "06:00-24:00", tuesday: "06:00-24:00", wednesday: "06:00-24:00", thursday: "06:00-24:00", friday: "06:00-24:00", saturday: "06:00-24:00", sunday: "06:00-24:00" },
          isOpen: true
        },
        {
          name: "Whole Foods Market - River Oaks",
          address: "2955 Kirby Dr",
          city: "Houston",
          state: "TX",
          zipCode: "77098", 
          phone: "(713) 555-1000",
          latitude: "29.7368",
          longitude: "-95.4145",
          hours: { monday: "07:00-22:00", tuesday: "07:00-22:00", wednesday: "07:00-22:00", thursday: "07:00-22:00", friday: "07:00-22:00", saturday: "07:00-22:00", sunday: "08:00-21:00" },
          isOpen: true
        },
        
        // Illinois - Major Grocery Chains
        {
          name: "Jewel-Osco - Chicago Loop",
          address: "1224 S Wabash Ave",
          city: "Chicago",
          state: "IL",
          zipCode: "60605",
          phone: "(312) 555-1100",
          latitude: "41.8676",
          longitude: "-87.6256",
          hours: { monday: "06:00-24:00", tuesday: "06:00-24:00", wednesday: "06:00-24:00", thursday: "06:00-24:00", friday: "06:00-24:00", saturday: "06:00-24:00", sunday: "06:00-24:00" },
          isOpen: true
        },
        {
          name: "Whole Foods Market - River North",
          address: "30 W Huron St",
          city: "Chicago",
          state: "IL", 
          zipCode: "60654",
          phone: "(312) 555-1200",
          latitude: "41.8947",
          longitude: "-87.6297",
          hours: { monday: "07:00-22:00", tuesday: "07:00-22:00", wednesday: "07:00-22:00", thursday: "07:00-22:00", friday: "07:00-22:00", saturday: "07:00-22:00", sunday: "08:00-21:00" },
          isOpen: true
        },
        {
          name: "Mariano's - Chicago",
          address: "40 S State St", 
          city: "Chicago",
          state: "IL",
          zipCode: "60603",
          phone: "(312) 555-1300",
          latitude: "41.8819",
          longitude: "-87.6278",
          hours: { monday: "06:00-24:00", tuesday: "06:00-24:00", wednesday: "06:00-24:00", thursday: "06:00-24:00", friday: "06:00-24:00", saturday: "06:00-24:00", sunday: "06:00-24:00" },
          isOpen: true
        },
        
        // Florida - Major Grocery Chains
        {
          name: "Publix Super Market - Miami Beach",
          address: "1045 Dade Blvd",
          city: "Miami",
          state: "FL",
          zipCode: "33154",
          phone: "(305) 555-1400",
          latitude: "25.8687",
          longitude: "-80.1419",
          hours: { monday: "07:00-23:00", tuesday: "07:00-23:00", wednesday: "07:00-23:00", thursday: "07:00-23:00", friday: "07:00-23:00", saturday: "07:00-23:00", sunday: "07:00-22:00" },
          isOpen: true
        },
        {
          name: "Whole Foods Market - Brickell",
          address: "1020 Biscayne Blvd",
          city: "Miami",
          state: "FL",
          zipCode: "33132",
          phone: "(305) 555-1500",
          latitude: "25.7743",
          longitude: "-80.1887",
          hours: { monday: "07:00-22:00", tuesday: "07:00-22:00", wednesday: "07:00-22:00", thursday: "07:00-22:00", friday: "07:00-22:00", saturday: "07:00-22:00", sunday: "08:00-21:00" },
          isOpen: true
        },
        {
          name: "Winn-Dixie - Miami",
          address: "6790 W Flagler St",
          city: "Miami",
          state: "FL",
          zipCode: "33144",
          phone: "(305) 555-1600",
          latitude: "25.7731",
          longitude: "-80.3067",
          hours: { monday: "06:00-24:00", tuesday: "06:00-24:00", wednesday: "06:00-24:00", thursday: "06:00-24:00", friday: "06:00-24:00", saturday: "06:00-24:00", sunday: "06:00-24:00" },
          isOpen: true
        },
        
        // Washington - Major Grocery Chains
        {
          name: "Safeway - Seattle Capitol Hill",
          address: "1410 E John St",
          city: "Seattle",
          state: "WA",
          zipCode: "98112",
          phone: "(206) 555-1700",
          latitude: "47.6192",
          longitude: "-122.3151",
          hours: { monday: "05:00-01:00", tuesday: "05:00-01:00", wednesday: "05:00-01:00", thursday: "05:00-01:00", friday: "05:00-01:00", saturday: "05:00-01:00", sunday: "05:00-01:00" },
          isOpen: true
        },
        {
          name: "QFC - Queen Anne",
          address: "100 Mercer St",
          city: "Seattle",
          state: "WA",
          zipCode: "98109",
          phone: "(206) 555-1800",
          latitude: "47.6246",
          longitude: "-122.3563",
          hours: { monday: "06:00-24:00", tuesday: "06:00-24:00", wednesday: "06:00-24:00", thursday: "06:00-24:00", friday: "06:00-24:00", saturday: "06:00-24:00", sunday: "06:00-24:00" },
          isOpen: true
        },
        {
          name: "Whole Foods Market - South Lake Union",
          address: "2210 Westlake Ave",
          city: "Seattle", 
          state: "WA",
          zipCode: "98121",
          phone: "(206) 555-1900",
          latitude: "47.6174",
          longitude: "-122.3389",
          hours: { monday: "07:00-22:00", tuesday: "07:00-22:00", wednesday: "07:00-22:00", thursday: "07:00-22:00", friday: "07:00-22:00", saturday: "07:00-22:00", sunday: "08:00-21:00" },
          isOpen: true
        },
        
        // Georgia - Major Grocery Chains  
        {
          name: "Kroger - Midtown Atlanta",
          address: "950 W Peachtree St NW",
          city: "Atlanta",
          state: "GA",
          zipCode: "30309",
          phone: "(404) 555-2000",
          latitude: "33.7849",
          longitude: "-84.3888",
          hours: { monday: "06:00-24:00", tuesday: "06:00-24:00", wednesday: "06:00-24:00", thursday: "06:00-24:00", friday: "06:00-24:00", saturday: "06:00-24:00", sunday: "06:00-24:00" },
          isOpen: true
        },
        {
          name: "Publix Super Market - Buckhead",
          address: "3637 Peachtree Rd NE",
          city: "Atlanta",
          state: "GA",
          zipCode: "30319",
          phone: "(404) 555-2100",
          latitude: "33.8484",
          longitude: "-84.3694",
          hours: { monday: "07:00-23:00", tuesday: "07:00-23:00", wednesday: "07:00-23:00", thursday: "07:00-23:00", friday: "07:00-23:00", saturday: "07:00-23:00", sunday: "07:00-22:00" },
          isOpen: true
        },
        {
          name: "Whole Foods Market - Ponce City Market",
          address: "650 Ponce De Leon Ave NE",
          city: "Atlanta",
          state: "GA",
          zipCode: "30308",
          phone: "(404) 555-2200",
          latitude: "33.7726",
          longitude: "-84.3655",
          hours: { monday: "07:00-22:00", tuesday: "07:00-22:00", wednesday: "07:00-22:00", thursday: "07:00-22:00", friday: "07:00-22:00", saturday: "07:00-22:00", sunday: "08:00-21:00" },
          isOpen: true
        },
        
        // Massachusetts - Major Grocery Chains
        {
          name: "Stop & Shop - Boston",
          address: "181 Brighton Ave",
          city: "Boston",
          state: "MA",
          zipCode: "02134",
          phone: "(617) 555-2300",
          latitude: "42.3530",
          longitude: "-71.1376",
          hours: { monday: "06:00-24:00", tuesday: "06:00-24:00", wednesday: "06:00-24:00", thursday: "06:00-24:00", friday: "06:00-24:00", saturday: "06:00-24:00", sunday: "06:00-24:00" },
          isOpen: true
        },
        {
          name: "Whole Foods Market - Back Bay",
          address: "181 Cambridge St", 
          city: "Boston",
          state: "MA",
          zipCode: "02114",
          phone: "(617) 555-2400",
          latitude: "42.3613",
          longitude: "-71.0685",
          hours: { monday: "07:00-22:00", tuesday: "07:00-22:00", wednesday: "07:00-22:00", thursday: "07:00-22:00", friday: "07:00-22:00", saturday: "07:00-22:00", sunday: "08:00-21:00" },
          isOpen: true
        },
        {
          name: "Star Market - Fenway",
          address: "33 Kilmarnock St",
          city: "Boston",
          state: "MA",
          zipCode: "02215",
          phone: "(617) 555-2500",
          latitude: "42.3467",
          longitude: "-71.1019",
          hours: { monday: "06:00-24:00", tuesday: "06:00-24:00", wednesday: "06:00-24:00", thursday: "06:00-24:00", friday: "06:00-24:00", saturday: "06:00-24:00", sunday: "06:00-24:00" },
          isOpen: true
        }
      ];

      const insertedStores = await db.insert(stores).values(storesData).returning();
      console.log(`Seeded ${insertedStores.length} stores`);

      // Seed products
      const productsData = [
        // Electronics Products
        {
          name: "iPhone 15 Pro 128GB",
          description: "Latest iPhone with A17 Pro chip, titanium design, and advanced camera system",
          category: "Electronics",
          price: "999.00",
          imageUrl: "/images/iphone-15-pro.jpg",
          rating: "4.8",
          reviewCount: 1247,
          sku: "IPHONE15PRO128",
          qrCode: "IPHONE15PRO128-QR"
        },
        {
          name: "ASUS ROG Strix Gaming Laptop",
          description: "High-performance gaming laptop with RTX 4060 and Intel i7 processor",
          category: "Electronics",
          price: "1299.99",
          imageUrl: "/images/asus-rog.jpg",
          rating: "4.6",
          reviewCount: 892,
          sku: "ASUSROG15",
          qrCode: "ASUSROG15-QR"
        },
        
        // Grocery Products
        {
          name: "Coca-Cola Classic 12-Pack",
          description: "Classic Coca-Cola soft drink, 12 fl oz cans, pack of 12",
          category: "Grocery",
          price: "6.99",
          imageUrl: "/images/coca-cola-12pack.jpg",
          rating: "4.5",
          reviewCount: 2847,
          sku: "COKE12PACK",
          qrCode: "COKE12PACK-QR"
        },
        {
          name: "Lay's Classic Potato Chips",
          description: "America's favorite potato chips, classic flavor, 9.5 oz bag",
          category: "Grocery",
          price: "4.29",
          imageUrl: "/images/lays-classic.jpg",
          rating: "4.3",
          reviewCount: 1456,
          sku: "LAYSCLASSIC95",
          qrCode: "LAYSCLASSIC95-QR"
        },
        {
          name: "Tide Liquid Laundry Detergent",
          description: "Original scent liquid laundry detergent, 64 fl oz, 32 loads",
          category: "Grocery",
          price: "12.97",
          imageUrl: "/images/tide-original-64oz.jpg",
          rating: "4.7",
          reviewCount: 3924,
          sku: "TIDEORIGINAL64",
          qrCode: "TIDEORIGINAL64-QR"
        },
        {
          name: "Wonder Bread Classic White",
          description: "Classic white sandwich bread, 20 oz loaf, soft and fresh",
          category: "Grocery",
          price: "2.48",
          imageUrl: "/images/wonder-bread-white.jpg",
          rating: "4.1",
          reviewCount: 892,
          sku: "WONDERWHITE20",
          qrCode: "WONDERWHITE20-QR"
        },
        {
          name: "Cheerios Original Cereal",
          description: "Heart healthy whole grain oat cereal, 12 oz box",
          category: "Grocery",
          price: "5.48",
          imageUrl: "/images/cheerios-original.jpg",
          rating: "4.6",
          reviewCount: 2156,
          sku: "CHEERIOSORIGINAL",
          qrCode: "CHEERIOSORIGINAL-QR"
        },
        {
          name: "Bananas - Organic",
          description: "Fresh organic bananas, per pound",
          category: "Grocery",
          price: "1.28",
          imageUrl: "/images/organic-bananas.jpg",
          rating: "4.4",
          reviewCount: 1678,
          sku: "BANANAORGANIC",
          qrCode: "BANANAORGANIC-QR"
        },
        {
          name: "Milk - Whole Vitamin D",
          description: "Fresh whole milk with vitamin D, 1 gallon",
          category: "Grocery",
          price: "3.78",
          imageUrl: "/images/whole-milk-gallon.jpg",
          rating: "4.2",
          reviewCount: 2341,
          sku: "WHOLEMILK1GAL",
          qrCode: "WHOLEMILK1GAL-QR"
        },
        {
          name: "Ground Beef 80/20",
          description: "Fresh ground beef, 80% lean / 20% fat, 1 lb package",
          category: "Grocery",
          price: "5.98",
          imageUrl: "/images/ground-beef-8020.jpg",
          rating: "4.3",
          reviewCount: 1234,
          sku: "GROUNDBEEF8020",
          qrCode: "GROUNDBEEF8020-QR"
        }
      ];

      const insertedProducts = await db.insert(products).values(productsData).returning();
      console.log(`Seeded ${insertedProducts.length} products`);

      // Seed inventory - only add products to appropriate store types
      const inventoryData = [];
      const groceryStoreKeywords = ["walmart", "kroger", "safeway", "whole foods", "publix", "h-e-b", "jewel", "mariano", "qfc", "winn-dixie", "stop & shop", "star market", "key food"];
      const electronicsStoreKeywords = ["best buy", "target", "apple", "micro center", "gamestop"];
      
      for (const store of insertedStores) {
        const storeNameLower = store.name.toLowerCase();
        const isGroceryStore = groceryStoreKeywords.some(keyword => storeNameLower.includes(keyword));
        const isElectronicsStore = electronicsStoreKeywords.some(keyword => storeNameLower.includes(keyword));
        
        for (const product of insertedProducts) {
          // Only add products to compatible store types
          let shouldAddProduct = false;
          if (product.category === "Grocery" && isGroceryStore) {
            shouldAddProduct = true;
          } else if (product.category === "Electronics" && isElectronicsStore) {
            shouldAddProduct = true;
          }
          
          if (shouldAddProduct) {
            inventoryData.push({
              storeId: store.id,
              productId: product.id,
              quantity: Math.floor(Math.random() * 10) + 1,
              status: Math.random() > 0.3 ? "in-stock" : Math.random() > 0.5 ? "low-stock" : "out-of-stock"
            });
          }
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
    let categoryClause;
    if (category && category !== "all") {
      // Convert slug to proper case (e.g. "grocery" -> "Grocery")
      const properCaseCategory = category.charAt(0).toUpperCase() + category.slice(1);
      categoryClause = ilike(products.category, properCaseCategory);
    }

    const whereClause = category && category !== "all"
      ? and(like(products.name, `%${query}%`), categoryClause)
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

  async getProductByQRCode(qrCode: string, latitude: number, longitude: number, radiusKm: number = 50): Promise<ProductWithAvailability | null> {
    // First, find the product by QR code
    const productResult = await db.select().from(products).where(eq(products.qrCode, qrCode));
    
    if (productResult.length === 0) {
      return null;
    }

    const product = productResult[0];

    // Get nearby stores with this product using the existing searchProducts logic
    // Calculate distance and filter stores within radius
    const nearbyStores = await db.select({
      store: stores,
      inventory: storeInventory,
      distance: sql<number>`
        (6371 * acos(cos(radians(${latitude})) * cos(radians(${stores.latitude}::float)) 
        * cos(radians(${stores.longitude}::float) - radians(${longitude})) 
        + sin(radians(${latitude})) * sin(radians(${stores.latitude}::float))))`.as("distance")
    })
    .from(stores)
    .innerJoin(storeInventory, eq(stores.id, storeInventory.storeId))
    .where(
      and(
        eq(storeInventory.productId, product.id),
        sql`(6371 * acos(cos(radians(${latitude})) * cos(radians(${stores.latitude}::float)) 
        * cos(radians(${stores.longitude}::float) - radians(${longitude})) 
        + sin(radians(${latitude})) * sin(radians(${stores.latitude}::float)))) <= ${radiusKm}`
      )
    )
    .orderBy(sql`distance`);

    // Get recent stock reports for this product
    const recentReports = await db.select()
      .from(stockReports)
      .where(eq(stockReports.productId, product.id))
      .orderBy(desc(stockReports.createdAt))
      .limit(5);

    return {
      ...product,
      stores: nearbyStores.map(row => ({
        ...row.store,
        inventory: row.inventory,
        distance: row.distance
      })),
      recentReports
    };
  }
}

export const storage = new DatabaseStorage();