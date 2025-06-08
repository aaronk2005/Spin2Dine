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

  const handleSaveToFavorites = async () => {
    soundEffects.playClickSound();
    try {
      await saveFavorite.mutateAsync({
        userId: 1, // Default user for demo
        restaurantData: selectedRestaurant,
      });
      alert("Restaurant saved to favorites!");
    } catch (error) {
      console.error("Error saving to favorites:", error);
      alert("Failed to save to favorites. Please try again.");
    }
  };

  const handleShare = async () => {
    soundEffects.playClickSound();
    const shareData = {
      title: `Check out ${selectedRestaurant.name}!`,
      text: `I discovered this restaurant using Spin2Dine: ${selectedRestaurant.name}`,
      url: window.location.href,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (error) {
        console.error("Error sharing:", error);
      }
    } else {
      // Fallback for browsers without Web Share API
      navigator.clipboard.writeText(
        `Check out ${selectedRestaurant.name}! I found it using Spin2Dine: ${window.location.href}`
      );
      alert("Restaurant details copied to clipboard!");
    }
  };

  const getPhotoUrl = (restaurant: Restaurant): string => {
    if (restaurant.photos && restaurant.photos.length > 0) {
      return googlePlacesService.getPhotoUrl(restaurant.photos[0].photo_reference, 600);
    }
    // Fallback to a restaurant placeholder
    return "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400";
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
          <i key={`full-${i}`} className="fas fa-star text-yellow-400"></i>
        ))}
        {hasHalfStar && <i className="fas fa-star-half-alt text-yellow-400"></i>}
        {Array(emptyStars).fill(0).map((_, i) => (
          <i key={`empty-${i}`} className="far fa-star text-yellow-400"></i>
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
    <div className="max-w-7xl mx-auto p-6">
      {/* Success Header */}
      <div className="text-center mb-12">
        <div className="inline-flex items-center bg-green-100 text-green-800 px-6 py-3 rounded-full font-medium mb-4">
          <i className="fas fa-check-circle mr-2"></i>
          Perfect Match Found!
        </div>
        <h2 className="text-3xl md:text-4xl font-display font-bold text-gray-900 mb-4">
          Your Restaurant Recommendation
        </h2>
        <p className="text-lg text-gray-600">
          The wheel has spoken! Here's your personalized dining destination.
        </p>
      </div>

      {/* Winner Restaurant Card */}
      <Card className="shadow-xl mb-12 overflow-hidden">
        <div className="md:flex">
          <div className="md:w-1/2">
            <img
              src={getPhotoUrl(selectedRestaurant)}
              alt={selectedRestaurant.name}
              className="w-full h-64 md:h-full object-cover"
            />
          </div>
          <div className="md:w-1/2 p-8">
            <div className="flex items-start justify-between mb-4">
              <div>
                <div className="flex items-center mb-3">
                  <Badge className="bg-primary-500 text-white mr-3">
                    🏆 Winner!
                  </Badge>
                  {selectedRestaurant.types && (
                    <Badge variant="secondary">
                      {selectedRestaurant.types[0]?.replace(/_/g, " ").toLowerCase()}
                    </Badge>
                  )}
                </div>
                {renderStars(selectedRestaurant.rating)}
              </div>
              <Button variant="ghost" size="sm" onClick={handleSaveToFavorites}>
                <i className="fas fa-heart text-red-500"></i>
              </Button>
            </div>

            <h3 className="text-2xl md:text-3xl font-display font-bold text-gray-900 mb-4">
              {selectedRestaurant.name}
            </h3>

            <div className="space-y-3 mb-6">
              <div className="flex items-center text-gray-600">
                <i className="fas fa-map-marker-alt w-5 mr-3"></i>
                <span>{selectedRestaurant.vicinity || selectedRestaurant.formatted_address}</span>
              </div>
              
              {selectedRestaurant.formatted_phone_number && (
                <div className="flex items-center text-gray-600">
                  <i className="fas fa-phone w-5 mr-3"></i>
                  <span>{selectedRestaurant.formatted_phone_number}</span>
                </div>
              )}

              <div className="flex items-center text-gray-600">
                <i className="fas fa-dollar-sign w-5 mr-3"></i>
                <span>{getPriceDisplay(selectedRestaurant.price_level)}</span>
              </div>

              {preferences.coordinates && (
                <div className="flex items-center text-gray-600">
                  <i className="fas fa-route w-5 mr-3"></i>
                  <span>{formatDistance(selectedRestaurant)}</span>
                </div>
              )}

              <div className="flex items-center">
                <i className="fas fa-clock w-5 mr-3"></i>
                <Badge 
                  variant="secondary" 
                  className={getOpenStatus(selectedRestaurant).className}
                >
                  {getOpenStatus(selectedRestaurant).text}
                </Badge>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Button onClick={handleGetDirections} className="bg-primary-500 hover:bg-primary-600">
                <i className="fas fa-directions mr-2"></i>
                Get Directions
              </Button>
              <Button
                variant="outline"
                onClick={handleCallRestaurant}
                disabled={!selectedRestaurant.formatted_phone_number}
              >
                <i className="fas fa-phone mr-2"></i>
                Call Now
              </Button>
            </div>
          </div>
        </div>
      </Card>

      {/* Why This Match Section */}
      <Card className="mb-12">
        <CardHeader>
          <CardTitle className="text-xl">Why this restaurant?</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-green-50 rounded-lg p-4 text-center">
              <i className="fas fa-map-marker-alt text-green-600 text-2xl mb-2"></i>
              <p className="font-medium text-green-800">Perfect Location</p>
              <p className="text-sm text-green-600">Within your {preferences.radius} mile radius</p>
            </div>
            
            {preferences.cuisines.length > 0 && (
              <div className="bg-blue-50 rounded-lg p-4 text-center">
                <i className="fas fa-utensils text-blue-600 text-2xl mb-2"></i>
                <p className="font-medium text-blue-800">Cuisine Match</p>
                <p className="text-sm text-blue-600">Matches your cuisine preferences</p>
              </div>
            )}
            
            {preferences.priceRanges.length > 0 && (
              <div className="bg-purple-50 rounded-lg p-4 text-center">
                <i className="fas fa-dollar-sign text-purple-600 text-2xl mb-2"></i>
                <p className="font-medium text-purple-800">Budget Friendly</p>
                <p className="text-sm text-purple-600">Within your price range</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Alternative Options */}
      {alternativeRestaurants.length > 0 && (
        <div className="mb-12">
          <h3 className="text-2xl font-bold text-foreground mb-6 text-center">
            Other Great Options
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {alternativeRestaurants.slice(0, 6).map((restaurant) => (
              <Card 
                key={restaurant.place_id} 
                className="overflow-hidden hover:shadow-lg transition-all duration-300 cursor-pointer border-border bg-card hover:scale-105"
                onClick={() => {
                  soundEffects.playClickSound();
                  onSpinComplete(restaurant);
                }}
              >
                <div className="relative">
                  <img
                    src={getPhotoUrl(restaurant)}
                    alt={restaurant.name}
                    className="w-full h-48 object-cover"
                  />
                  {restaurant.rating && (
                    <Badge className="absolute top-2 right-2 bg-background/90 text-foreground border">
                      ⭐ {restaurant.rating.toFixed(1)}
                    </Badge>
                  )}
                </div>
                <CardContent className="p-4">
                  <h4 className="font-semibold text-foreground mb-2 truncate">
                    {restaurant.name}
                  </h4>
                  <p className="text-sm text-muted-foreground mb-2 truncate">
                    {restaurant.vicinity || restaurant.formatted_address}
                  </p>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">
                      {getPriceDisplay(restaurant.price_level)}
                    </span>
                    {preferences.coordinates && (
                      <span className="text-muted-foreground">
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
      <div className="text-center space-y-4">
        <div className="flex flex-col sm:flex-row gap-4 justify-center max-w-lg mx-auto">
          <Button
            onClick={onSpinAgain}
            className="bg-orange-600 hover:bg-orange-700 text-white px-6 py-3 text-base font-medium"
          >
            Spin Again
          </Button>
          <Button
            variant="outline"
            onClick={onEditPreferences}
            className="border-orange-600 text-orange-600 hover:bg-orange-50 px-6 py-3 text-base font-medium"
          >
            Change Preferences
          </Button>
          <Button
            variant="ghost"
            onClick={onReturnHome}
            className="text-muted-foreground hover:text-foreground px-6 py-3 text-base font-medium"
          >
            Return to Home
          </Button>
        </div>
        
        <Button variant="ghost" onClick={handleShare} className="text-muted-foreground hover:text-foreground">
          Share this result
        </Button>
      </div>
    </div>
  );
}
