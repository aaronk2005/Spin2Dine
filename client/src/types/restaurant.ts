export interface Restaurant {
  place_id: string;
  name: string;
  rating?: number;
  user_ratings_total?: number;
  price_level?: number;
  vicinity?: string;
  formatted_address?: string;
  formatted_phone_number?: string;
  website?: string;
  url?: string;
  opening_hours?: {
    open_now?: boolean;
    weekday_text?: string[];
  };
  photos?: Array<{
    photo_reference: string;
    height: number;
    width: number;
    html_attributions?: string[];
  }>;
  reviews?: Array<{
    author_name: string;
    rating: number;
    text: string;
    time: number;
  }>;
  types?: string[];
  geometry?: {
    location: {
      lat: number;
      lng: number;
    };
  };
}

export interface UserPreferences {
  location: string;
  coordinates?: {
    lat: number;
    lng: number;
  };
  radius: number;
  cuisines: string[];
  cuisineType?: string;
  priceRanges: number[];
  dietaryRestrictions: string[];
  openNow?: boolean;
}

export interface CuisineOption {
  id: string;
  name: string;
  emoji: string;
  keywords: string[];
}

export interface PriceOption {
  level: number;
  symbol: string;
  label: string;
  range: string;
  description: string;
}

export interface DietaryOption {
  id: string;
  name: string;
  emoji: string;
  description: string;
}

export type AppState = 
  | "hero" 
  | "preferences" 
  | "cuisine-spinning" 
  | "cuisine-selected" 
  | "loading"
  | "restaurant-loading" 
  | "restaurant-spinning" 
  | "results" 
  | "no-matches";
