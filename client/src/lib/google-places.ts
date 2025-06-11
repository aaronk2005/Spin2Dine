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
      const baseRadius = preferences.radius * 1609.34; // Convert miles to meters
      const location = `${lat},${lng}`;

      // Get restaurants from the API
      const response = await fetch('/api/places/search', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          location,
          radius: baseRadius,
          cuisine: preferences.cuisineType,
          priceLevel: preferences.priceRanges && preferences.priceRanges.length > 0 ? preferences.priceRanges[0] : 2
        })
      });

      if (!response.ok) {
        throw new Error(`Search failed: ${response.statusText}`);
      }

      const data = await response.json();
      const restaurants = data.restaurants || [];

      console.log(`Found ${restaurants.length} restaurants from API`);

      // Apply enhanced quality filtering with fallback
      const highQualityRestaurants = restaurants.filter((restaurant: Restaurant) => {
        const rating = restaurant.rating || 0;
        const totalRatings = restaurant.user_ratings_total || 0;
        return rating >= 3.0 && totalRatings >= 10;
      });

      const moderateQualityRestaurants = restaurants.filter((restaurant: Restaurant) => {
        const rating = restaurant.rating || 0;
        const totalRatings = restaurant.user_ratings_total || 0;
        return rating >= 2.5 && totalRatings >= 5;
      });

      console.log(`High quality: ${highQualityRestaurants.length}, Moderate: ${moderateQualityRestaurants.length}, Total: ${restaurants.length}`);

      // Priority system: prefer high quality, fallback to moderate, then all
      let finalRestaurants = highQualityRestaurants.length >= 4 ? 
        highQualityRestaurants : 
        moderateQualityRestaurants.length >= 4 ? 
        moderateQualityRestaurants : 
        restaurants;

      // Ensure minimum variety for spinning wheel
      if (finalRestaurants.length < 4 && restaurants.length >= 4) {
        finalRestaurants = restaurants;
      }

      return finalRestaurants.slice(0, 12); // Limit to 12 for optimal wheel performance
      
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

  calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
    const R = 3959; // Earth's radius in miles
    const dLat = this.toRadians(lat2 - lat1);
    const dLng = this.toRadians(lng2 - lng1);
    
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(this.toRadians(lat1)) * Math.cos(this.toRadians(lat2)) *
              Math.sin(dLng/2) * Math.sin(dLng/2);
    
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  }

  private toRadians(degrees: number): number {
    return degrees * (Math.PI/180);
  }
}

export const googlePlacesService = new GooglePlacesService();