import type { Restaurant, UserPreferences } from "@/types/restaurant";

export class GooglePlacesService {
  private baseUrl = "/api";

  async geocodeAddress(address: string): Promise<{ lat: number; lng: number } | null> {
    try {
      const response = await fetch(`${this.baseUrl}/geocode?address=${encodeURIComponent(address)}`);
      const data = await response.json();
      
      if (data.results && data.results.length > 0) {
        const location = data.results[0].geometry.location;
        return { lat: location.lat, lng: location.lng };
      }
      
      return null;
    } catch (error) {
      console.error("Geocoding error:", error);
      return null;
    }
  }

  async searchRestaurants(preferences: UserPreferences): Promise<Restaurant[]> {
    try {
      if (!preferences.coordinates) {
        throw new Error("Location coordinates required");
      }

      const { lat, lng } = preferences.coordinates;
      const location = `${lat},${lng}`;
      const radius = (preferences.radius * 1609.34).toString(); // Convert miles to meters

      // Build search keywords based on cuisines and dietary restrictions
      const keywords = [...preferences.cuisines, ...preferences.dietaryRestrictions]
        .filter(Boolean)
        .join(" ");

      const params = new URLSearchParams({
        location,
        radius,
        type: "restaurant",
      });

      if (keywords) {
        params.append("keyword", keywords);
      }

      const response = await fetch(`${this.baseUrl}/places/search?${params}`);
      const data = await response.json();

      if (data.results) {
        // Advanced restaurant filtering and enhancement
        let restaurants = data.results as Restaurant[];
        
        // Filter by price level if specified
        if (preferences.priceRanges.length > 0) {
          restaurants = restaurants.filter(restaurant => 
            restaurant.price_level !== undefined && 
            preferences.priceRanges.includes(restaurant.price_level)
          );
        }

        // Enhanced filtering and sorting for better variety
        restaurants = restaurants
          .filter(restaurant => {
            // Filter out permanently closed restaurants
            if (restaurant.opening_hours?.open_now === false) return true;
            
            // Prefer restaurants with ratings
            return restaurant.rating !== undefined;
          })
          .sort((a, b) => {
            // Smart sorting: balance rating, popularity, and variety
            const aScore = this.calculateRestaurantScore(a, preferences);
            const bScore = this.calculateRestaurantScore(b, preferences);
            return bScore - aScore;
          });

        // Ensure variety by diversifying cuisine types
        const diversifiedRestaurants = this.diversifyRestaurantSelection(restaurants);
        
        return diversifiedRestaurants;
      }

      return [];
    } catch (error) {
      console.error("Restaurant search error:", error);
      throw error;
    }
  }

  async getRestaurantDetails(placeId: string): Promise<Restaurant | null> {
    try {
      const response = await fetch(`${this.baseUrl}/places/details/${placeId}`);
      const data = await response.json();
      
      if (data.result) {
        return data.result as Restaurant;
      }
      
      return null;
    } catch (error) {
      console.error("Restaurant details error:", error);
      return null;
    }
  }

  getPhotoUrl(photoReference: string, maxWidth = 400): string {
    return `${this.baseUrl}/places/photo?photoReference=${photoReference}&maxWidth=${maxWidth}`;
  }

  formatPriceLevel(priceLevel?: number): string {
    if (priceLevel === undefined) return "Price not available";
    
    const symbols = ["", "$", "$$", "$$$", "$$$$"];
    return symbols[priceLevel] || "Unknown";
  }

  formatRating(rating?: number, totalRatings?: number): string {
    if (!rating) return "No rating";
    
    const stars = "★".repeat(Math.floor(rating)) + "☆".repeat(5 - Math.floor(rating));
    const totalText = totalRatings ? ` (${totalRatings} reviews)` : "";
    
    return `${rating}/5 ${stars}${totalText}`;
  }

  calculateDistance(
    lat1: number,
    lng1: number,
    lat2: number,
    lng2: number
  ): number {
    const R = 3958.8; // Earth's radius in miles
    const dLat = this.toRadians(lat2 - lat1);
    const dLng = this.toRadians(lng2 - lng1);
    
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRadians(lat1)) *
        Math.cos(this.toRadians(lat2)) *
        Math.sin(dLng / 2) *
        Math.sin(dLng / 2);
    
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    
    return R * c;
  }

  private toRadians(degrees: number): number {
    return (degrees * Math.PI) / 180;
  }

  calculateRestaurantScore(restaurant: Restaurant, preferences: UserPreferences): number {
    let score = 0;
    
    // Base score from rating (0-5 scale, weighted heavily)
    if (restaurant.rating) {
      score += restaurant.rating * 20; // Max 100 points
    }
    
    // Popularity score from review count
    if (restaurant.user_ratings_total) {
      const popularityScore = Math.min(restaurant.user_ratings_total / 100, 50); // Max 50 points
      score += popularityScore;
    }
    
    // Price level preference matching
    if (restaurant.price_level && preferences.priceRanges.includes(restaurant.price_level)) {
      score += 30; // Bonus for matching price preference
    }
    
    // Currently open bonus
    if (restaurant.opening_hours?.open_now) {
      score += 20;
    }
    
    // Photo availability bonus (indicates better establishment)
    if (restaurant.photos && restaurant.photos.length > 0) {
      score += 10;
    }
    
    return score;
  }

  diversifyRestaurantSelection(restaurants: Restaurant[]): Restaurant[] {
    if (restaurants.length <= 12) return restaurants;
    
    const diversified: Restaurant[] = [];
    const usedTypes = new Set<string>();
    
    // First pass: select one restaurant from each unique cuisine type
    for (const restaurant of restaurants) {
      if (diversified.length >= 12) break;
      
      const primaryType = restaurant.types?.[0] || 'restaurant';
      if (!usedTypes.has(primaryType)) {
        diversified.push(restaurant);
        usedTypes.add(primaryType);
      }
    }
    
    // Second pass: fill remaining spots with highest-rated restaurants
    for (const restaurant of restaurants) {
      if (diversified.length >= 12) break;
      
      if (!diversified.includes(restaurant)) {
        diversified.push(restaurant);
      }
    }
    
    return diversified.slice(0, 12);
  }
}

export const googlePlacesService = new GooglePlacesService();
