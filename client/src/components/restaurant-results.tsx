import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useGooglePlaces } from "@/hooks/use-google-places";
import { googlePlacesService } from "@/lib/google-places";
import { SocialShare } from "@/components/social-share";

import type { Restaurant, UserPreferences } from "@/types/restaurant";

interface RestaurantResultsProps {
  selectedRestaurant: Restaurant;
  alternativeRestaurants: Restaurant[];
  preferences: UserPreferences;
  onSpinAgain: () => void;
  onEditPreferences: () => void;
  onReturnHome: () => void;
  onSpinComplete: (restaurant: Restaurant) => void;
}

export function RestaurantResults({
  selectedRestaurant,
  alternativeRestaurants,
  preferences,
  onSpinAgain,
  onEditPreferences,
  onReturnHome,
  onSpinComplete,
}: RestaurantResultsProps) {
  const [showFullDetails, setShowFullDetails] = useState(false);
  const { saveSpinHistory } = useGooglePlaces();

  const handleGetDirections = () => {
    if (selectedRestaurant.geometry?.location) {
      const { lat, lng } = selectedRestaurant.geometry.location;
      const url = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}&destination_place_id=${selectedRestaurant.place_id}`;
      window.open(url, "_blank");
    } else {
      const query = encodeURIComponent(selectedRestaurant.name + " " + (selectedRestaurant.vicinity || selectedRestaurant.formatted_address || ""));
      const url = `https://www.google.com/maps/search/?api=1&query=${query}`;
      window.open(url, "_blank");
    }
  };

  // Removed call and share functionality for cleaner experience

  const handleWebsiteClick = (e: React.MouseEvent, website: string | undefined) => {
    e.stopPropagation();
    if (website) {
      window.open(website, '_blank', 'noopener,noreferrer');
    }
  };

  const alternativeMessages = [
    "Great choice for next time!",
    "Adding to your must-try list!",
    "Perfect backup plan!",
    "Another excellent option!",
    "Smart alternative pick!",
    "This one's calling your name!",
    "Solid choice for later!",
    "Future dining adventure!",
    "Bookmark this gem!",
    "Next visit sorted!"
  ];

  const handleAlternativeClick = (restaurant: Restaurant) => {
    // Open restaurant in Google Maps
    const mapsUrl = getGoogleMapsUrl(restaurant);
    window.open(mapsUrl, '_blank');
    
    // Show informative message
    const notification = document.createElement('div');
    notification.className = 'fixed top-4 right-4 bg-blue-500 text-white px-6 py-3 rounded-lg shadow-lg z-50 transition-all duration-300';
    notification.textContent = `Opening ${restaurant.name} in Google Maps...`;
    document.body.appendChild(notification);
    
    setTimeout(() => {
      notification.remove();
    }, 3000);
  };

  const getPhotoUrl = (restaurant: Restaurant): string => {
    if (restaurant.photos && restaurant.photos.length > 0 && restaurant.photos[0].photo_reference) {
      return googlePlacesService.getPhotoUrl(restaurant.photos[0].photo_reference, 600);
    }
    // Enhanced fallback images for different cuisines
    const cuisineImages = {
      'italian': 'photo-1565299624946-b28f40a0ca4b',
      'chinese': 'photo-1525755662778-989d0524087e',
      'mexican': 'photo-1565299507177-b0ac66763f30',
      'japanese': 'photo-1567620905732-2d1ec7ab7445',
      'indian': 'photo-1585937421612-70a008356fbe',
      'thai': 'photo-1559314809-0f31657faf33',
      'french': 'photo-1414235077428-338989a2e8c0',
      'american': 'photo-1571091718767-18b5b1457add',
    };
    
    const restaurantName = restaurant.name.toLowerCase();
    const restaurantTypes = restaurant.types?.join(' ').toLowerCase() || '';
    
    // Try to match cuisine type from name or types
    for (const [cuisine, imageId] of Object.entries(cuisineImages)) {
      if (restaurantName.includes(cuisine) || restaurantTypes.includes(cuisine)) {
        return `https://images.unsplash.com/${imageId}?w=600&h=400&fit=crop&crop=center`;
      }
    }
    
    return `https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600&h=400&fit=crop&crop=center`;
  };

  const getGoogleMapsUrl = (restaurant: Restaurant): string => {
    if (restaurant.geometry?.location) {
      const { lat, lng } = restaurant.geometry.location;
      return `https://www.google.com/maps/search/?api=1&query=${lat},${lng}&query_place_id=${restaurant.place_id}`;
    }
    const address = restaurant.vicinity || restaurant.formatted_address || "";
    const query = encodeURIComponent(restaurant.name + " " + address);
    return `https://www.google.com/maps/search/?api=1&query=${query}`;
  };

  const handleLocationClick = (e: React.MouseEvent, restaurant: Restaurant) => {
    e.stopPropagation();
    const mapsUrl = getGoogleMapsUrl(restaurant);
    window.open(mapsUrl, '_blank', 'noopener,noreferrer');
  };

  const formatDistance = (restaurant: Restaurant): string => {
    if (!preferences.coordinates || !restaurant.geometry?.location) {
      return "";
    }

    const distance = googlePlacesService.calculateDistance(
      preferences.coordinates.lat,
      preferences.coordinates.lng,
      restaurant.geometry.location.lat,
      restaurant.geometry.location.lng
    );

    return `${distance.toFixed(1)} km away`;
  };

  const getPriceDisplay = (priceLevel?: number): string => {
    if (priceLevel === undefined) return "Price not available";
    return googlePlacesService.formatPriceLevel(priceLevel);
  };

  const getOpenStatus = (restaurant: Restaurant): { text: string; className: string } => {
    if (restaurant.opening_hours?.open_now === true) {
      return { text: "Open now", className: "text-green-600 bg-green-100" };
    } else if (restaurant.opening_hours?.open_now === false) {
      return { text: "Closed", className: "text-red-600 bg-red-100" };
    }
    return { text: "Hours unknown", className: "text-gray-600 bg-gray-100" };
  };

  const getPriceLevelDescription = (level: number): string => {
    const descriptions = {
      1: "Budget-Friendly ($)",
      2: "Moderate ($$)", 
      3: "Upscale ($$$)",
      4: "Fine Dining ($$$$)"
    };
    return descriptions[level as keyof typeof descriptions] || "Pricing varies";
  };

  const getPriceLevelSubtext = (restaurantPriceLevel: number, preferredRanges: number[]): string => {
    if (preferredRanges.includes(restaurantPriceLevel)) {
      return "Within your price range";
    }
    return "Outside your preferred range";
  };

  const renderStars = (rating?: number) => {
    if (!rating) return null;
    
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);

    return (
      <div className="flex items-center">
        {Array(fullStars).fill(0).map((_, i) => (
          <span key={`full-${i}`} className="text-yellow-400 text-lg">★</span>
        ))}
        {hasHalfStar && <span className="text-yellow-400 text-lg">☆</span>}
        {Array(emptyStars).fill(0).map((_, i) => (
          <span key={`empty-${i}`} className="text-gray-300 text-lg">☆</span>
        ))}
        <span className="ml-2 text-gray-600 font-medium">
          {rating.toFixed(1)}
          {selectedRestaurant.user_ratings_total && (
            <span className="text-gray-500"> ({selectedRestaurant.user_ratings_total} reviews)</span>
          )}
        </span>
      </div>
    );
  };

  return (
    <div className="mobile-viewport-fix bg-gradient-to-br from-slate-50 via-orange-50 to-red-50 safe-area-inset mobile-scroll">
      <div className="max-w-7xl mx-auto responsive-p-sm sm:p-6 pt-6 sm:pt-12">
        {/* Header */}
        <div className="text-center mb-8 sm:mb-12">
          <div className="inline-flex items-center bg-green-100 text-green-800 px-4 sm:px-8 py-3 sm:py-4 rounded-full font-bold text-base sm:text-lg mb-4 sm:mb-6 shadow-lg">
            ✓ Perfect Match Found!
          </div>
          <h2 className="responsive-text-2xl sm:text-4xl md:text-5xl font-black text-gray-800 mb-4 leading-tight px-4">
            Your Restaurant <span className="bg-gradient-to-r from-orange-500 to-red-600 bg-clip-text text-transparent">Recommendation</span>
          </h2>
          <p className="responsive-text-lg sm:text-xl text-gray-600 max-w-2xl mx-auto px-4">
            The wheel has spoken! Here's your personalized dining destination.
          </p>
        </div>

        {/* Winner Restaurant Card */}
        <Card className="shadow-2xl mb-12 overflow-hidden bg-white/90 backdrop-blur-sm border border-orange-100">
          <div className="flex flex-col lg:flex-row">
            <div className="lg:w-1/2">
              <img
                src={getPhotoUrl(selectedRestaurant)}
                alt={selectedRestaurant.name}
                className="w-full h-64 lg:h-full object-cover"
                onError={(e) => {
                  e.currentTarget.src = `https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600&h=400&fit=crop&crop=center`;
                }}
              />
            </div>
            <div className="lg:w-1/2 p-6 lg:p-8">
              <div className="flex items-start justify-between mb-6">
                <div>
                  <div className="flex items-center mb-4">
                    <Badge className="bg-gradient-to-r from-orange-500 to-red-600 text-white mr-3 px-4 py-2 text-lg font-bold">
                      🎯 Your Match!
                    </Badge>
                    {selectedRestaurant.types && (
                      <Badge className="bg-orange-100 text-orange-800 border border-orange-200">
                        {selectedRestaurant.types[0]?.replace(/_/g, " ").toLowerCase()}
                      </Badge>
                    )}
                  </div>
                  {renderStars(selectedRestaurant.rating)}
                </div>

              </div>

              <h3 className="text-3xl md:text-4xl font-black text-gray-800 mb-6">
                {selectedRestaurant.name}
              </h3>

              <div className="space-y-4 mb-8">
                <div className="flex items-center text-gray-700">
                  <span className="text-blue-500 w-6 mr-4 text-lg">📍</span>
                  <span className="text-lg">{selectedRestaurant.vicinity || selectedRestaurant.formatted_address}</span>
                </div>
                
                {selectedRestaurant.formatted_phone_number && (
                  <div className="flex items-center text-gray-700">
                    <span className="text-purple-500 w-6 mr-4 text-lg">📞</span>
                    <span className="text-lg">{selectedRestaurant.formatted_phone_number}</span>
                  </div>
                )}

                <div className="flex items-center text-gray-700">
                  <span className="text-blue-500 w-6 mr-4 text-lg">💰</span>
                  <span className="text-lg">{getPriceDisplay(selectedRestaurant.price_level)}</span>
                </div>

                {formatDistance(selectedRestaurant) && (
                  <div className="flex items-center text-gray-700">
                    <span className="text-purple-500 w-6 mr-4 text-lg">📏</span>
                    <span className="text-lg">{formatDistance(selectedRestaurant)}</span>
                  </div>
                )}

                <div className="flex items-center">
                  <span className="text-blue-500 w-6 mr-4 text-lg">🕒</span>
                  <Badge className={`${getOpenStatus(selectedRestaurant).className} px-3 py-1 text-sm font-medium`}>
                    {getOpenStatus(selectedRestaurant).text}
                  </Badge>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 sm:gap-4">
                <Button
                  onClick={handleGetDirections}
                  className="mobile-touch-target bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700 text-white font-bold px-4 sm:px-6 py-3 rounded-xl shadow-lg text-sm sm:text-base"
                >
                  🗺️ Get Directions
                </Button>
              </div>
            </div>
          </div>
        </Card>

        {/* Why This Match Section */}
        <Card className="mb-12 bg-white/90 backdrop-blur-sm border border-orange-100 shadow-xl">
          <CardHeader className="bg-gradient-to-r from-orange-50 to-red-50 rounded-t-lg">
            <CardTitle className="text-2xl font-bold text-gray-800 text-center">Why this restaurant?</CardTitle>
          </CardHeader>
          <CardContent className="p-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-green-50 rounded-2xl p-6 text-center border border-green-200">
                <span className="text-green-600 text-4xl mb-4 block">📍</span>
                <p className="font-bold text-green-800 text-lg">Perfect Location</p>
                <p className="text-green-600">Within your {preferences.radius} km radius</p>
              </div>
              
              {preferences.cuisines.length > 0 && (
                <div className="bg-blue-50 rounded-2xl p-6 text-center border border-blue-200">
                  <span className="text-blue-600 text-4xl mb-4 block">🍽️</span>
                  <p className="font-bold text-blue-800 text-lg">Cuisine Match</p>
                  <p className="text-blue-600">Matches your cuisine preferences</p>
                </div>
              )}
              
              {selectedRestaurant.price_level && (
                <div className="bg-purple-50 rounded-2xl p-6 text-center border border-purple-200">
                  <span className="text-purple-600 text-4xl mb-4 block">💰</span>
                  <p className="font-bold text-purple-800 text-lg">{getPriceLevelDescription(selectedRestaurant.price_level)}</p>
                  <p className="text-purple-600">{getPriceLevelSubtext(selectedRestaurant.price_level, preferences.priceRanges)}</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Alternative Options */}
        {alternativeRestaurants.length > 0 && (
          <div className="mb-12 px-4">
            <h3 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-6 sm:mb-8 text-center">
              Other Great Options
              <span className="block text-xs sm:text-sm font-normal text-gray-500 mt-2">Click any restaurant to view in Google Maps</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8 max-w-7xl mx-auto">
              {alternativeRestaurants.slice(0, 6).map((restaurant) => (
                <Card 
                  key={restaurant.place_id} 
                  className="group overflow-hidden hover:shadow-2xl transition-all duration-300 cursor-pointer bg-white/90 backdrop-blur-sm border border-orange-100 hover:scale-105 hover:border-orange-300 relative"
                  onClick={() => handleAlternativeClick(restaurant)}
                >

                  <div className="relative">
                    <img
                      src={getPhotoUrl(restaurant)}
                      alt={restaurant.name}
                      className="w-full h-48 object-cover group-hover:brightness-110 transition-all duration-300"
                      onError={(e) => {
                        e.currentTarget.src = `https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600&h=400&fit=crop&crop=center`;
                      }}
                    />

                    {/* Google Maps Icon - Bottom Right of Image */}
                    <div className="absolute bottom-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <div className="bg-blue-600 hover:bg-blue-700 text-white p-2 rounded-full shadow-lg transition-colors duration-200">
                        🗺️
                      </div>
                    </div>
                    
                    {/* Rating Badge */}
                    {restaurant.rating && (
                      <Badge className="absolute top-3 right-3 bg-white/95 text-gray-800 border shadow-lg">
                        ⭐ {restaurant.rating.toFixed(1)}
                      </Badge>
                    )}
                    
                    {/* Status Badge */}
                    <div className="absolute top-3 left-3">
                      <Badge className={`${getOpenStatus(restaurant).className} text-xs font-medium border shadow-lg`}>
                        {getOpenStatus(restaurant).text}
                      </Badge>
                    </div>

                    {/* Website Button - Keep if exists */}
                    {restaurant.website && (
                      <div className="absolute bottom-3 left-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <button
                          onClick={(e) => handleWebsiteClick(e, restaurant.website)}
                          className="bg-green-600 hover:bg-green-700 text-white p-2 rounded-full shadow-lg transition-colors duration-200"
                          title="Visit Website"
                        >
                          🌐
                        </button>
                      </div>
                    )}
                  </div>
                  
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-3">
                      <h4 className="font-bold text-gray-800 text-lg leading-tight group-hover:text-orange-600 transition-colors duration-200">
                        {restaurant.name}
                      </h4>
                    </div>
                    
                    <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                      {restaurant.vicinity || restaurant.formatted_address}
                    </p>
                    
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600 font-medium">
                        {getPriceDisplay(restaurant.price_level)}
                      </span>
                      
                      {formatDistance(restaurant) && (
                        <span className="text-orange-600 text-sm font-medium">
                          {formatDistance(restaurant)}
                        </span>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Social Share Section */}
        <div className="text-center mb-8 px-4">
          <h3 className="text-xl sm:text-2xl font-bold text-gray-800 mb-3 sm:mb-4">Share Your Discovery</h3>
          <p className="text-sm sm:text-base text-gray-600 mb-4 sm:mb-6">Let your friends know about this amazing restaurant!</p>
          <div className="flex justify-center">
            <SocialShare restaurant={selectedRestaurant} />
          </div>
        </div>

        {/* Action Buttons */}
        <div className="px-3 sm:px-6 lg:px-8">
          <div className="flex flex-col space-y-3 sm:grid sm:grid-cols-3 sm:gap-4 sm:space-y-0 max-w-5xl mx-auto">
            <Button
              onClick={onSpinAgain}
              className="bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700 text-white font-bold text-base sm:text-base lg:text-lg px-6 py-4 sm:py-4 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 w-full min-h-[52px] touch-manipulation"
            >
              🎲 Spin Again
            </Button>
            <Button
              variant="outline"
              onClick={onEditPreferences}
              className="border-2 border-orange-200 hover:border-orange-500 hover:bg-orange-50 font-bold text-base sm:text-base lg:text-lg px-6 py-4 sm:py-4 rounded-xl w-full min-h-[52px] touch-manipulation"
            >
              ⚙️ Edit Preferences
            </Button>
            <Button
              variant="outline"
              onClick={onReturnHome}
              className="border-2 border-gray-200 hover:border-gray-500 hover:bg-gray-50 text-gray-600 hover:text-gray-800 font-bold text-base sm:text-base lg:text-lg px-6 py-4 sm:py-4 rounded-xl w-full min-h-[52px] touch-manipulation"
            >
              🏠 Return to Home
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}