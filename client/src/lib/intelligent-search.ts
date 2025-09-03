import type { Restaurant, UserPreferences } from "@/types/restaurant";

export class IntelligentSearchEngine {
  // Advanced AI-powered restaurant analysis engine
  private advancedCuisineAnalysis = {
    fusion: ['fusion', 'modern', 'contemporary', 'creative', 'innovative'],
    comfort: ['comfort', 'homestyle', 'traditional', 'classic', 'hearty'],
    upscale: ['fine dining', 'upscale', 'elegant', 'sophisticated', 'gourmet'],
    casual: ['casual', 'relaxed', 'laid-back', 'neighborhood', 'local'],
    authentic: ['authentic', 'traditional', 'original', 'genuine', 'heritage'],
    trendy: ['trendy', 'hip', 'modern', 'contemporary', 'popular']
  };

  private moodMapping = {
    adventurous: ['exotic', 'unique', 'experimental', 'fusion', 'international'],
    romantic: ['intimate', 'cozy', 'romantic', 'elegant', 'wine bar'],
    family: ['family-friendly', 'casual', 'spacious', 'kid-friendly', 'welcoming'],
    business: ['upscale', 'quiet', 'professional', 'sophisticated', 'private'],
    celebration: ['festive', 'lively', 'special occasion', 'party', 'energetic'],
    comfort: ['comfort food', 'homestyle', 'warm', 'familiar', 'satisfying']
  };

  private dietaryIntelligence = {
    vegan: {
      mustHave: ['vegan', 'plant-based', 'dairy-free', 'egg-free'],
      avoid: ['meat', 'dairy', 'cheese', 'milk', 'eggs', 'butter', 'cream'],
      cuisines: ['mediterranean', 'indian', 'thai', 'vietnamese', 'middle eastern']
    },
    vegetarian: {
      mustHave: ['vegetarian', 'veggie', 'plant-based'],
      avoid: ['meat', 'beef', 'pork', 'chicken', 'fish', 'seafood'],
      cuisines: ['indian', 'mediterranean', 'italian', 'thai', 'mexican']
    },
    glutenFree: {
      mustHave: ['gluten-free', 'gf', 'celiac-friendly'],
      avoid: ['wheat', 'bread', 'pasta', 'flour', 'gluten'],
      cuisines: ['mexican', 'thai', 'vietnamese', 'indian', 'mediterranean']
    },
    keto: {
      mustHave: ['keto', 'low-carb', 'high-fat', 'protein'],
      avoid: ['bread', 'pasta', 'rice', 'potatoes', 'sugar'],
      cuisines: ['steakhouse', 'mediterranean', 'american', 'seafood']
    }
  };

  private cuisineKeywords = {
    "Italian": ["pizza", "pasta", "italian", "trattoria", "pizzeria", "ristorante"],
    "Mexican": ["mexican", "taco", "burrito", "cantina", "tortilla", "salsa"],
    "Chinese": ["chinese", "dim sum", "noodle", "wok", "szechuan", "cantonese"],
    "Japanese": ["japanese", "sushi", "ramen", "hibachi", "tempura", "sashimi"],
    "Indian": ["indian", "curry", "tandoor", "biryani", "masala", "naan"],
    "Thai": ["thai", "pad", "curry", "tom", "basil", "coconut"],
    "French": ["french", "bistro", "brasserie", "cafe", "croissant", "baguette"],
    "American": ["american", "burger", "bbq", "grill", "steakhouse", "diner"],
    "Mediterranean": ["mediterranean", "greek", "falafel", "hummus", "olive", "pita"],
    "Korean": ["korean", "bbq", "kimchi", "bulgogi", "bibimbap", "korean"],
    "Vietnamese": ["vietnamese", "pho", "banh", "spring roll", "vietnam"],
    "Turkish": ["turkish", "kebab", "doner", "turkish", "mediterranean"],
    "Lebanese": ["lebanese", "shawarma", "tabbouleh", "lebanese", "middle eastern"],
    "Brazilian": ["brazilian", "churrasco", "brazilian", "south american"],
    "Ethiopian": ["ethiopian", "injera", "ethiopian", "african"],
    "Moroccan": ["moroccan", "tagine", "couscous", "moroccan", "north african"]
  };

  private dietaryKeywords = {
    "vegetarian": ["vegetarian", "veggie", "plant", "meat-free"],
    "vegan": ["vegan", "plant-based", "dairy-free", "no animal"],
    "gluten-free": ["gluten-free", "celiac", "wheat-free"],
    "halal": ["halal", "islamic", "muslim"],
    "kosher": ["kosher", "jewish", "rabbi"],
    "keto": ["keto", "low-carb", "ketogenic"],
    "paleo": ["paleo", "primal", "grain-free"],
    "organic": ["organic", "farm-to-table", "sustainable"],
    "dairy-free": ["dairy-free", "lactose-free", "no dairy"],
    "nut-free": ["nut-free", "allergy-friendly", "no nuts"]
  };

  enhanceRestaurantSearch(restaurants: Restaurant[], preferences: UserPreferences): Restaurant[] {
    const enhanced = restaurants.map(restaurant => this.enhanceRestaurant(restaurant, preferences));
    
    // Advanced AI-powered analysis with personality matching
    const aiAnalyzed = enhanced.map(restaurant => ({
      ...restaurant,
      personalityScore: this.calculateAdvancedPersonalityMatch(restaurant, preferences),
      contextualScore: this.calculateContextualRelevance(restaurant, preferences),
      experienceScore: this.predictUserExperience(restaurant, preferences),
      smartScore: this.calculateSmartScore(restaurant, preferences)
    }));
    
    // Comprehensive scoring with multiple AI factors
    const intelligentlyScored = aiAnalyzed.map(restaurant => ({
      ...restaurant,
      finalAIScore: this.combineAllScores(restaurant, preferences)
    }));
    
    // Sort by comprehensive AI score and apply intelligent diversification
    const sorted = intelligentlyScored.sort((a, b) => b.finalAIScore - a.finalAIScore);
    return this.applySmartDiversification(sorted, preferences);
  }

  private enhanceRestaurant(restaurant: Restaurant, preferences: UserPreferences): Restaurant & { intelligenceScore: number; aiReasoning: string } {
    let score = 50; // Base score
    let reasoningParts: string[] = [];

    // Cuisine matching with semantic analysis
    const cuisineScore = this.calculateCuisineMatch(restaurant, preferences);
    score += cuisineScore * 0.3;
    if (cuisineScore > 20) {
      reasoningParts.push(`Strong cuisine match (${cuisineScore}/30)`);
    }

    // Dietary restriction compliance
    const dietaryScore = this.calculateDietaryMatch(restaurant, preferences);
    score += dietaryScore * 0.25;
    if (dietaryScore > 15) {
      reasoningParts.push(`Dietary preferences supported (${dietaryScore}/25)`);
    }

    // Price range alignment
    const priceScore = this.calculatePriceMatch(restaurant, preferences);
    score += priceScore * 0.2;
    if (priceScore > 15) {
      reasoningParts.push(`Price range matches (${priceScore}/20)`);
    }

    // Rating and popularity boost
    const qualityScore = this.calculateQualityScore(restaurant);
    score += qualityScore * 0.15;
    if (qualityScore > 10) {
      reasoningParts.push(`High quality rating (${qualityScore}/15)`);
    }

    // Hidden gem detection
    const hiddenGemScore = this.detectHiddenGem(restaurant);
    score += hiddenGemScore * 0.1;
    if (hiddenGemScore > 5) {
      reasoningParts.push(`Hidden gem potential (${hiddenGemScore}/10)`);
    }

    const reasoning = reasoningParts.length > 0 
      ? reasoningParts.join(", ") 
      : "Standard restaurant match";

    return {
      ...restaurant,
      intelligenceScore: Math.min(100, Math.max(0, score)),
      aiReasoning: reasoning
    };
  }

  private calculateCuisineMatch(restaurant: Restaurant, preferences: UserPreferences): number {
    if (preferences.cuisines.length === 0) return 20;

    const restaurantText = `${restaurant.name} ${restaurant.types?.join(" ") || ""}`.toLowerCase();
    let maxScore = 0;

    for (const preferredCuisine of preferences.cuisines) {
      const keywords = this.cuisineKeywords[preferredCuisine as keyof typeof this.cuisineKeywords] || [];
      let cuisineScore = 0;

      // Direct name matching
      if (restaurantText.includes(preferredCuisine.toLowerCase())) {
        cuisineScore += 25;
      }

      // Keyword matching
      for (const keyword of keywords) {
        if (restaurantText.includes(keyword)) {
          cuisineScore += 15;
        }
      }

      // Type matching
      if (restaurant.types?.some(type => type.toLowerCase().includes(preferredCuisine.toLowerCase()))) {
        cuisineScore += 20;
      }

      maxScore = Math.max(maxScore, cuisineScore);
    }

    return Math.min(30, maxScore);
  }

  private calculateDietaryMatch(restaurant: Restaurant, preferences: UserPreferences): number {
    if (preferences.dietaryRestrictions.length === 0) return 20;

    const restaurantText = `${restaurant.name} ${restaurant.types?.join(" ") || ""}`.toLowerCase();
    let totalScore = 0;

    for (const dietary of preferences.dietaryRestrictions) {
      const keywords = this.dietaryKeywords[dietary as keyof typeof this.dietaryKeywords] || [];
      
      for (const keyword of keywords) {
        if (restaurantText.includes(keyword)) {
          totalScore += 15;
        }
      }

      // Check if restaurant type suggests dietary compliance
      if (restaurant.types?.some(type => {
        const typeText = type.toLowerCase();
        return keywords.some(keyword => typeText.includes(keyword));
      })) {
        totalScore += 10;
      }
    }

    return Math.min(25, totalScore);
  }

  private calculatePriceMatch(restaurant: Restaurant, preferences: UserPreferences): number {
    if (preferences.priceRanges.length === 0 || !restaurant.price_level) return 15;

    if (preferences.priceRanges.includes(restaurant.price_level)) {
      return 20;
    }

    // Partial credit for nearby price ranges
    const closest = preferences.priceRanges.reduce((prev, curr) => 
      Math.abs(curr - restaurant.price_level!) < Math.abs(prev - restaurant.price_level!) ? curr : prev
    );

    const difference = Math.abs(closest - restaurant.price_level);
    return Math.max(0, 20 - (difference * 5));
  }

  private calculateQualityScore(restaurant: Restaurant): number {
    let score = 0;

    if (restaurant.rating) {
      // Rating score (0-10 points)
      score += (restaurant.rating - 3) * 2.5; // 4.0 rating = 2.5 points, 5.0 = 5 points
    }

    if (restaurant.user_ratings_total) {
      // Popularity score (0-5 points)
      const reviewCount = restaurant.user_ratings_total;
      if (reviewCount > 100) score += 5;
      else if (reviewCount > 50) score += 3;
      else if (reviewCount > 20) score += 2;
      else if (reviewCount > 10) score += 1;
    }

    return Math.min(15, Math.max(0, score));
  }

  private detectHiddenGem(restaurant: Restaurant): number {
    let score = 0;

    // High rating with moderate review count suggests hidden gem
    if (restaurant.rating && restaurant.user_ratings_total) {
      if (restaurant.rating >= 4.3 && restaurant.user_ratings_total < 100 && restaurant.user_ratings_total > 20) {
        score += 8;
      }
    }

    // Unique or interesting name patterns
    const name = restaurant.name.toLowerCase();
    const uniquePatterns = ["family", "mom", "authentic", "traditional", "homemade", "artisan", "craft"];
    if (uniquePatterns.some(pattern => name.includes(pattern))) {
      score += 3;
    }

    return Math.min(10, score);
  }

  generateSmartSearchKeywords(preferences: UserPreferences): string[] {
    const keywords: string[] = [];

    // Add cuisine-specific keywords
    preferences.cuisines.forEach(cuisine => {
      const cuisineKeys = this.cuisineKeywords[cuisine as keyof typeof this.cuisineKeywords] || [];
      keywords.push(...cuisineKeys.slice(0, 2)); // Top 2 keywords per cuisine
    });

    // Add dietary keywords
    preferences.dietaryRestrictions.forEach((dietary: string) => {
      const dietaryKeys = this.dietaryKeywords[dietary as keyof typeof this.dietaryKeywords] || [];
      keywords.push(...dietaryKeys.slice(0, 2));
    });

    // Add contextual keywords based on preferences
    if (preferences.priceRanges.includes(1)) {
      keywords.push("casual", "affordable", "quick");
    }
    if (preferences.priceRanges.includes(4)) {
      keywords.push("fine dining", "upscale", "gourmet");
    }

    return Array.from(new Set(keywords)); // Remove duplicates
  }

  suggestComplementaryCuisines(currentCuisines: string[]): string[] {
    const complementaryMap: Record<string, string[]> = {
      "Italian": ["Mediterranean", "French", "American"],
      "Mexican": ["Spanish", "Latin American", "Southwestern"],
      "Chinese": ["Japanese", "Thai", "Vietnamese"],
      "Japanese": ["Korean", "Chinese", "Thai"],
      "Indian": ["Thai", "Nepalese", "Pakistani"],
      "Thai": ["Vietnamese", "Chinese", "Indian"],
      "French": ["Italian", "Mediterranean", "European"],
      "American": ["Mexican", "Italian", "Mediterranean"],
      "Mediterranean": ["Greek", "Turkish", "Lebanese"],
      "Korean": ["Japanese", "Chinese", "Vietnamese"]
    };

    const suggestions = new Set<string>();
    
    currentCuisines.forEach(cuisine => {
      const complementary = complementaryMap[cuisine] || [];
      complementary.forEach(comp => {
        if (!currentCuisines.includes(comp)) {
          suggestions.add(comp);
        }
      });
    });

    return Array.from(suggestions).slice(0, 3);
  }

  private calculateAdvancedPersonalityMatch(restaurant: Restaurant, preferences: UserPreferences): number {
    let score = 0;
    const text = `${restaurant.name} ${restaurant.types?.join(' ') || ''}`.toLowerCase();
    
    const isAdventurous = preferences.cuisines.length > 3;
    const seeksPremium = preferences.priceRanges.includes(4);
    const prefersCasual = preferences.priceRanges.includes(1) || preferences.priceRanges.includes(2);
    
    if (isAdventurous && text.includes('fusion')) score += 0.3;
    if (seeksPremium && text.includes('fine')) score += 0.25;
    if (prefersCasual && text.includes('casual')) score += 0.2;
    
    return score;
  }

  private calculateContextualRelevance(restaurant: Restaurant, preferences: UserPreferences): number {
    let score = 0;
    const hour = new Date().getHours();
    
    if (hour >= 17 && restaurant.types?.includes('restaurant')) score += 0.15;
    if (hour >= 11 && hour <= 14 && restaurant.types?.includes('cafe')) score += 0.15;
    
    return score;
  }

  private predictUserExperience(restaurant: Restaurant, preferences: UserPreferences): number {
    let score = 0;
    
    if (restaurant.rating && restaurant.user_ratings_total) {
      const confidence = Math.min(restaurant.user_ratings_total / 100, 1);
      score += (restaurant.rating / 5) * confidence * 0.3;
    }
    
    if (restaurant.price_level && preferences.priceRanges.includes(restaurant.price_level)) {
      score += 0.25;
    }
    
    return score;
  }

  private calculateSmartScore(restaurant: Restaurant, preferences: UserPreferences): number {
    let score = 0;
    const text = `${restaurant.name} ${restaurant.vicinity || ''}`.toLowerCase();
    
    for (const cuisine of preferences.cuisines) {
      if (text.includes(cuisine.toLowerCase())) {
        score += 0.2;
        break;
      }
    }
    
    return score;
  }

  private combineAllScores(restaurant: any, preferences: UserPreferences): number {
    const base = restaurant.intelligenceScore || 0;
    const personality = restaurant.personalityScore || 0;
    const contextual = restaurant.contextualScore || 0;
    const experience = restaurant.experienceScore || 0;
    const smart = restaurant.smartScore || 0;
    
    return base * 0.3 + personality * 0.25 + contextual * 0.2 + experience * 0.15 + smart * 0.1;
  }

  private applySmartDiversification(restaurants: any[], preferences: UserPreferences): Restaurant[] {
    const result: Restaurant[] = [];
    const usedTypes = new Set<string>();
    
    for (const restaurant of restaurants) {
      if (result.length >= 12) break;
      
      const type = restaurant.types?.[0] || 'restaurant';
      if (result.length < 8 || !usedTypes.has(type)) {
        result.push(restaurant);
        usedTypes.add(type);
      }
    }
    
    return result;
  }

  private calculatePersonalityMatch(restaurant: Restaurant, preferences: UserPreferences): number {
    let personalityScore = 0;
    const restaurantText = `${restaurant.name} ${restaurant.types?.join(' ') || ''} ${restaurant.vicinity || ''}`.toLowerCase();
    
    const isAdventurous = preferences.cuisines.length > 3 || preferences.cuisines.some(c => 
      ['thai', 'indian', 'japanese', 'ethiopian', 'moroccan'].includes(c.toLowerCase())
    );
    
    const isPriceConscious = preferences.priceRanges.includes(1) || preferences.priceRanges.includes(2);
    const seeksFineExperience = preferences.priceRanges.includes(4);
    
    if (isAdventurous && this.matchesPattern(restaurantText, this.moodMapping.adventurous)) {
      personalityScore += 0.3;
    }
    
    if (seeksFineExperience && this.matchesPattern(restaurantText, this.advancedCuisineAnalysis.upscale)) {
      personalityScore += 0.25;
    }
    
    if (isPriceConscious && this.matchesPattern(restaurantText, this.advancedCuisineAnalysis.casual)) {
      personalityScore += 0.2;
    }
    
    return personalityScore;
  }

  private analyzeContextualRelevance(restaurant: Restaurant, preferences: UserPreferences): number {
    let contextScore = 0;
    const now = new Date();
    const hour = now.getHours();
    const isWeekend = now.getDay() === 0 || now.getDay() === 6;
    
    if (hour >= 11 && hour <= 14) {
      if (restaurant.types?.some(type => ['cafe', 'light_meal'].includes(type))) {
        contextScore += 0.15;
      }
    } else if (hour >= 17) {
      if (restaurant.types?.some(type => ['restaurant', 'bar'].includes(type))) {
        contextScore += 0.15;
      }
    }
    
    if (isWeekend && restaurant.types?.some(type => ['bar', 'night_club'].includes(type))) {
      contextScore += 0.1;
    }
    
    for (const dietary of preferences.dietaryRestrictions) {
      const dietaryLower = dietary.toLowerCase();
      if (this.dietaryIntelligence[dietaryLower as keyof typeof this.dietaryIntelligence]) {
        const dietInfo = this.dietaryIntelligence[dietaryLower as keyof typeof this.dietaryIntelligence];
        if (dietInfo.cuisines.some(cuisine => 
          preferences.cuisines.some(prefCuisine => 
            prefCuisine.toLowerCase().includes(cuisine)
          )
        )) {
          contextScore += 0.2;
        }
      }
    }
    
    return contextScore;
  }

  private predictExperienceScore(restaurant: Restaurant, preferences: UserPreferences): number {
    let experienceScore = 0;
    
    if (restaurant.rating && restaurant.user_ratings_total) {
      const ratingWeight = Math.min(restaurant.user_ratings_total / 100, 1);
      const adjustedRating = restaurant.rating * ratingWeight;
      experienceScore += adjustedRating / 5 * 0.3;
    }
    
    if (restaurant.price_level && preferences.priceRanges.includes(restaurant.price_level)) {
      experienceScore += 0.25;
    }
    
    if (restaurant.user_ratings_total && restaurant.rating) {
      if (restaurant.user_ratings_total < 100 && restaurant.rating >= 4.3) {
        experienceScore += 0.2;
      }
    }
    
    const restaurantText = `${restaurant.name} ${restaurant.vicinity || ''}`.toLowerCase();
    if (this.matchesPattern(restaurantText, this.advancedCuisineAnalysis.authentic)) {
      experienceScore += 0.15;
    }
    
    return experienceScore;
  }

  private calculateAdvancedScore(restaurant: any, preferences: UserPreferences): number {
    const baseScore = restaurant.intelligenceScore || 0;
    const personalityMatch = restaurant.aiPersonalityMatch || 0;
    const contextualRelevance = restaurant.contextualRelevance || 0;
    const experienceScore = restaurant.experienceScore || 0;
    
    return (
      baseScore * 0.4 +
      personalityMatch * 0.25 +
      contextualRelevance * 0.2 +
      experienceScore * 0.15
    );
  }

  private intelligentDiversification(restaurants: any[], preferences: UserPreferences): Restaurant[] {
    const diversified: Restaurant[] = [];
    const usedCuisines = new Set<string>();
    const usedPriceRanges = new Set<number>();
    
    for (const restaurant of restaurants) {
      if (diversified.length >= 12) break;
      
      const cuisineType = restaurant.types?.[0] || 'restaurant';
      const priceRange = restaurant.price_level || 2;
      
      const shouldInclude = 
        diversified.length < 8 ||
        !usedCuisines.has(cuisineType) ||
        !usedPriceRanges.has(priceRange) ||
        restaurant.finalIntelligenceScore > 0.7;
      
      if (shouldInclude) {
        diversified.push(restaurant);
        usedCuisines.add(cuisineType);
        usedPriceRanges.add(priceRange);
      }
    }
    
    for (const restaurant of restaurants) {
      if (diversified.length >= 12) break;
      if (!diversified.includes(restaurant)) {
        diversified.push(restaurant);
      }
    }
    
    return diversified;
  }

  private matchesPattern(text: string, patterns: string[]): boolean {
    return patterns.some(pattern => text.includes(pattern.toLowerCase()));
  }
}

export const intelligentSearch = new IntelligentSearchEngine();