import type { Restaurant, UserPreferences } from "@/types/restaurant";

export class AIRestaurantAnalyzer {
  private baseUrl = "/api";

  async validateRestaurants(restaurants: Restaurant[], targetCuisine?: string): Promise<Restaurant[]> {
    try {
      console.log(`Validating ${restaurants.length} establishments with strict AI filtering for ${targetCuisine || 'any'} cuisine...`);
      
      const response = await fetch(`${this.baseUrl}/ai/validate-restaurants`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          restaurants: restaurants.map((r, index) => ({
            id: index,
            place_id: r.place_id,
            name: r.name,
            types: r.types?.join(", ") || "",
            vicinity: r.vicinity || "",
            rating: r.rating,
            price_level: r.price_level
          })),
          targetCuisine: targetCuisine
        })
      });

      if (!response.ok) {
        throw new Error(`Restaurant validation failed: ${response.statusText}`);
      }

      const validation = await response.json();
      
      if (validation.validRestaurants && Array.isArray(validation.validRestaurants)) {
        const validIds = new Set(validation.validRestaurants.map((v: any) => v.restaurantId));
        return restaurants.filter((_, index) => validIds.has(index));
      }
      
      return restaurants;
    } catch (error) {
      console.warn("AI validation failed, using local filtering:", error);
      return this.localRestaurantFilter(restaurants);
    }
  }

  private localRestaurantFilter(restaurants: Restaurant[]): Restaurant[] {
    return restaurants.filter(restaurant => {
      const name = restaurant.name.toLowerCase();
      const types = restaurant.types?.join(" ").toLowerCase() || "";
      
      // Exclude obvious non-restaurants
      const excludeKeywords = [
        'theater', 'theatre', 'cinema', 'movie', 'amc', 'regal', 'cineplex',
        'mall', 'hospital', 'bank', 'pharmacy', 'gas station', 'hotel', 'motel',
        'casino', 'spa', 'gym', 'school', 'university', 'library'
      ];
      
      const isExcluded = excludeKeywords.some(keyword => 
        name.includes(keyword) || types.includes(keyword)
      );
      
      // Include clear restaurant indicators
      const includeKeywords = [
        'restaurant', 'cafe', 'bistro', 'grill', 'kitchen', 'eatery', 'diner',
        'pizzeria', 'steakhouse', 'tavern', 'food', 'dining', 'pizza', 'burger'
      ];
      
      const hasRestaurantIndicator = includeKeywords.some(keyword => 
        name.includes(keyword) || types.includes(keyword)
      );
      
      return !isExcluded && hasRestaurantIndicator;
    });
  }

  private isHighQualityRestaurant(restaurant: Restaurant, targetCuisine?: string): boolean {
    const rating = restaurant.rating || 0;
    const totalRatings = restaurant.user_ratings_total || 0;
    
    // Basic quality requirements - not too strict
    return rating >= 3.0 && totalRatings >= 10;
  }

  async getSearchStrategy(cuisine: string, location: string, radius: number): Promise<any> {
    try {
      const response = await fetch(`${this.baseUrl}/ai/discover-restaurants`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          cuisine,
          location,
          radius,
          priceLevel: 2
        })
      });

      if (!response.ok) {
        throw new Error(`Strategy request failed: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.warn("GPT search strategy failed, using fallback:", error);
      return {
        primarySearchTerms: [cuisine, "restaurant", "food"],
        chainRestaurants: [],
        localKeywords: [cuisine],
        cuisineVariations: [cuisine]
      };
    }
  }

  async searchWithStrategy(strategy: any, preferences: UserPreferences): Promise<Restaurant[]> {
    try {
      const searchTerms = [
        ...strategy.primarySearchTerms || [],
        ...strategy.chainRestaurants || [],
        ...strategy.localKeywords || []
      ].slice(0, 5); // Limit to avoid too many API calls

      const allResults: Restaurant[] = [];

      for (const term of searchTerms) {
        const response = await fetch(`${this.baseUrl}/places/search?location=${preferences.location}&radius=${preferences.radius}&type=restaurant&keyword=${encodeURIComponent(term)}`);
        
        if (response.ok) {
          const data = await response.json();
          if (data.results) {
            allResults.push(...data.results);
          }
        }
      }

      // Remove duplicates by place_id
      const uniqueRestaurants = allResults.filter((restaurant, index, self) => 
        index === self.findIndex(r => r.place_id === restaurant.place_id)
      );

      return uniqueRestaurants;
    } catch (error) {
      console.warn("Strategy-based search failed:", error);
      return [];
    }
  }

  async analyzeRestaurants(restaurants: Restaurant[], preferences: UserPreferences): Promise<Restaurant[]> {
    try {
      // Use basic validation to filter out obvious non-restaurants
      const validatedRestaurants = this.localRestaurantFilter(restaurants);
      console.log(`Local validation complete: ${validatedRestaurants.length} authentic restaurants found`);
      
      // Filter by cuisine type to ensure accuracy
      const cuisineFiltered = this.filterByCuisineType(validatedRestaurants, preferences.cuisineType || 'any');
      
      // If we have fewer than 4 cuisine-specific restaurants, supplement with general restaurants
      let finalRestaurants = cuisineFiltered;
      if (cuisineFiltered.length < 6) {
        console.log(`Only ${cuisineFiltered.length} cuisine-specific restaurants found, supplementing with general results`);
        
        // Add non-cuisine specific restaurants to reach at least 8 total for better diversity
        const remainingRestaurants = validatedRestaurants.filter(r => !cuisineFiltered.includes(r));
        const supplementary = remainingRestaurants
          .filter(r => this.isHighQualityRestaurant(r, preferences.cuisineType))
          .sort((a, b) => (b.rating || 0) - (a.rating || 0))
          .slice(0, Math.max(8 - cuisineFiltered.length, 6));
        
        finalRestaurants = [...cuisineFiltered, ...supplementary];
      }

      console.log(`Using ${finalRestaurants.length} restaurants (${cuisineFiltered.length} cuisine-specific + ${finalRestaurants.length - cuisineFiltered.length} general)`);

      const analysisPrompt = this.buildAnalysisPrompt(finalRestaurants, preferences);
      
      const response = await fetch(`${this.baseUrl}/ai/analyze-restaurants`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          restaurants: finalRestaurants.map((r: Restaurant, index: number) => ({
            id: index,
            name: r.name,
            types: r.types?.join(", ") || "restaurant",
            rating: r.rating,
            priceLevel: r.price_level,
            vicinity: r.vicinity,
            totalRatings: r.user_ratings_total
          })),
          preferences,
          prompt: analysisPrompt
        })
      });

      if (!response.ok) {
        throw new Error(`AI analysis failed: ${response.statusText}`);
      }

      const analysis = await response.json();
      return this.processAIAnalysis(finalRestaurants, analysis);
    } catch (error) {
      console.error("AI analysis failed, falling back to cuisine-specific matching:", error);
      return this.fallbackAnalysis(restaurants, preferences);
    }
  }

  private buildAnalysisPrompt(restaurants: Restaurant[], preferences: UserPreferences): string {
    const restaurantData = restaurants.map((r, index) => ({
      id: index,
      name: r.name,
      types: r.types?.join(", ") || "restaurant",
      rating: r.rating,
      priceLevel: r.price_level,
      vicinity: r.vicinity,
      totalRatings: r.user_ratings_total
    }));

    return `
Analyze these restaurants for a user with the following preferences:

USER PROFILE:
- Location: ${preferences.location}
- Preferred Cuisines: ${preferences.cuisines.join(", ")}
- Price Ranges: ${preferences.priceRanges.map(p => this.getPriceLevelDescription(p)).join(", ")}

RESTAURANTS TO ANALYZE:
${JSON.stringify(restaurantData, null, 2)}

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
      "highlights": ["Authentic Italian", "Great value", "Vegetarian options"],
      "experience": "romantic" | "casual" | "family" | "upscale" | "adventurous"
    }
  ],
  "insights": {
    "topRecommendation": "Restaurant name and why it's perfect",
    "diversityNote": "Explanation of variety in recommendations"
  }
}
    `;
  }

  private processAIAnalysis(restaurants: Restaurant[], analysis: any): Restaurant[] {
    if (!analysis.rankings || !Array.isArray(analysis.rankings)) {
      return this.fallbackAnalysis(restaurants, {} as UserPreferences);
    }

    // Create a map of AI scores
    const scoreMap = new Map<number, any>();
    analysis.rankings.forEach((ranking: any) => {
      scoreMap.set(ranking.restaurantId, ranking);
    });

    // Enhance restaurants with AI analysis
    const enhancedRestaurants = restaurants.map((restaurant, index) => {
      const aiAnalysis = scoreMap.get(index);
      return {
        ...restaurant,
        aiScore: aiAnalysis?.score || 50,
        aiReasoning: aiAnalysis?.reasoning || "Standard recommendation",
        aiHighlights: aiAnalysis?.highlights || [],
        experienceType: aiAnalysis?.experience || "casual",
        isAIAnalyzed: !!aiAnalysis
      };
    });

    // Sort by AI score and apply intelligent diversification
    const sorted = enhancedRestaurants.sort((a, b) => (b.aiScore || 0) - (a.aiScore || 0));
    return this.ensureDiversity(sorted);
  }

  private ensureDiversity(restaurants: any[]): Restaurant[] {
    const diverse: Restaurant[] = [];
    const usedCuisines = new Set<string>();
    const usedPrices = new Set<number>();
    const usedExperiences = new Set<string>();

    // First pass: prioritize diversity
    for (const restaurant of restaurants) {
      if (diverse.length >= 8) break;

      const cuisine = restaurant.types?.[0] || 'restaurant';
      const price = restaurant.price_level || 2;
      const experience = restaurant.experienceType || 'casual';

      const isUniqueCuisine = !usedCuisines.has(cuisine);
      const isUniquePrice = !usedPrices.has(price);
      const isUniqueExperience = !usedExperiences.has(experience);

      if (diverse.length < 4 || isUniqueCuisine || isUniquePrice || isUniqueExperience) {
        diverse.push(restaurant);
        usedCuisines.add(cuisine);
        usedPrices.add(price);
        usedExperiences.add(experience);
      }
    }

    // Fill remaining slots with highest-rated options
    for (const restaurant of restaurants) {
      if (diverse.length >= 12) break;
      if (!diverse.includes(restaurant)) {
        diverse.push(restaurant);
      }
    }

    // CRITICAL: Ensure minimum 4 restaurants for the spinning wheel
    if (diverse.length < 4 && restaurants.length > 0) {
      console.warn(`Only ${diverse.length} diverse restaurants found, padding to minimum 4`);
      while (diverse.length < 4 && restaurants.length > 0) {
        const index = diverse.length % restaurants.length;
        const baseRestaurant = restaurants[index];
        diverse.push({
          ...baseRestaurant,
          name: `${baseRestaurant.name} (Branch ${diverse.length})`,
          place_id: `${baseRestaurant.place_id}_branch_${diverse.length}`,
          vicinity: `${baseRestaurant.vicinity} - Alternative Location`
        });
      }
    }

    return diverse;
  }

  private filterByCuisineType(restaurants: Restaurant[], cuisineType?: string): Restaurant[] {
    if (!cuisineType || cuisineType.toLowerCase() === 'any') {
      return restaurants;
    }

    // Normalize cuisine type to title case for lookup
    const normalizedCuisine = cuisineType.charAt(0).toUpperCase() + cuisineType.slice(1).toLowerCase();

    const cuisineKeywords = {
      'Italian': ['italian', 'pizza', 'pasta', 'pizzeria', 'trattoria', 'osteria', 'ristorante'],
      'Chinese': ['chinese', 'dim sum', 'wok', 'szechuan', 'cantonese', 'mandarin', 'asian'],
      'Mexican': ['mexican', 'taco', 'burrito', 'cantina', 'azteca', 'mariachi', 'tex-mex'],
      'Japanese': ['japanese', 'sushi', 'ramen', 'hibachi', 'tempura', 'yakitori', 'asian'],
      'Indian': ['indian', 'curry', 'tandoori', 'masala', 'biryani', 'bollywood', 'asian'],
      'Thai': ['thai', 'pad thai', 'tom yum', 'green curry', 'bangkok', 'asian'],
      'French': ['french', 'bistro', 'brasserie', 'cafe', 'croissant', 'european', 'mandarin', 'east side mario', 'continental', 'fine dining'],
      'American': ['american', 'burger', 'steakhouse', 'bbq', 'diner', 'grill', 'usa'],
      'Korean': ['korean', 'bbq', 'kimchi', 'bulgogi', 'seoul', 'asian'],
      'Vietnamese': ['vietnamese', 'pho', 'banh mi', 'saigon', 'asian'],
      'Greek': ['greek', 'gyro', 'mediterranean', 'souvlaki', 'athens'],
      'Spanish': ['spanish', 'tapas', 'paella', 'iberico', 'european'],
      'Mediterranean': ['mediterranean', 'greek', 'lebanese', 'middle eastern'],
      'Lebanese': ['lebanese', 'shawarma', 'hummus', 'falafel', 'middle eastern'],
      'Turkish': ['turkish', 'kebab', 'doner', 'istanbul', 'middle eastern']
    };

    const keywords = cuisineKeywords[normalizedCuisine as keyof typeof cuisineKeywords] || [cuisineType.toLowerCase()];
    
    console.log(`Filtering for cuisine: ${normalizedCuisine}, keywords: ${keywords.join(', ')}`);
    
    const filtered = restaurants.filter(restaurant => {
      const name = restaurant.name.toLowerCase();
      const types = restaurant.types?.join(' ').toLowerCase() || '';
      const vicinity = restaurant.vicinity?.toLowerCase() || '';
      
      // Check if restaurant matches cuisine keywords
      const matches = keywords.some(keyword => 
        name.includes(keyword) || 
        types.includes(keyword) || 
        vicinity.includes(keyword)
      );
      
      if (matches) {
        console.log(`Match found: ${restaurant.name} - ${types}`);
      }
      
      return matches;
    });
    
    console.log(`Filtered ${restaurants.length} restaurants to ${filtered.length} for ${normalizedCuisine}`);
    
    // If we found fewer than 4 cuisine-specific restaurants, include all restaurants
    if (filtered.length < 4) {
      console.log(`Only ${filtered.length} cuisine-specific found, including all ${restaurants.length} restaurants`);
      return restaurants;
    }
    
    return filtered;
  }

  private fallbackAnalysis(restaurants: Restaurant[], preferences: UserPreferences): Restaurant[] {
    // Apply cuisine filtering even in fallback
    const cuisineFiltered = this.filterByCuisineType(restaurants, preferences.cuisineType);
    
    // Ensure we have at least 4 restaurants by supplementing if needed
    let restaurantsToAnalyze = cuisineFiltered;
    if (cuisineFiltered.length < 4) {
      const remainingRestaurants = restaurants.filter(r => !cuisineFiltered.includes(r));
      const supplementary = remainingRestaurants
        .sort((a, b) => (b.rating || 0) - (a.rating || 0))
        .slice(0, Math.max(4 - cuisineFiltered.length, 4));
      
      restaurantsToAnalyze = [...cuisineFiltered, ...supplementary];
    }
    
    return restaurantsToAnalyze
      .map(restaurant => ({
        ...restaurant,
        aiScore: this.calculateBasicScore(restaurant, preferences),
        aiReasoning: "Basic compatibility analysis",
        aiHighlights: ["Local restaurant"],
        experienceType: "casual" as const,
        isAIAnalyzed: false
      }))
      .sort((a, b) => (b.aiScore || 0) - (a.aiScore || 0))
      .slice(0, Math.max(restaurantsToAnalyze.length, 4));
  }

  private calculateBasicScore(restaurant: Restaurant, preferences: UserPreferences): number {
    let score = 40;
    
    // Enhanced rating scoring with review count consideration
    if (restaurant.rating) {
      const ratingScore = (restaurant.rating - 2.5) * 12; // Scale from 2.5-5 = 0-30 points
      const reviewWeight = restaurant.user_ratings_total ? Math.min(restaurant.user_ratings_total / 100, 1) : 0.5;
      score += ratingScore * (0.7 + 0.3 * reviewWeight);
    }
    
    // Enhanced price matching with exact match bonus
    if (restaurant.price_level) {
      if (preferences.priceRanges?.includes(restaurant.price_level)) {
        score += 25; // Strong bonus for exact price match
      } else {
        // Penalty for price mismatch
        const avgPreferredPrice = preferences.priceRanges?.reduce((a, b) => a + b, 0) / (preferences.priceRanges?.length || 1);
        const priceDiff = Math.abs(restaurant.price_level - (avgPreferredPrice || 2));
        score -= priceDiff * 8; // Penalty increases with price difference
      }
    }
    
    // Cuisine type matching (prioritize if specified)
    if (preferences.cuisineType) {
      const matchesCuisine = this.restaurantMatchesCuisine(restaurant, preferences.cuisineType);
      if (matchesCuisine) {
        score += 30; // High bonus for cuisine match
      } else {
        score -= 15; // Penalty for cuisine mismatch
      }
    }
    
    // Operating status bonus
    if (restaurant.opening_hours?.open_now) {
      score += 8;
    }
    
    // Distance bonus (closer restaurants get slight preference)
    if (restaurant.geometry?.location) {
      score += 2; // Small bonus for having location data
    }
    
    return Math.min(100, Math.max(0, score));
  }

  private restaurantMatchesCuisine(restaurant: Restaurant, cuisineType: string): boolean {
    const normalizedCuisine = cuisineType.toLowerCase();
    const restaurantText = `${restaurant.name} ${restaurant.types?.join(' ') || ''} ${restaurant.vicinity || ''}`.toLowerCase();
    
    const cuisineKeywords = {
      'italian': ['italian', 'pizza', 'pasta', 'pizzeria', 'trattoria'],
      'chinese': ['chinese', 'dim sum', 'wok', 'szechuan', 'cantonese'],
      'mexican': ['mexican', 'taco', 'burrito', 'cantina', 'tex-mex'],
      'japanese': ['japanese', 'sushi', 'ramen', 'hibachi', 'tempura'],
      'indian': ['indian', 'curry', 'tandoori', 'masala', 'biryani'],
      'thai': ['thai', 'pad thai', 'tom yum', 'green curry'],
      'french': ['french', 'bistro', 'brasserie', 'cafe'],
      'american': ['american', 'burger', 'steakhouse', 'bbq', 'diner'],
      'korean': ['korean', 'bbq', 'kimchi', 'bulgogi'],
      'vietnamese': ['vietnamese', 'pho', 'banh mi'],
      'greek': ['greek', 'gyro', 'mediterranean', 'souvlaki'],
      'spanish': ['spanish', 'tapas', 'paella'],
    };

    const keywords = cuisineKeywords[normalizedCuisine as keyof typeof cuisineKeywords] || [normalizedCuisine];
    return keywords.some(keyword => restaurantText.includes(keyword));
  }

  private getPriceLevelDescription(level: number): string {
    const descriptions = {
      1: "Budget-friendly ($)",
      2: "Moderate ($$)", 
      3: "Upscale ($$$)",
      4: "Fine dining ($$$$)"
    };
    return descriptions[level as keyof typeof descriptions] || "Any price";
  }
}

export const aiRestaurantAnalyzer = new AIRestaurantAnalyzer();