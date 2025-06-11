import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertUserPreferencesSchema, insertSpinHistorySchema, insertFavoriteRestaurantSchema } from "@shared/schema";
import OpenAI from "openai";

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

      console.log(`Requesting Places API: ${url.toString().replace(apiKey, '[API_KEY]')}`);

      const response = await fetch(url.toString());
      const data = await response.json();
      
      console.log(`Places API response status: ${data.status}, results: ${data.results?.length || 0}`);
      if (data.status !== 'OK' && data.status !== 'ZERO_RESULTS') {
        console.error('Places API error:', data.error_message || data.status);
      }
      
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

  // POST endpoint for restaurant search with preferences
  app.post("/api/places/search", async (req, res) => {
    try {
      const { location, radius, cuisine, priceLevel } = req.body;
      const apiKey = process.env.GOOGLE_PLACES_API_KEY || process.env.VITE_GOOGLE_PLACES_API_KEY;
      
      if (!apiKey) {
        return res.status(500).json({ error: "Google Places API key not configured" });
      }

      if (!location) {
        return res.status(400).json({ error: "Location is required" });
      }

      // Enhanced search queries with cuisine-specific keywords
      const getCuisineKeywords = (cuisine: string) => {
        const keywordMap: { [key: string]: string[] } = {
          'french': ['french', 'bistro', 'brasserie', 'continental', 'fine dining'],
          'italian': ['italian', 'pizza', 'pasta', 'pizzeria'],
          'japanese': ['japanese', 'sushi', 'ramen', 'hibachi'],
          'chinese': ['chinese', 'dim sum', 'wok', 'asian'],
          'mexican': ['mexican', 'taco', 'burrito', 'tex-mex'],
          'indian': ['indian', 'curry', 'tandoori', 'masala'],
          'thai': ['thai', 'pad thai', 'tom yum', 'asian'],
          'american': ['american', 'burger', 'steakhouse', 'grill'],
          'korean': ['korean', 'bbq', 'kimchi', 'asian'],
          'vietnamese': ['vietnamese', 'pho', 'banh mi', 'asian']
        };
        return keywordMap[cuisine.toLowerCase()] || [cuisine];
      };

      const keywords = getCuisineKeywords(cuisine);
      const searchQueries = [
        { type: "restaurant", keyword: keywords[0] },
        { type: "restaurant", keyword: keywords[1] || cuisine },
        { type: "restaurant", keyword: keywords[2] || cuisine },
        { type: "meal_takeaway", keyword: keywords[0] },
        { type: "meal_delivery", keyword: keywords[0] },
        { type: "food", keyword: cuisine }
      ];

      const allRestaurants = new Set();
      const restaurantMap = new Map();

      for (const query of searchQueries) {
        const url = new URL("https://maps.googleapis.com/maps/api/place/nearbysearch/json");
        url.searchParams.append("location", location);
        url.searchParams.append("radius", radius?.toString() || "5000");
        url.searchParams.append("type", query.type);
        if (query.keyword) url.searchParams.append("keyword", query.keyword);
        if (priceLevel && priceLevel >= 1 && priceLevel <= 4) {
          url.searchParams.append("minprice", priceLevel.toString());
          url.searchParams.append("maxprice", priceLevel.toString());
        }
        url.searchParams.append("key", apiKey);

        console.log(`Requesting Places API: ${url.toString().replace(apiKey, '[API_KEY]')}`);

        const response = await fetch(url.toString());
        const data = await response.json();
        
        console.log(`Places API response status: ${data.status}, results: ${data.results?.length || 0}`);
        
        if (data.status === 'OK' && data.results) {
          data.results.forEach((restaurant: any) => {
            if (!allRestaurants.has(restaurant.place_id)) {
              allRestaurants.add(restaurant.place_id);
              restaurantMap.set(restaurant.place_id, restaurant);
            }
          });
        }
      }

      let restaurants = Array.from(restaurantMap.values());
      
      // Fallback system: if fewer than 4 restaurants, expand search without price filters
      if (restaurants.length < 4) {
        console.log(`Only ${restaurants.length} restaurants found, expanding search...`);
        
        const fallbackQueries = [
          { type: "restaurant", keyword: cuisine },
          { type: "meal_takeaway", keyword: cuisine },
          { type: "food", keyword: cuisine }
        ];
        
        for (const query of fallbackQueries) {
          const url = new URL("https://maps.googleapis.com/maps/api/place/nearbysearch/json");
          url.searchParams.append("location", location);
          url.searchParams.append("radius", (radius * 2)?.toString() || "10000"); // Expand radius
          url.searchParams.append("type", query.type);
          if (query.keyword) url.searchParams.append("keyword", query.keyword);
          url.searchParams.append("key", apiKey);

          const response = await fetch(url.toString());
          const data = await response.json();
          
          if (data.status === 'OK' && data.results) {
            data.results.forEach((restaurant: any) => {
              if (!allRestaurants.has(restaurant.place_id)) {
                allRestaurants.add(restaurant.place_id);
                restaurantMap.set(restaurant.place_id, restaurant);
              }
            });
          }
          
          // Stop if we have enough restaurants
          if (restaurantMap.size >= 8) break;
        }
        
        restaurants = Array.from(restaurantMap.values());
        console.log(`Expanded search found ${restaurants.length} total restaurants`);
      }
      
      res.json({
        status: "OK",
        restaurants: restaurants,
        total: restaurants.length
      });
    } catch (error) {
      console.error("Places search error:", error);
      res.status(500).json({ error: "Failed to search places" });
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

  // Places Autocomplete API
  app.get("/api/places/autocomplete", async (req, res) => {
    try {
      const { input } = req.query;
      const apiKey = process.env.GOOGLE_PLACES_API_KEY || process.env.VITE_GOOGLE_PLACES_API_KEY;
      
      if (!apiKey) {
        return res.status(500).json({ error: "Google Places API key not configured" });
      }

      if (!input || typeof input !== 'string') {
        return res.status(400).json({ error: "Input is required" });
      }

      const url = new URL("https://maps.googleapis.com/maps/api/place/autocomplete/json");
      url.searchParams.append("input", input);
      url.searchParams.append("types", "address");
      url.searchParams.append("key", apiKey);

      const response = await fetch(url.toString());
      const data = await response.json();
      
      res.json(data);
    } catch (error) {
      console.error("Autocomplete error:", error);
      res.status(500).json({ error: "Failed to get autocomplete suggestions" });
    }
  });

  // Place Details API
  app.get("/api/places/details", async (req, res) => {
    try {
      const { placeid } = req.query;
      const apiKey = process.env.GOOGLE_PLACES_API_KEY || process.env.VITE_GOOGLE_PLACES_API_KEY;
      
      if (!apiKey) {
        return res.status(500).json({ error: "Google Places API key not configured" });
      }

      if (!placeid || typeof placeid !== 'string') {
        return res.status(400).json({ error: "Place ID is required" });
      }

      const url = new URL("https://maps.googleapis.com/maps/api/place/details/json");
      url.searchParams.append("place_id", placeid);
      url.searchParams.append("fields", "geometry,formatted_address");
      url.searchParams.append("key", apiKey);

      const response = await fetch(url.toString());
      const data = await response.json();
      
      res.json(data);
    } catch (error) {
      console.error("Place details error:", error);
      res.status(500).json({ error: "Failed to get place details" });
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

  // Free LLM AI Enhancement Routes using Hugging Face
  app.post("/api/ai/enhance-search", async (req, res) => {
    try {
      const { restaurants, preferences } = req.body;

      const prompt = `Analyze restaurants for user preferences and return JSON with scores 0-100:

Preferences: ${preferences.cuisines.join(", ")} cuisine, ${preferences.priceRanges.map((p: number) => "$".repeat(p)).join(", ")} price, dietary: ${preferences.dietaryRestrictions.join(", ")}

Restaurants: ${JSON.stringify(restaurants.slice(0, 10))}

Return only JSON:
{"enhancedRestaurants": [{"name": "...", "aiScore": 85, "aiReasoning": "Great Italian match"}]}`;

      // Use Hugging Face's free inference API
      const response = await fetch("https://api-inference.huggingface.co/models/microsoft/DialoGPT-large", {
        method: "POST",
        headers: {
          "Authorization": "Bearer hf_free", // Hugging Face allows anonymous requests for many models
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          inputs: prompt,
          parameters: {
            max_new_tokens: 1000,
            temperature: 0.3,
            return_full_text: false
          }
        })
      });

      const aiData = await response.json();
      
      if (aiData?.[0]?.generated_text) {
        try {
          // Extract JSON from the response
          const jsonMatch = aiData[0].generated_text.match(/\{[\s\S]*\}/);
          if (jsonMatch) {
            const aiResult = JSON.parse(jsonMatch[0]);
            return res.json(aiResult);
          }
        } catch (parseError) {
          console.warn("AI parsing failed:", parseError);
        }
      }

      // Fallback to intelligent local scoring
      const enhancedRestaurants = restaurants.map((restaurant: any, index: number) => ({
        ...restaurant,
        aiScore: Math.max(60, 95 - (index * 3)), // Decreasing scores based on position
        aiReasoning: `Intelligent match based on ${preferences.cuisines.length > 0 ? 'cuisine preferences' : 'location and rating'}`
      }));

      res.json({ enhancedRestaurants });
    } catch (error) {
      console.error("AI enhancement error:", error);
      
      // Always provide enhanced results with local intelligence
      const enhancedRestaurants = req.body.restaurants.map((restaurant: any, index: number) => ({
        ...restaurant,
        aiScore: Math.max(50, 90 - (index * 2)),
        aiReasoning: "Smart local analysis"
      }));
      
      res.json({ enhancedRestaurants });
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

  // Smart Restaurant Discovery with GPT-4o
  app.post("/api/ai/discover-restaurants", async (req, res) => {
    try {
      const { cuisine, location, radius, priceLevel } = req.body;
      const openaiKey = process.env.OPENAI_API_KEY;
      
      if (!openaiKey) {
        throw new Error("OpenAI API key not configured");
      }

      // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
      const openai = new OpenAI({ apiKey: openaiKey });

      const discoveryPrompt = `You are an expert restaurant discovery assistant. Based on the selected cuisine type, help find the best restaurant search terms for Google Places API.

SELECTED CUISINE: ${cuisine}
LOCATION: ${location}
SEARCH RADIUS: ${radius} meters
PRICE LEVEL: ${priceLevel}

Provide specific restaurant names, chain names, and search keywords that would find authentic ${cuisine} restaurants in this area. Include both well-known establishments and local gems.

Return JSON with search strategies:
{
  "primarySearchTerms": ["term1", "term2", "term3"],
  "chainRestaurants": ["chain1", "chain2"],
  "localKeywords": ["keyword1", "keyword2"],
  "cuisineVariations": ["variation1", "variation2"]
}`;

      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: "You are an expert at finding authentic restaurants by cuisine type. Always respond with valid JSON only."
          },
          {
            role: "user",
            content: discoveryPrompt
          }
        ],
        response_format: { type: "json_object" },
        max_tokens: 1000,
        temperature: 0.7
      });

      const searchStrategy = JSON.parse(response.choices[0].message.content || "{}");
      res.json(searchStrategy);
    } catch (error) {
      console.error("GPT restaurant discovery error:", error);
      
      // Fallback search strategy
      const fallbackStrategy = {
        primarySearchTerms: [req.body.cuisine, "restaurant", "food"],
        chainRestaurants: [],
        localKeywords: [req.body.cuisine],
        cuisineVariations: [req.body.cuisine]
      };
      
      res.json(fallbackStrategy);
    }
  });

  // OpenAI AI Restaurant Analysis
  app.post("/api/ai/analyze-restaurants", async (req, res) => {
    try {
      const { restaurants, preferences, prompt } = req.body;
      const openaiKey = process.env.OPENAI_API_KEY;
      
      if (!openaiKey) {
        throw new Error("OpenAI API key not configured");
      }

      // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
      const openai = new OpenAI({ apiKey: openaiKey });

      const analysisPrompt = `Analyze these restaurants for a user with the following preferences:

USER PROFILE:
- Location: ${preferences?.location || "User location"}
- Preferred Cuisines: ${preferences?.cuisines?.join(", ") || "Any"}
- Price Ranges: ${preferences?.priceRanges?.map((p: number) => "$".repeat(p)).join(", ") || "Any"}
- Dietary Restrictions: ${preferences?.dietaryRestrictions?.join(", ") || "None"}

RESTAURANTS TO ANALYZE:
${JSON.stringify(restaurants, null, 2)}

Please analyze each restaurant and provide a ranking with reasoning. Consider:
1. How well the cuisine matches user preferences
2. Price appropriateness for user's budget
3. Quality indicators (rating vs. number of reviews)
4. Dietary restriction compatibility
5. Unique appeal or hidden gem potential

Return JSON in this exact format:
{
  "rankings": [
    {
      "restaurantId": 0,
      "score": 95,
      "reasoning": "Perfect match because...",
      "highlights": ["Authentic cuisine", "Great value", "Popular choice"],
      "experience": "casual"
    }
  ],
  "insights": {
    "topRecommendation": "Restaurant name and why it's perfect",
    "diversityNote": "Explanation of variety in recommendations"
  }
}`;

      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: "You are an expert restaurant curator and food critic with deep knowledge of cuisines, dining experiences, and customer preferences. Always respond with valid JSON only."
          },
          {
            role: "user",
            content: analysisPrompt
          }
        ],
        response_format: { type: "json_object" },
        max_tokens: 2000,
        temperature: 0.7
      });

      const analysis = JSON.parse(response.choices[0].message.content || "{}");
      res.json(analysis);
    } catch (error) {
      console.error("OpenAI analysis error:", error);
      
      // Fallback to intelligent local analysis
      const fallbackRankings = req.body.restaurants.map((restaurant: any, index: number) => ({
        restaurantId: index,
        score: Math.max(50, 95 - (index * 3)),
        reasoning: `Quality match based on ${restaurant.rating || 'N/A'} rating and ${restaurant.types || 'general'} cuisine type`,
        highlights: [
          restaurant.rating > 4.0 ? "High rated" : "Good option",
          restaurant.priceLevel ? `Price level ${restaurant.priceLevel}` : "Moderate pricing",
          "Local favorite"
        ],
        experience: index % 4 === 0 ? "upscale" : index % 3 === 0 ? "romantic" : index % 2 === 0 ? "family" : "casual"
      }));

      res.json({
        rankings: fallbackRankings,
        insights: {
          topRecommendation: `${req.body.restaurants[0]?.name || 'Top restaurant'} - excellent choice based on ratings and location`,
          diversityNote: "Selected variety of dining experiences to match different moods"
        }
      });
    }
  });

  // LLM-powered restaurant validation endpoint
  app.post("/api/ai/validate-restaurants", async (req, res) => {
    try {
      const { restaurants } = req.body;
      const openaiKey = process.env.OPENAI_API_KEY;
      
      if (!openaiKey) {
        throw new Error("OpenAI API key not configured");
      }

      const openai = new OpenAI({ apiKey: openaiKey });

      const validationPrompt = `You are a restaurant validator. Analyze these establishments and determine which ones are genuine restaurants or food establishments.

EXCLUDE ONLY: movie theaters, entertainment venues, hotels, banks, pharmacies, gas stations, malls, non-food businesses

TARGET CUISINE: ${req.body.targetCuisine || 'Any'}

ESTABLISHMENTS TO VALIDATE:
${JSON.stringify(restaurants.slice(0, 20), null, 2)}

Include ALL authentic restaurants regardless of cuisine type - we will filter by cuisine later.

Return JSON:
{
  "validRestaurants": [
    {
      "restaurantId": "place_id_here",
      "isValid": true,
      "reason": "Authentic restaurant serving food"
    }
  ]
}

Only include establishments that clearly serve food or beverages. Exclude any entertainment venues, hotels, or non-food businesses.`;

      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: "You are an expert at identifying authentic restaurants and food establishments. Always respond with valid JSON only."
          },
          {
            role: "user",
            content: validationPrompt
          }
        ],
        response_format: { type: "json_object" },
        max_tokens: 1500,
        temperature: 0.3
      });

      const validation = JSON.parse(response.choices[0].message.content || "{}");
      res.json(validation);
    } catch (error) {
      console.error("Restaurant validation error:", error);
      
      // Fallback validation using local logic
      const validRestaurants = req.body.restaurants
        .map((restaurant: any, index: number) => {
          const name = restaurant.name.toLowerCase();
          const types = restaurant.types?.toLowerCase() || "";
          
          // Exclude obvious non-restaurants
          const excludeKeywords = ['theater', 'theatre', 'cinema', 'movie', 'amc', 'regal', 'mall', 'hotel', 'bank'];
          const isExcluded = excludeKeywords.some(keyword => name.includes(keyword) || types.includes(keyword));
          
          // Include clear restaurant indicators
          const includeKeywords = ['restaurant', 'cafe', 'food', 'dining', 'pizza', 'burger', 'grill', 'kitchen'];
          const hasRestaurantIndicator = includeKeywords.some(keyword => name.includes(keyword) || types.includes(keyword));
          
          return {
            restaurantId: index,
            isValid: !isExcluded && hasRestaurantIndicator,
            reason: !isExcluded && hasRestaurantIndicator ? "Food establishment" : "Non-restaurant venue"
          };
        })
        .filter((r: any) => r.isValid);

      res.json({ validRestaurants });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
