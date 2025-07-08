import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Heart, Star, MapPin, Globe, X } from 'lucide-react';
import { Restaurant, UserPreferences } from '@/types/restaurant';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';

interface RestaurantFavoritesProps {
  onSelectFavorite: (restaurant: Restaurant) => void;
  preferences: UserPreferences;
}

export function RestaurantFavorites({ onSelectFavorite, preferences }: RestaurantFavoritesProps) {
  const queryClient = useQueryClient();
  
  const { data: favorites = [], isLoading } = useQuery({
    queryKey: ['/api/favorites', 1],
    queryFn: () => apiRequest('/api/favorites/1', undefined, 'GET')
  });

  const removeFavorite = useMutation({
    mutationFn: (restaurantId: string) => 
      apiRequest(`/api/favorites/1/${restaurantId}`, undefined, 'DELETE'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/favorites', 1] });
    }
  });

  const getPhotoUrl = (restaurant: Restaurant): string => {
    if (restaurant.photos && restaurant.photos.length > 0) {
      return `/api/places/photo?photo_reference=${restaurant.photos[0].photo_reference}&maxwidth=300`;
    }
    return `https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=300&h=200&fit=crop&crop=center`;
  };

  const getGoogleMapsUrl = (restaurant: Restaurant): string => {
    if (restaurant.geometry?.location) {
      const { lat, lng } = restaurant.geometry.location;
      return `https://www.google.com/maps/search/?api=1&query=${lat},${lng}&query_place_id=${restaurant.place_id}`;
    }
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(restaurant.name)}`;
  };

  if (isLoading) {
    return (
      <div className="p-8 text-center">
        <div className="animate-spin w-8 h-8 border-4 border-orange-500 border-t-transparent rounded-full mx-auto mb-4"></div>
        <p className="text-gray-600">Loading your favorites...</p>
      </div>
    );
  }

  if (!Array.isArray(favorites) || favorites.length === 0) {
    return (
      <div className="p-12 text-center">
        <Heart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <h3 className="text-xl font-semibold text-gray-700 mb-2">No Favorites Yet</h3>
        <p className="text-gray-500">Restaurants you favorite will appear here for quick access.</p>
      </div>
    );
  }

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
        <Heart className="w-6 h-6 text-red-500" />
        Your Favorite Restaurants
      </h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array.isArray(favorites) && favorites.map((favorite: any) => {
          const restaurant = favorite.restaurant;
          return (
            <Card key={restaurant.place_id} className="group overflow-hidden hover:shadow-xl transition-all duration-300 bg-white border border-orange-100">
              <div className="relative">
                <img
                  src={getPhotoUrl(restaurant)}
                  alt={restaurant.name}
                  className="w-full h-40 object-cover group-hover:brightness-110 transition-all duration-300"
                />
                
                {/* Remove Favorite Button */}
                <button
                  onClick={() => removeFavorite.mutate(restaurant.place_id)}
                  className="absolute top-2 right-2 bg-red-500 hover:bg-red-600 text-white p-1.5 rounded-full shadow-lg transition-colors duration-200 opacity-0 group-hover:opacity-100"
                  title="Remove from favorites"
                >
                  <X className="w-4 h-4" />
                </button>

                {/* Rating Badge */}
                {restaurant.rating && (
                  <Badge className="absolute top-2 left-2 bg-white/95 text-gray-800 border shadow-lg">
                    <Star className="w-3 h-3 mr-1 fill-yellow-400 text-yellow-400" />
                    {restaurant.rating.toFixed(1)}
                  </Badge>
                )}

                {/* Action Buttons */}
                <div className="absolute bottom-2 right-2 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <button
                    onClick={() => window.open(getGoogleMapsUrl(restaurant), '_blank')}
                    className="bg-blue-600 hover:bg-blue-700 text-white p-2 rounded-full shadow-lg transition-colors duration-200"
                    title="View on Google Maps"
                  >
                    <MapPin className="w-4 h-4" />
                  </button>
                  {restaurant.website && (
                    <button
                      onClick={() => window.open(restaurant.website, '_blank')}
                      className="bg-green-600 hover:bg-green-700 text-white p-2 rounded-full shadow-lg transition-colors duration-200"
                      title="Visit Website"
                    >
                      <Globe className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
              
              <CardContent className="p-4">
                <h3 className="font-semibold text-gray-800 mb-2 line-clamp-1">{restaurant.name}</h3>
                
                {restaurant.vicinity && (
                  <p className="text-sm text-gray-600 mb-3 line-clamp-1">{restaurant.vicinity}</p>
                )}

                <div className="flex items-center justify-between">
                  {restaurant.price_level && (
                    <Badge variant="outline" className="text-xs">
                      {'$'.repeat(restaurant.price_level)}
                    </Badge>
                  )}
                  
                  <Button
                    onClick={() => onSelectFavorite(restaurant)}
                    className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-1.5 text-sm"
                  >
                    Select This
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}