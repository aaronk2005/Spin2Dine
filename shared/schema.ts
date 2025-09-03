import { z } from "zod";

export interface User {
  id: number;
  username: string;
  password: string;
}

export interface UserPreferences {
  id: number;
  userId: number;
  location?: string;
  radius: number;
  cuisines: string[];
  priceRanges: number[];
  dietaryRestrictions: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface SpinHistory {
  id: number;
  userId?: number;
  selectedRestaurant?: any;
  preferences?: any;
  timestamp: Date;
}

export interface FavoriteRestaurant {
  id: number;
  userId?: number;
  restaurantData?: any;
  createdAt: Date;
}

export const insertUserSchema = z.object({
  username: z.string(),
  password: z.string(),
});

export const insertUserPreferencesSchema = z.object({
  userId: z.number(),
  location: z.string().optional(),
  radius: z.number().default(5),
  cuisines: z.array(z.string()).default([]),
  priceRanges: z.array(z.number()).default([]),
  dietaryRestrictions: z.array(z.string()).default([]),
});

export const insertSpinHistorySchema = z.object({
  userId: z.number().optional(),
  selectedRestaurant: z.any().optional(),
  preferences: z.any().optional(),
});

export const insertFavoriteRestaurantSchema = z.object({
  userId: z.number().optional(),
  restaurantData: z.any().optional(),
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type InsertUserPreferences = z.infer<typeof insertUserPreferencesSchema>;
export type InsertSpinHistory = z.infer<typeof insertSpinHistorySchema>;
export type InsertFavoriteRestaurant = z.infer<typeof insertFavoriteRestaurantSchema>;