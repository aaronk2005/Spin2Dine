import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { googlePlacesService } from "@/lib/google-places";
import type { Restaurant, UserPreferences } from "@/types/restaurant";
import { apiRequest } from "@/lib/queryClient";

export function useGooglePlaces() {
  const queryClient = useQueryClient();

  const searchRestaurants = useMutation({
    mutationFn: async (preferences: UserPreferences) => {
      return googlePlacesService.searchRestaurants(preferences);
    },
    onSuccess: (data) => {
      // Cache the results
      queryClient.setQueryData(['restaurants'], data);
    },
  });

  const getRestaurantDetails = useQuery({
    queryKey: ['restaurant-details'],
    queryFn: () => null,
    enabled: false,
  });

  const geocodeAddress = useMutation({
    mutationFn: async (address: string) => {
      return googlePlacesService.geocodeAddress(address);
    },
  });

  const saveSpinHistory = useMutation({
    mutationFn: async (data: { userId: number; selectedRestaurant: Restaurant; preferences: UserPreferences }) => {
      const response = await apiRequest("POST", "/api/spin-history", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['spin-history'] });
    },
  });

  const saveFavorite = useMutation({
    mutationFn: async (data: { userId: number; restaurantData: Restaurant }) => {
      const response = await apiRequest("POST", "/api/favorites", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['favorites'] });
    },
  });

  const removeFavorite = useMutation({
    mutationFn: async (data: { userId: number; restaurantId: string }) => {
      const response = await apiRequest("DELETE", `/api/favorites/${data.userId}/${data.restaurantId}`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['favorites'] });
    },
  });

  const savePreferences = useMutation({
    mutationFn: async (preferences: UserPreferences & { userId: number }) => {
      const response = await apiRequest("POST", "/api/preferences", preferences);
      return response.json();
    },
  });

  return {
    searchRestaurants,
    getRestaurantDetails,
    geocodeAddress,
    saveSpinHistory,
    saveFavorite,
    removeFavorite,
    savePreferences,
  };
}

export function useSpinHistory(userId: number) {
  return useQuery({
    queryKey: ['spin-history', userId],
    queryFn: async () => {
      const response = await fetch(`/api/spin-history/${userId}`);
      return response.json();
    },
    enabled: !!userId,
  });
}

export function useFavoriteRestaurants(userId: number) {
  return useQuery({
    queryKey: ['favorites', userId],
    queryFn: async () => {
      const response = await fetch(`/api/favorites/${userId}`);
      return response.json();
    },
    enabled: !!userId,
  });
}
