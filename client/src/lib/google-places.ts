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
        // Filter by price level if specified
        let restaurants = data.results as Restaurant[];
        
        if (preferences.priceRanges.length > 0) {
          restaurants = restaurants.filter(restaurant => 
            restaurant.price_level !== undefined && 
            preferences.priceRanges.includes(restaurant.price_level)
          );
        }

        return restaurants;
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
}

export const googlePlacesService = new GooglePlacesService();
