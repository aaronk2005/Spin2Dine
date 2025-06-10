import type { Restaurant, UserPreferences } from "@/types/restaurant";
import { intelligentSearch } from "./intelligent-search";
import { aiRestaurantAnalyzer } from "./ai-restaurant-analyzer";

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
      
      // Perform multiple search strategies to get more results
      const allResults: Restaurant[] = [];
      const baseRadius = preferences.radius * 1609.34; // Convert miles to meters
      const location = `${lat},${lng}`;

      // Strategy 1: Cuisine-specific search with multiple keywords
      if (preferences.cuisines.length > 0 && preferences.cuisineType) {
        const primaryCuisine = preferences.cuisineType.toLowerCase();
        
        const cuisineKeywords = {
          'italian': ['italian', 'pizza', 'pasta'],
          'chinese': ['chinese', 'dim sum', 'wok'],
          'mexican': ['mexican', 'taco', 'burrito'],
          'japanese': ['japanese', 'sushi', 'ramen'],
          'indian': ['indian', 'curry', 'tandoori'],
          'thai': ['thai', 'pad thai'],
          'french': ['french', 'bistro'],
          'american': ['american', 'burger', 'steakhouse'],
          'korean': ['korean', 'bbq'],
          'vietnamese': ['vietnamese', 'pho'],
          'greek': ['greek', 'gyro', 'mediterranean'],
          'spanish': ['spanish', 'tapas'],
          'lebanese': ['lebanese', 'shawarma'],
          'turkish': ['turkish', 'kebab']
        };
        
        const keywords = cuisineKeywords[primaryCuisine as keyof typeof cuisineKeywords] || [primaryCuisine];
        
        for (const keyword of keywords.slice(0, 2)) {
          try {
            const cuisineParams = new URLSearchParams({
              location,
              radius: baseRadius.toString(),
              type: "restaurant",
              keyword: keyword
            });
            
            const cuisineResponse = await fetch(`${this.baseUrl}/places/search?${cuisineParams}`);
            const cuisineData = await cuisineResponse.json();
            if (cuisineData.results) {
              allResults.push(...cuisineData.results);
            }
          } catch (error) {
            console.warn(`Search for ${keyword} failed:`, error);
          }
        }
      }

      // Strategy 2: General restaurant search with expanded radius (only if no cuisine-specific results)
      if (allResults.length < 5) {
        try {
          const generalParams = new URLSearchParams({
            location,
            radius: Math.min(baseRadius * 1.5, 50000).toString(),
            type: "restaurant",
          });
          
          const generalResponse = await fetch(`${this.baseUrl}/places/search?${generalParams}`);
          const generalData = await generalResponse.json();
          if (generalData.results) {
            allResults.push(...generalData.results);
          }
        } catch (error) {
          console.warn("General search failed:", error);
        }
      }

      // Strategy 2: Enhanced cuisine-specific searches
      if (preferences.cuisines.length > 0) {
        const cuisineKeywords = {
          "Italian": ["italian restaurant", "pizza", "pasta", "trattoria", "pizzeria"],
          "Chinese": ["chinese restaurant", "chinese food", "dim sum", "noodles"],
          "Mexican": ["mexican restaurant", "taco", "burrito", "mexican food"],
          "Japanese": ["japanese restaurant", "sushi", "ramen", "japanese food"],
          "Indian": ["indian restaurant", "curry", "indian food", "tandoori"],
          "Thai": ["thai restaurant", "thai food", "pad thai"],
          "French": ["french restaurant", "bistro", "french cuisine"],
          "American": ["american restaurant", "burger", "steakhouse", "diner"],
          "Mediterranean": ["mediterranean restaurant", "greek food", "mediterranean"],
          "Korean": ["korean restaurant", "korean bbq", "korean food"],
          "Vietnamese": ["vietnamese restaurant", "pho", "vietnamese food"],
          "Spanish": ["spanish restaurant", "tapas", "spanish food"],
          "Greek": ["greek restaurant", "greek food", "gyro"],
          "Lebanese": ["lebanese restaurant", "middle eastern", "lebanese food"],
          "Turkish": ["turkish restaurant", "kebab", "turkish food"]
        };

        for (const cuisine of preferences.cuisines.slice(0, 3)) {
          const keywords = cuisineKeywords[cuisine as keyof typeof cuisineKeywords] || [cuisine.toLowerCase()];
          
          for (const keyword of keywords.slice(0, 2)) {
            try {
              const cuisineParams = new URLSearchParams({
                location,
                radius: baseRadius.toString(),
                type: "restaurant",
                keyword: keyword,
              });
              
              const cuisineResponse = await fetch(`${this.baseUrl}/places/search?${cuisineParams}`);
              const cuisineData = await cuisineResponse.json();
              if (cuisineData.results) {
                allResults.push(...cuisineData.results);
              }
            } catch (error) {
              console.warn(`Cuisine search for ${keyword} failed:`, error);
            }
          }
        }
      }

      // Strategy 3: Search different food establishment types
      const establishments = ["meal_takeaway", "meal_delivery", "food"];
      for (const establishment of establishments) {
        try {
          const establishmentParams = new URLSearchParams({
            location,
            radius: baseRadius.toString(),
            type: establishment,
          });
          
          const establishmentResponse = await fetch(`${this.baseUrl}/places/search?${establishmentParams}`);
          const establishmentData = await establishmentResponse.json();
          if (establishmentData.results) {
            allResults.push(...establishmentData.results);
          }
        } catch (error) {
          console.warn(`Establishment search for ${establishment} failed:`, error);
        }
      }

      if (allResults.length > 0) {
        // Remove duplicates based on place_id
        const uniqueRestaurants = this.removeDuplicateRestaurants(allResults);
        
        // Apply intelligent restaurant filtering to exclude non-food venues
        let restaurants = this.intelligentRestaurantFilter(uniqueRestaurants);
        
        // Filter by price level if specified
        if (preferences.priceRanges.length > 0) {
          restaurants = restaurants.filter((restaurant: Restaurant) => 
            restaurant.price_level === undefined || 
            preferences.priceRanges.includes(restaurant.price_level)
          );
        }

        // Enhanced filtering and sorting for authentic restaurants only
        restaurants = restaurants
          .filter((restaurant: Restaurant) => {
            // Strict restaurant filtering for authenticity
            const validTypes = ['restaurant', 'food', 'meal_takeaway', 'meal_delivery', 'cafe', 'bakery'];
            const invalidTypes = ['movie_theater', 'amusement_park', 'tourist_attraction', 'night_club', 'casino', 'shopping_mall', 'gas_station', 'convenience_store', 'grocery_or_supermarket', 'jewelry_store', 'real_estate_agency', 'hospital', 'doctor', 'dentist', 'pharmacy', 'bank', 'atm', 'insurance_agency', 'lawyer', 'accounting'];
            
            // Must be a legitimate restaurant
            const hasValidType = restaurant.types?.some(type => validTypes.includes(type));
            const hasInvalidType = restaurant.types?.some(type => invalidTypes.includes(type));
            const hasRestaurantName = /restaurant|cafe|bistro|grill|kitchen|eatery|diner|pizzeria|steakhouse|tavern|sushi|ramen|curry|taco|burger|pizza|noodle|bbq|bar|pub|lounge/i.test(restaurant.name);
            
            // Exclude obviously non-food businesses
            const isNonFoodBusiness = /jewel|medical|lab|clinic|doctor|dentist|pharmacy|bank|insurance|lawyer|real estate|optical|wedding|fireplace/i.test(restaurant.name);
            
            // Must have minimum rating and be operational
            const hasGoodRating = restaurant.rating && restaurant.rating >= 3.0;
            const isOperational = !(restaurant as any).business_status || (restaurant as any).business_status === 'OPERATIONAL';
            
            // Enhanced cuisine matching if specified
            let matchesCuisine = true;
            if (preferences.cuisineType || (preferences.cuisines && preferences.cuisines.length > 0)) {
              const targetCuisine = preferences.cuisineType?.toLowerCase() || preferences.cuisines[0].toLowerCase();
              const restaurantText = (restaurant.name + ' ' + (restaurant.types?.join(' ') || '')).toLowerCase();
              
              matchesCuisine = this.checkCuisineKeywords(restaurantText, targetCuisine);
            }
            
            return (hasValidType || hasRestaurantName) && !hasInvalidType && !isNonFoodBusiness && hasGoodRating && isOperational && matchesCuisine;
          })
          .sort((a: Restaurant, b: Restaurant) => {
            const aScore = this.calculateRestaurantScore(a, preferences);
            const bScore = this.calculateRestaurantScore(b, preferences);
            return bScore - aScore;
          });

        // Ensure variety by diversifying cuisine types
        const diversifiedRestaurants = this.diversifyRestaurantSelection(restaurants);
        
        // Apply LLM-powered restaurant validation first
        let validatedRestaurants = diversifiedRestaurants;
        try {
          console.log(`Validating ${diversifiedRestaurants.length} establishments with AI...`);
          validatedRestaurants = await aiRestaurantAnalyzer.validateRestaurants(diversifiedRestaurants);
          console.log(`AI validation complete: ${validatedRestaurants.length} authentic restaurants found`);
        } catch (error) {
          console.warn("AI validation failed, using local filtering:", error);
        }

        // Apply AI-powered restaurant analysis with GPT-4
        try {
          console.log(`Analyzing ${validatedRestaurants.length} validated restaurants with AI...`);
          const aiAnalyzedRestaurants = await aiRestaurantAnalyzer.analyzeRestaurants(validatedRestaurants, preferences);
          console.log(`AI analysis complete:`, aiAnalyzedRestaurants.length, aiAnalyzedRestaurants);
          return aiAnalyzedRestaurants;
        } catch (error) {
          console.warn("AI analysis failed, using fallback:", error);
          // Fallback to local intelligence if AI fails
          const intelligentlyEnhanced = intelligentSearch.enhanceRestaurantSearch(
            validatedRestaurants, 
            preferences
          );
          return intelligentlyEnhanced;
        }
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

  removeDuplicateRestaurants(restaurants: Restaurant[]): Restaurant[] {
    const seen = new Set<string>();
    return restaurants.filter(restaurant => {
      if (seen.has(restaurant.place_id)) {
        return false;
      }
      seen.add(restaurant.place_id);
      return true;
    });
  }

  checkCuisineKeywords(restaurantText: string, cuisine: string): boolean {
    const text = restaurantText.toLowerCase();
    
    const cuisineKeywords = {
      'italian': ['pizza', 'pasta', 'trattoria', 'pizzeria', 'italian', 'ristorante', 'osteria', 'capocaccia', 'mercatto', 'diplomatico', 'paisano', 'scaddabush', 'fusaro'],
      'chinese': ['chinese', 'dim sum', 'noodles', 'wonton', 'congee', 'wok', 'szechuan', 'cantonese', 'mandarin', 'dragon', 'pearl'],
      'mexican': ['taco', 'burrito', 'mexican', 'quesadilla', 'nachos', 'salsa', 'cantina', 'casa', 'el', 'la'],
      'japanese': ['sushi', 'ramen', 'japanese', 'tempura', 'yakitori', 'teriyaki', 'bento', 'miso', 'katsu'],
      'indian': ['curry', 'indian', 'tandoori', 'biryani', 'naan', 'masala', 'tikka', 'samosa', 'dal'],
      'thai': ['thai', 'pad thai', 'curry', 'tom yum', 'basil', 'lemongrass', 'coconut'],
      'french': ['bistro', 'french', 'croissant', 'baguette', 'cafe', 'brasserie', 'chez'],
      'american': ['burger', 'steakhouse', 'diner', 'bbq', 'grill', 'wings', 'fries'],
      'korean': ['korean', 'bbq', 'kimchi', 'bulgogi', 'seoul', 'gangnam'],
      'vietnamese': ['pho', 'vietnamese', 'banh mi', 'spring roll', 'saigon'],
      'greek': ['greek', 'gyro', 'souvlaki', 'mediterranean', 'zeus', 'apollo'],
      'spanish': ['tapas', 'paella', 'spanish', 'flamenco', 'sangria'],
      'lebanese': ['lebanese', 'shawarma', 'hummus', 'falafel', 'cedar', 'olive'],
      'turkish': ['turkish', 'kebab', 'doner', 'istanbul', 'anatolia']
    };

    const keywords = cuisineKeywords[cuisine as keyof typeof cuisineKeywords] || [cuisine];
    
    // Check if any keyword matches
    const hasKeyword = keywords.some(keyword => text.includes(keyword));
    
    // Also check restaurant types for cuisine indicators
    const restaurantTypes = text.split(' ').join('').toLowerCase();
    const typeMatch = keywords.some(keyword => restaurantTypes.includes(keyword.replace(/\s/g, '')));
    
    return hasKeyword || typeMatch;
  }

  intelligentRestaurantFilter(restaurants: Restaurant[]): Restaurant[] {
    return restaurants.filter(restaurant => {
      // Exclude entertainment venues that are not restaurants
      const entertainmentTypes = [
        'movie_theater', 'movie_theatre', 'cinema', 'theater', 'theatre',
        'amusement_park', 'casino', 'night_club', 'spa', 'gym', 'bank',
        'gas_station', 'hospital', 'pharmacy', 'school', 'university',
        'shopping_mall', 'department_store', 'clothing_store', 'electronics_store'
      ];
      
      // Restaurant-specific indicators
      const restaurantTypes = [
        'restaurant', 'food', 'meal_takeaway', 'meal_delivery', 'establishment',
        'cafe', 'bakery', 'bar', 'meal_preparation', 'store'
      ];
      
      // Check if it's an entertainment venue
      const isEntertainment = restaurant.types?.some(type => 
        entertainmentTypes.includes(type.toLowerCase())
      );
      
      // Check if it has restaurant indicators
      const hasRestaurantType = restaurant.types?.some(type => 
        restaurantTypes.includes(type.toLowerCase())
      );
      
      // Check name for restaurant keywords
      const restaurantKeywords = [
        'restaurant', 'cafe', 'bistro', 'grill', 'kitchen', 'eatery', 'diner',
        'pizzeria', 'steakhouse', 'tavern', 'bar', 'food', 'dining', 'pizza',
        'burger', 'taco', 'sushi', 'noodle', 'thai', 'chinese', 'italian',
        'mexican', 'indian', 'japanese', 'american', 'mediterranean'
      ];
      
      const hasRestaurantName = restaurantKeywords.some(keyword => 
        restaurant.name.toLowerCase().includes(keyword)
      );
      
      // Exclude obvious non-restaurants
      const nonRestaurantKeywords = [
        'theater', 'theatre', 'cinema', 'movie', 'amc', 'regal', 'cineplex',
        'mall', 'hospital', 'bank', 'pharmacy', 'gas', 'hotel', 'motel'
      ];
      
      const isNonRestaurant = nonRestaurantKeywords.some(keyword => 
        restaurant.name.toLowerCase().includes(keyword)
      );
      
      // Return true only if it's clearly a food establishment
      return !isEntertainment && !isNonRestaurant && (hasRestaurantType || hasRestaurantName);
    });
  }
}

export const googlePlacesService = new GooglePlacesService();
