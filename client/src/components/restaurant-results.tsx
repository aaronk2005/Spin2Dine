import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useGooglePlaces } from "@/hooks/use-google-places";
import { googlePlacesService } from "@/lib/google-places";
import { soundEffects } from "@/lib/sound-effects";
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
  const { saveFavorite, removeFavorite, saveSpinHistory } = useGooglePlaces();

  const handleGetDirections = () => {
    soundEffects.playClickSound();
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

  const handleCallRestaurant = () => {
    soundEffects.playClickSound();
    if (selectedRestaurant.formatted_phone_number) {
      window.location.href = `tel:${selectedRestaurant.formatted_phone_number}`;
    } else {
      alert("Phone number not available for this restaurant.");
    }
  };

  const handleSaveToFavorites = () => {
    soundEffects.playClickSound();
    saveFavorite.mutate({
      userId: 1,
      restaurantData: selectedRestaurant,
    });
  };

  const handleShare = () => {
    soundEffects.playClickSound();
    if (navigator.share) {
      navigator.share({
        title: `Check out ${selectedRestaurant.name}`,
        text: `I found this amazing restaurant: ${selectedRestaurant.name}`,
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert("Link copied to clipboard!");
    }
  };

  const handleWebsiteClick = (e: React.MouseEvent, website: string) => {
    e.stopPropagation();
    soundEffects.playClickSound();
    window.open(website, '_blank', 'noopener,noreferrer');
  };

  const handleAlternativeClick = async (restaurant: Restaurant) => {
    soundEffects.playClickSound();
    onSpinComplete(restaurant);
    
    await saveSpinHistory.mutateAsync({
      userId: 1,
      selectedRestaurant: restaurant,
      preferences: preferences,
    });
  };

  const getPhotoUrl = (restaurant: Restaurant): string => {
    if (restaurant.photos && restaurant.photos.length > 0) {
      return googlePlacesService.getPhotoUrl(restaurant.photos[0].photo_reference, 600);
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
    soundEffects.playClickSound();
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

    return `${distance.toFixed(1)} miles away`;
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
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-red-50">
      <div className="max-w-7xl mx-auto p-6 pt-12">
        {/* Header with Logo */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-orange-500 to-red-600 rounded-3xl mb-6 shadow-2xl">
            <svg className="w-10 h-10 text-white" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
            </svg>
          </div>
          <div className="inline-flex items-center bg-green-100 text-green-800 px-8 py-4 rounded-full font-bold text-lg mb-6 shadow-lg">
            ✓ Perfect Match Found!
          </div>
          <h2 className="text-4xl md:text-5xl font-black text-gray-800 mb-4 leading-tight">
            Your Restaurant <span className="bg-gradient-to-r from-orange-500 to-red-600 bg-clip-text text-transparent">Recommendation</span>
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            The wheel has spoken! Here's your personalized dining destination.
          </p>
        </div>

        {/* Winner Restaurant Card */}
        <Card className="shadow-2xl mb-12 overflow-hidden bg-white/90 backdrop-blur-sm border border-orange-100">
          <div className="md:flex">
            <div className="md:w-1/2">
              <img
                src={getPhotoUrl(selectedRestaurant)}
                alt={selectedRestaurant.name}
                className="w-full h-64 md:h-full object-cover"
              />
            </div>
            <div className="md:w-1/2 p-8">
              <div className="flex items-start justify-between mb-6">
                <div>
                  <div className="flex items-center mb-4">
                    <Badge className="bg-gradient-to-r from-orange-500 to-red-600 text-white mr-3 px-4 py-2 text-lg font-bold">
                      🏆 Winner!
                    </Badge>
                    {selectedRestaurant.types && (
                      <Badge className="bg-orange-100 text-orange-800 border border-orange-200">
                        {selectedRestaurant.types[0]?.replace(/_/g, " ").toLowerCase()}
                      </Badge>
                    )}
                  </div>
                  {renderStars(selectedRestaurant.rating)}
                </div>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={handleSaveToFavorites}
                  className="text-red-500 hover:text-red-600 hover:bg-red-50"
                >
                  ❤️
                </Button>
              </div>

              <h3 className="text-3xl md:text-4xl font-black text-gray-800 mb-6">
                {selectedRestaurant.name}
              </h3>

              <div className="space-y-4 mb-8">
                <div className="flex items-center text-gray-700">
                  <span className="text-orange-500 w-6 mr-4 text-lg">📍</span>
                  <span className="text-lg">{selectedRestaurant.vicinity || selectedRestaurant.formatted_address}</span>
                </div>
                
                {selectedRestaurant.formatted_phone_number && (
                  <div className="flex items-center text-gray-700">
                    <span className="text-orange-500 w-6 mr-4 text-lg">📞</span>
                    <span className="text-lg">{selectedRestaurant.formatted_phone_number}</span>
                  </div>
                )}

                <div className="flex items-center text-gray-700">
                  <span className="text-orange-500 w-6 mr-4 text-lg">💰</span>
                  <span className="text-lg">{getPriceDisplay(selectedRestaurant.price_level)}</span>
                </div>

                {formatDistance(selectedRestaurant) && (
                  <div className="flex items-center text-gray-700">
                    <span className="text-orange-500 w-6 mr-4 text-lg">📏</span>
                    <span className="text-lg">{formatDistance(selectedRestaurant)}</span>
                  </div>
                )}

                <div className="flex items-center">
                  <span className="text-orange-500 w-6 mr-4 text-lg">🕒</span>
                  <Badge className={`${getOpenStatus(selectedRestaurant).className} px-3 py-1 text-sm font-medium`}>
                    {getOpenStatus(selectedRestaurant).text}
                  </Badge>
                </div>
              </div>

              <div className="flex flex-wrap gap-4">
                <Button
                  onClick={handleGetDirections}
                  className="bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700 text-white font-bold px-6 py-3 rounded-xl shadow-lg"
                >
                  🗺️ Get Directions
                </Button>
                <Button
                  variant="outline"
                  onClick={handleCallRestaurant}
                  disabled={!selectedRestaurant.formatted_phone_number}
                  className="border-2 border-orange-200 hover:border-orange-500 hover:bg-orange-50 font-bold px-6 py-3 rounded-xl"
                >
                  📞 Call Now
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
                <p className="text-green-600">Within your {preferences.radius} mile radius</p>
              </div>
              
              {preferences.cuisines.length > 0 && (
                <div className="bg-blue-50 rounded-2xl p-6 text-center border border-blue-200">
                  <span className="text-blue-600 text-4xl mb-4 block">🍽️</span>
                  <p className="font-bold text-blue-800 text-lg">Cuisine Match</p>
                  <p className="text-blue-600">Matches your cuisine preferences</p>
                </div>
              )}
              
              {preferences.priceRanges.length > 0 && (
                <div className="bg-purple-50 rounded-2xl p-6 text-center border border-purple-200">
                  <span className="text-purple-600 text-4xl mb-4 block">💰</span>
                  <p className="font-bold text-purple-800 text-lg">Budget Friendly</p>
                  <p className="text-purple-600">Within your price range</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Alternative Options */}
        {alternativeRestaurants.length > 0 && (
          <div className="mb-12">
            <h3 className="text-3xl font-bold text-gray-800 mb-8 text-center">
              Other Great Options
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {alternativeRestaurants.slice(0, 6).map((restaurant) => (
                <Card 
                  key={restaurant.place_id} 
                  className="group overflow-hidden hover:shadow-2xl transition-all duration-300 cursor-pointer bg-white/90 backdrop-blur-sm border border-orange-100 hover:scale-105 hover:border-orange-300"
                  onClick={() => handleAlternativeClick(restaurant)}
                >
                  <div className="relative">
                    <img
                      src={getPhotoUrl(restaurant)}
                      alt={restaurant.name}
                      className="w-full h-48 object-cover group-hover:brightness-110 transition-all duration-300"
                    />
                    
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

                    {/* Quick Action Buttons */}
                    <div className="absolute bottom-3 right-3 flex space-x-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      {restaurant.website && (
                        <button
                          onClick={(e) => handleWebsiteClick(e, restaurant.website)}
                          className="bg-green-600 hover:bg-green-700 text-white p-2 rounded-full shadow-lg transition-colors duration-200"
                          title="Visit Website"
                        >
                          🌐
                        </button>
                      )}
                      <button
                        onClick={(e) => handleLocationClick(e, restaurant)}
                        className="bg-red-600 hover:bg-red-700 text-white p-2 rounded-full shadow-lg transition-colors duration-200"
                        title="View on Google Maps"
                      >
                        📍
                      </button>
                    </div>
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

        {/* Action Buttons */}
        <div className="text-center space-y-6">
          <div className="flex flex-wrap justify-center gap-4">
            <Button
              onClick={onSpinAgain}
              className="bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700 text-white font-bold text-lg px-8 py-4 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
            >
              🎲 Spin Again
            </Button>
            <Button
              variant="outline"
              onClick={onEditPreferences}
              className="border-2 border-orange-200 hover:border-orange-500 hover:bg-orange-50 font-bold text-lg px-8 py-4 rounded-xl"
            >
              ⚙️ Edit Preferences
            </Button>
            <Button
              variant="ghost"
              onClick={onReturnHome}
              className="text-gray-600 hover:text-gray-800 hover:bg-gray-100 font-bold text-lg px-8 py-4 rounded-xl"
            >
              🏠 Return to Home
            </Button>
          </div>
          
          <Button 
            variant="ghost" 
            onClick={handleShare} 
            className="text-gray-600 hover:text-gray-800 hover:bg-gray-100"
          >
            📤 Share this result
          </Button>
        </div>
      </div>
    </div>
  );
}