import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertUserPreferencesSchema, insertSpinHistorySchema, insertFavoriteRestaurantSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Google Places API proxy routes
  app.get("/api/places/search", async (req, res) => {
    try {
      const { location, radius, type, keyword } = req.query;
      const apiKey = process.env.GOOGLE_PLACES_API_KEY || process.env.VITE_GOOGLE_PLACES_API_KEY;
      
      if (!apiKey) {
        return res.status(500).json({ error: "Google Places API key not configured" });
      }

      const url = new URL("https://maps.googleapis.com/maps/api/place/nearbysearch/json");
      url.searchParams.append("location", location as string);
      url.searchParams.append("radius", radius as string);
      url.searchParams.append("type", type as string || "restaurant");
      if (keyword) url.searchParams.append("keyword", keyword as string);
      url.searchParams.append("key", apiKey);

      const response = await fetch(url.toString());
      const data = await response.json();
      
      res.json(data);
    } catch (error) {
      console.error("Places search error:", error);
      res.status(500).json({ error: "Failed to search places" });
    }
  });

  app.get("/api/places/details/:placeId", async (req, res) => {
    try {
      const { placeId } = req.params;
      const apiKey = process.env.GOOGLE_PLACES_API_KEY || process.env.VITE_GOOGLE_PLACES_API_KEY;
      
      if (!apiKey) {
        return res.status(500).json({ error: "Google Places API key not configured" });
      }

      const url = new URL("https://maps.googleapis.com/maps/api/place/details/json");
      url.searchParams.append("place_id", placeId);
      url.searchParams.append("fields", "name,rating,formatted_phone_number,formatted_address,opening_hours,price_level,photos,reviews,website,types");
      url.searchParams.append("key", apiKey);

      const response = await fetch(url.toString());
      const data = await response.json();
      
      res.json(data);
    } catch (error) {
      console.error("Place details error:", error);
      res.status(500).json({ error: "Failed to get place details" });
    }
  });

  app.get("/api/places/photo", async (req, res) => {
    try {
      const { photoReference, maxWidth } = req.query;
      const apiKey = process.env.GOOGLE_PLACES_API_KEY || process.env.VITE_GOOGLE_PLACES_API_KEY;
      
      if (!apiKey) {
        return res.status(500).json({ error: "Google Places API key not configured" });
      }

      const url = new URL("https://maps.googleapis.com/maps/api/place/photo");
      url.searchParams.append("photo_reference", photoReference as string);
      url.searchParams.append("maxwidth", maxWidth as string || "400");
      url.searchParams.append("key", apiKey);

      res.redirect(url.toString());
    } catch (error) {
      console.error("Photo fetch error:", error);
      res.status(500).json({ error: "Failed to fetch photo" });
    }
  });

  // Geocoding API for address to coordinates
  app.get("/api/geocode", async (req, res) => {
    try {
      const { address } = req.query;
      const apiKey = process.env.GOOGLE_PLACES_API_KEY || process.env.VITE_GOOGLE_PLACES_API_KEY;
      
      if (!apiKey) {
        return res.status(500).json({ error: "Google Places API key not configured" });
      }

      const url = new URL("https://maps.googleapis.com/maps/api/geocode/json");
      url.searchParams.append("address", address as string);
      url.searchParams.append("key", apiKey);

      const response = await fetch(url.toString());
      const data = await response.json();
      
      res.json(data);
    } catch (error) {
      console.error("Geocoding error:", error);
      res.status(500).json({ error: "Failed to geocode address" });
    }
  });

  // User preferences endpoints
  app.get("/api/preferences/:userId", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const preferences = await storage.getUserPreferences(userId);
      res.json(preferences);
    } catch (error) {
      console.error("Get preferences error:", error);
      res.status(500).json({ error: "Failed to get preferences" });
    }
  });

  app.post("/api/preferences", async (req, res) => {
    try {
      const validatedData = insertUserPreferencesSchema.parse(req.body);
      const preferences = await storage.saveUserPreferences(validatedData);
      res.json(preferences);
    } catch (error) {
      console.error("Save preferences error:", error);
      res.status(400).json({ error: "Invalid preferences data" });
    }
  });

  app.put("/api/preferences/:userId", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const preferences = await storage.updateUserPreferences(userId, req.body);
      res.json(preferences);
    } catch (error) {
      console.error("Update preferences error:", error);
      res.status(500).json({ error: "Failed to update preferences" });
    }
  });

  // Spin history endpoints
  app.post("/api/spin-history", async (req, res) => {
    try {
      const validatedData = insertSpinHistorySchema.parse(req.body);
      const history = await storage.saveSpinHistory(validatedData);
      res.json(history);
    } catch (error) {
      console.error("Save spin history error:", error);
      res.status(400).json({ error: "Invalid spin history data" });
    }
  });

  app.get("/api/spin-history/:userId", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 10;
      const history = await storage.getSpinHistory(userId, limit);
      res.json(history);
    } catch (error) {
      console.error("Get spin history error:", error);
      res.status(500).json({ error: "Failed to get spin history" });
    }
  });

  // Favorites endpoints
  app.post("/api/favorites", async (req, res) => {
    try {
      const validatedData = insertFavoriteRestaurantSchema.parse(req.body);
      const favorite = await storage.saveFavoriteRestaurant(validatedData);
      res.json(favorite);
    } catch (error) {
      console.error("Save favorite error:", error);
      res.status(400).json({ error: "Invalid favorite data" });
    }
  });

  app.get("/api/favorites/:userId", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const favorites = await storage.getFavoriteRestaurants(userId);
      res.json(favorites);
    } catch (error) {
      console.error("Get favorites error:", error);
      res.status(500).json({ error: "Failed to get favorites" });
    }
  });

  app.delete("/api/favorites/:userId/:restaurantId", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const { restaurantId } = req.params;
      const success = await storage.removeFavoriteRestaurant(userId, restaurantId);
      res.json({ success });
    } catch (error) {
      console.error("Remove favorite error:", error);
      res.status(500).json({ error: "Failed to remove favorite" });
    }
  });

  // DeepSeek AI Enhancement Routes
  app.post("/api/ai/enhance-search", async (req, res) => {
    try {
      const { restaurants, preferences } = req.body;
      const deepseekKey = process.env.DEEPSEEK_API_KEY;
      
      if (!deepseekKey) {
        return res.json({ enhancedRestaurants: restaurants });
      }

      const prompt = `Analyze these restaurants and user preferences to provide enhanced search results.

User Preferences:
- Location: ${preferences.location}
- Cuisines: ${preferences.cuisines.join(", ")}
- Price Ranges: ${preferences.priceRanges.map((p: number) => "$".repeat(p)).join(", ")}
- Dietary Restrictions: ${preferences.dietaryRestrictions.join(", ")}

Restaurants: ${JSON.stringify(restaurants.slice(0, 15))}

Score each restaurant (0-100) based on preference matching and return ONLY valid JSON:
{
  "enhancedRestaurants": [
    {
      ...restaurant_data,
      "aiScore": number,
      "aiReasoning": "brief explanation"
    }
  ]
}`;

      const response = await fetch("https://api.deepseek.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${deepseekKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "deepseek-chat",
          messages: [{ role: "user", content: prompt }],
          temperature: 0.3,
          max_tokens: 2000
        })
      });

      const aiData = await response.json();
      
      if (aiData.choices?.[0]) {
        try {
          const aiResult = JSON.parse(aiData.choices[0].message.content);
          res.json(aiResult);
        } catch (parseError) {
          res.json({ enhancedRestaurants: restaurants });
        }
      } else {
        res.json({ enhancedRestaurants: restaurants });
      }
    } catch (error) {
      console.error("AI enhancement error:", error);
      res.json({ enhancedRestaurants: req.body.restaurants });
    }
  });

  app.post("/api/ai/recommendations", async (req, res) => {
    try {
      const { preferences, userHistory } = req.body;
      const deepseekKey = process.env.DEEPSEEK_API_KEY;
      
      if (!deepseekKey) {
        return res.json({
          suggestedCuisines: [],
          preferenceInsights: "",
          searchKeywords: []
        });
      }

      const prompt = `Based on user preferences, provide personalized restaurant recommendations.

Current Preferences:
- Cuisines: ${preferences.cuisines.join(", ")}
- Price: ${preferences.priceRanges.map((p: number) => "$".repeat(p)).join(", ")}
- Dietary: ${preferences.dietaryRestrictions.join(", ")}

Suggest new cuisines to try and search keywords. Return ONLY valid JSON:
{
  "suggestedCuisines": ["cuisine1", "cuisine2"],
  "preferenceInsights": "brief insight",
  "searchKeywords": ["keyword1", "keyword2"]
}`;

      const response = await fetch("https://api.deepseek.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${deepseekKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "deepseek-chat",
          messages: [{ role: "user", content: prompt }],
          temperature: 0.7,
          max_tokens: 500
        })
      });

      const aiData = await response.json();
      
      if (aiData.choices?.[0]) {
        try {
          const aiResult = JSON.parse(aiData.choices[0].message.content);
          res.json(aiResult);
        } catch (parseError) {
          res.json({
            suggestedCuisines: [],
            preferenceInsights: "",
            searchKeywords: []
          });
        }
      } else {
        res.json({
          suggestedCuisines: [],
          preferenceInsights: "",
          searchKeywords: []
        });
      }
    } catch (error) {
      console.error("AI recommendations error:", error);
      res.json({
        suggestedCuisines: [],
        preferenceInsights: "",
        searchKeywords: []
      });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
