import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertStockReportSchema, insertStoreInventorySchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Search products
  app.get("/api/products/search", async (req, res) => {
    try {
      const { q, category } = req.query;
      const query = q as string || "";
      const categoryFilter = category as string;
      
      const products = await storage.searchProducts(query, categoryFilter);
      res.json(products);
    } catch (error) {
      res.status(500).json({ message: "Failed to search products" });
    }
  });

  // Get product autocomplete suggestions
  app.get("/api/products/autocomplete", async (req, res) => {
    try {
      const { q } = req.query;
      const query = q as string || "";
      
      if (query.length < 2) {
        return res.json([]);
      }

      const products = await storage.getProducts();
      const suggestions = products
        .filter(product => 
          product.name.toLowerCase().includes(query.toLowerCase())
        )
        .slice(0, 5)
        .map(product => ({
          id: product.id,
          name: product.name,
          category: product.category
        }));

      res.json(suggestions);
    } catch (error) {
      res.status(500).json({ message: "Failed to get autocomplete suggestions" });
    }
  });

  // Get all products
  app.get("/api/products", async (req, res) => {
    try {
      const products = await storage.getProducts();
      res.json(products);
    } catch (error) {
      res.status(500).json({ message: "Failed to get products" });
    }
  });

  // Get product by ID
  app.get("/api/products/:id", async (req, res) => {
    try {
      const product = await storage.getProduct(req.params.id);
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }
      res.json(product);
    } catch (error) {
      res.status(500).json({ message: "Failed to get product" });
    }
  });

  // Search product by QR code
  app.get("/api/products/qr/:qrCode", async (req, res) => {
    try {
      const { qrCode } = req.params;
      const { lat, lng, radius = "50" } = req.query;
      
      // Validate required lat/lng parameters
      if (!lat || !lng) {
        return res.status(400).json({ message: "Missing required parameters: lat and lng" });
      }
      
      const latitude = parseFloat(lat as string);
      const longitude = parseFloat(lng as string);
      const radiusKm = parseFloat(radius as string);
      
      // Validate numeric values
      if (isNaN(latitude) || isNaN(longitude) || latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
        return res.status(400).json({ message: "Invalid coordinates: lat must be between -90 and 90, lng must be between -180 and 180" });
      }
      
      if (isNaN(radiusKm) || radiusKm <= 0) {
        return res.status(400).json({ message: "Invalid radius: must be a positive number" });
      }
      
      const product = await storage.getProductByQRCode(
        qrCode,
        latitude,
        longitude,
        radiusKm
      );
      
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }
      
      res.json(product);
    } catch (error) {
      console.error("QR search error:", error);
      res.status(500).json({ message: "Failed to search product by QR code" });
    }
  });

  // Get nearby stores
  app.get("/api/stores/nearby", async (req, res) => {
    try {
      const { lat, lng, radius } = req.query;
      const latitude = parseFloat(lat as string);
      const longitude = parseFloat(lng as string);
      const radiusKm = radius ? parseFloat(radius as string) : 50;

      if (isNaN(latitude) || isNaN(longitude)) {
        return res.status(400).json({ message: "Invalid coordinates" });
      }

      const stores = await storage.getNearbyStores(latitude, longitude, radiusKm);
      res.json(stores);
    } catch (error) {
      res.status(500).json({ message: "Failed to get nearby stores" });
    }
  });

  // Get all stores
  app.get("/api/stores", async (req, res) => {
    try {
      const stores = await storage.getStores();
      res.json(stores);
    } catch (error) {
      res.status(500).json({ message: "Failed to get stores" });
    }
  });

  // Get store by ID
  app.get("/api/stores/:id", async (req, res) => {
    try {
      const store = await storage.getStore(req.params.id);
      if (!store) {
        return res.status(404).json({ message: "Store not found" });
      }
      res.json(store);
    } catch (error) {
      res.status(500).json({ message: "Failed to get store" });
    }
  });

  // Get recent stock reports
  app.get("/api/reports", async (req, res) => {
    try {
      const { limit } = req.query;
      const limitNum = limit ? parseInt(limit as string) : 10;
      
      const reports = await storage.getRecentReports(limitNum);
      res.json(reports);
    } catch (error) {
      res.status(500).json({ message: "Failed to get stock reports" });
    }
  });

  // Create stock report
  app.post("/api/reports", async (req, res) => {
    try {
      const reportData = insertStockReportSchema.parse(req.body);
      const report = await storage.createStockReport(reportData);
      res.status(201).json(report);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid report data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create stock report" });
    }
  });

  // Upvote stock report
  app.post("/api/reports/:id/upvote", async (req, res) => {
    try {
      await storage.upvoteReport(req.params.id);
      res.json({ message: "Report upvoted successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to upvote report" });
    }
  });

  // Update inventory
  app.post("/api/inventory", async (req, res) => {
    try {
      const inventoryData = insertStoreInventorySchema.parse(req.body);
      const inventory = await storage.updateInventory(inventoryData);
      res.json(inventory);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid inventory data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to update inventory" });
    }
  });

  // Get categories
  app.get("/api/categories", async (req, res) => {
    try {
      const categories = await storage.getCategories();
      res.json(categories);
    } catch (error) {
      res.status(500).json({ message: "Failed to get categories" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
