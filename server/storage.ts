import { users, userPreferences, spinHistory, favoriteRestaurants, type User, type InsertUser, type UserPreferences, type InsertUserPreferences, type SpinHistory, type InsertSpinHistory, type FavoriteRestaurant, type InsertFavoriteRestaurant } from "@shared/schema";

export interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  getUserPreferences(userId: number): Promise<UserPreferences | undefined>;
  saveUserPreferences(preferences: InsertUserPreferences): Promise<UserPreferences>;
  updateUserPreferences(userId: number, preferences: Partial<InsertUserPreferences>): Promise<UserPreferences>;
  
  saveSpinHistory(history: InsertSpinHistory): Promise<SpinHistory>;
  getSpinHistory(userId: number, limit?: number): Promise<SpinHistory[]>;
  
  saveFavoriteRestaurant(favorite: InsertFavoriteRestaurant): Promise<FavoriteRestaurant>;
  getFavoriteRestaurants(userId: number): Promise<FavoriteRestaurant[]>;
  removeFavoriteRestaurant(userId: number, restaurantId: string): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private userPreferences: Map<number, UserPreferences>;
  private spinHistory: Map<number, SpinHistory[]>;
  private favoriteRestaurants: Map<number, FavoriteRestaurant[]>;
  private currentUserId: number;
  private currentPreferencesId: number;
  private currentHistoryId: number;
  private currentFavoriteId: number;

  constructor() {
    this.users = new Map();
    this.userPreferences = new Map();
    this.spinHistory = new Map();
    this.favoriteRestaurants = new Map();
    this.currentUserId = 1;
    this.currentPreferencesId = 1;
    this.currentHistoryId = 1;
    this.currentFavoriteId = 1;
  }

  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.currentUserId++;
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getUserPreferences(userId: number): Promise<UserPreferences | undefined> {
    return Array.from(this.userPreferences.values()).find(
      (prefs) => prefs.userId === userId
    );
  }

  async saveUserPreferences(preferences: InsertUserPreferences): Promise<UserPreferences> {
    const id = this.currentPreferencesId++;
    const userPrefs: UserPreferences = {
      ...preferences,
      id,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.userPreferences.set(id, userPrefs);
    return userPrefs;
  }

  async updateUserPreferences(userId: number, preferences: Partial<InsertUserPreferences>): Promise<UserPreferences> {
    const existing = await this.getUserPreferences(userId);
    if (existing) {
      const updated: UserPreferences = {
        ...existing,
        ...preferences,
        updatedAt: new Date(),
      };
      this.userPreferences.set(existing.id, updated);
      return updated;
    } else {
      return this.saveUserPreferences({ userId, ...preferences } as InsertUserPreferences);
    }
  }

  async saveSpinHistory(history: InsertSpinHistory): Promise<SpinHistory> {
    const id = this.currentHistoryId++;
    const spinRecord: SpinHistory = {
      ...history,
      id,
      timestamp: new Date(),
    };
    
    const userHistory = this.spinHistory.get(history.userId!) || [];
    userHistory.push(spinRecord);
    this.spinHistory.set(history.userId!, userHistory);
    
    return spinRecord;
  }

  async getSpinHistory(userId: number, limit = 10): Promise<SpinHistory[]> {
    const userHistory = this.spinHistory.get(userId) || [];
    return userHistory.slice(-limit).reverse();
  }

  async saveFavoriteRestaurant(favorite: InsertFavoriteRestaurant): Promise<FavoriteRestaurant> {
    const id = this.currentFavoriteId++;
    const favoriteRecord: FavoriteRestaurant = {
      ...favorite,
      id,
      createdAt: new Date(),
    };
    
    const userFavorites = this.favoriteRestaurants.get(favorite.userId!) || [];
    userFavorites.push(favoriteRecord);
    this.favoriteRestaurants.set(favorite.userId!, userFavorites);
    
    return favoriteRecord;
  }

  async getFavoriteRestaurants(userId: number): Promise<FavoriteRestaurant[]> {
    return this.favoriteRestaurants.get(userId) || [];
  }

  async removeFavoriteRestaurant(userId: number, restaurantId: string): Promise<boolean> {
    const userFavorites = this.favoriteRestaurants.get(userId) || [];
    const filtered = userFavorites.filter(
      (fav) => fav.restaurantData?.place_id !== restaurantId
    );
    
    if (filtered.length < userFavorites.length) {
      this.favoriteRestaurants.set(userId, filtered);
      return true;
    }
    
    return false;
  }
}

export const storage = new MemStorage();
