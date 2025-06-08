import type { Restaurant, UserPreferences } from "@/types/restaurant";

export class DeepSeekAI {
  private baseUrl = "/api";

  async enhanceRestaurantSearch(
    restaurants: Restaurant[], 
    preferences: UserPreferences
  ): Promise<Restaurant[]> {
    try {
      const response = await fetch(`${this.baseUrl}/ai/enhance-search`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          restaurants,
          preferences,
        }),
      });

      const data = await response.json();
      return data.enhancedRestaurants || restaurants;
    } catch (error) {
      console.warn("AI enhancement failed, using original results:", error);
      return restaurants;
    }
  }

  async getPersonalizedRecommendations(
    preferences: UserPreferences,
    userHistory: any[] = []
  ): Promise<{
    suggestedCuisines: string[];
    preferenceInsights: string;
    searchKeywords: string[];
  }> {
    try {
      const response = await fetch(`${this.baseUrl}/ai/recommendations`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          preferences,
          userHistory,
        }),
      });

      const data = await response.json();
      return data;
    } catch (error) {
      console.warn("AI recommendations failed:", error);
      return {
        suggestedCuisines: [],
        preferenceInsights: "",
        searchKeywords: [],
      };
    }
  }

  async analyzeRestaurantMatch(
    restaurant: Restaurant,
    preferences: UserPreferences
  ): Promise<{
    matchScore: number;
    reasoning: string;
    highlights: string[];
  }> {
    try {
      const response = await fetch(`${this.baseUrl}/ai/analyze-match`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          restaurant,
          preferences,
        }),
      });

      const data = await response.json();
      return data;
    } catch (error) {
      console.warn("AI analysis failed:", error);
      return {
        matchScore: 0.5,
        reasoning: "Unable to analyze match",
        highlights: [],
      };
    }
  }
}

export const deepSeekAI = new DeepSeekAI();