import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Clock, Star, MapPin, RotateCcw, Calendar } from 'lucide-react';
import { Restaurant, UserPreferences } from '@/types/restaurant';
import { useQuery } from '@tanstack/react-query';
import { formatDistanceToNow } from 'date-fns';

interface RestaurantHistoryProps {
  onSelectFromHistory: (restaurant: Restaurant) => void;
  preferences: UserPreferences;
}

export function RestaurantHistory({ onSelectFromHistory, preferences }: RestaurantHistoryProps) {
  const { data: history = [], isLoading } = useQuery({
    queryKey: ['/api/spin-history', 1],
    queryFn: () => fetch('/api/spin-history/1').then(res => res.json())
  });

  const getPhotoUrl = (restaurant: Restaurant): string => {
    if (restaurant.photos && restaurant.photos.length > 0) {
      return `/api/places/photo?photo_reference=${restaurant.photos[0].photo_reference}&maxwidth=300`;
    }
    return `https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=300&h=200&fit=crop&crop=center`;
  };

  if (isLoading) {
    return (
      <div className="p-8 text-center">
        <div className="animate-spin w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"></div>
        <p className="text-gray-600">Loading your spin history...</p>
      </div>
    );
  }

  if (history.length === 0) {
    return (
      <div className="p-12 text-center">
        <Clock className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <h3 className="text-xl font-semibold text-gray-700 mb-2">No History Yet</h3>
        <p className="text-gray-500">Your restaurant selections will appear here.</p>
      </div>
    );
  }

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
        <Clock className="w-6 h-6 text-blue-500" />
        Recent Selections
      </h2>
      
      <div className="space-y-4">
        {history.slice(0, 10).map((entry: any, index: number) => {
          const restaurant = entry.selectedRestaurant;
          const isRecent = index < 3;
          
          return (
            <Card key={`${restaurant.place_id}-${entry.id}`} className={`group overflow-hidden hover:shadow-lg transition-all duration-300 ${isRecent ? 'border-l-4 border-l-orange-500 bg-orange-50/30' : 'bg-white'}`}>
              <CardContent className="p-4">
                <div className="flex items-center gap-4">
                  {/* Restaurant Image */}
                  <div className="relative w-20 h-20 rounded-lg overflow-hidden flex-shrink-0">
                    <img
                      src={getPhotoUrl(restaurant)}
                      alt={restaurant.name}
                      className="w-full h-full object-cover group-hover:brightness-110 transition-all duration-300"
                    />
                    {isRecent && (
                      <Badge className="absolute -top-1 -right-1 bg-orange-500 text-white text-xs px-1 py-0.5">
                        New
                      </Badge>
                    )}
                  </div>

                  {/* Restaurant Details */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="font-semibold text-gray-800 text-lg truncate pr-2">
                        {restaurant.name}
                      </h3>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        {restaurant.rating && (
                          <Badge variant="outline" className="text-xs">
                            <Star className="w-3 h-3 mr-1 fill-yellow-400 text-yellow-400" />
                            {restaurant.rating.toFixed(1)}
                          </Badge>
                        )}
                        {restaurant.price_level && (
                          <Badge variant="outline" className="text-xs">
                            {'$'.repeat(restaurant.price_level)}
                          </Badge>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
                      {restaurant.vicinity && (
                        <div className="flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          <span className="truncate">{restaurant.vicinity}</span>
                        </div>
                      )}
                      <div className="flex items-center gap-1 flex-shrink-0">
                        <Calendar className="w-3 h-3" />
                        <span>{formatDistanceToNow(new Date(entry.createdAt), { addSuffix: true })}</span>
                      </div>
                    </div>

                    {/* Cuisine Types */}
                    <div className="flex flex-wrap gap-1 mb-3">
                      {restaurant.types?.slice(0, 3).filter((type: string) => 
                        !['establishment', 'point_of_interest', 'food'].includes(type)
                      ).map((type: string) => (
                        <Badge key={type} variant="secondary" className="text-xs">
                          {type.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  {/* Action Button */}
                  <div className="flex-shrink-0">
                    <Button
                      onClick={() => onSelectFromHistory(restaurant)}
                      className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 flex items-center gap-2"
                    >
                      <RotateCcw className="w-4 h-4" />
                      Select Again
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}