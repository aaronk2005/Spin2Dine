import { pgTable, text, serial, integer, boolean, json, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const userPreferences = pgTable("user_preferences", {
  id: serial("id").primaryKey(),
  userId: integer("user_id"),
  location: text("location"),
  radius: integer("radius").default(5),
  cuisines: json("cuisines").$type<string[]>().default([]),
  priceRanges: json("price_ranges").$type<number[]>().default([]),
  dietaryRestrictions: json("dietary_restrictions").$type<string[]>().default([]),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const spinHistory = pgTable("spin_history", {
  id: serial("id").primaryKey(),
  userId: integer("user_id"),
  selectedRestaurant: json("selected_restaurant").$type<any>(),
  preferences: json("preferences").$type<any>(),
  timestamp: timestamp("timestamp").defaultNow(),
});

export const favoriteRestaurants = pgTable("favorite_restaurants", {
  id: serial("id").primaryKey(),
  userId: integer("user_id"),
  restaurantData: json("restaurant_data").$type<any>(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertUserPreferencesSchema = createInsertSchema(userPreferences).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertSpinHistorySchema = createInsertSchema(spinHistory).omit({
  id: true,
  timestamp: true,
});

export const insertFavoriteRestaurantSchema = createInsertSchema(favoriteRestaurants).omit({
  id: true,
  createdAt: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type UserPreferences = typeof userPreferences.$inferSelect;
export type SpinHistory = typeof spinHistory.$inferSelect;
export type FavoriteRestaurant = typeof favoriteRestaurants.$inferSelect;
export type InsertUserPreferences = z.infer<typeof insertUserPreferencesSchema>;
export type InsertSpinHistory = z.infer<typeof insertSpinHistorySchema>;
export type InsertFavoriteRestaurant = z.infer<typeof insertFavoriteRestaurantSchema>;
