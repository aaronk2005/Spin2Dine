import { useState } from "react";
import { Button } from "@/components/ui/button";
import { PreferencesForm } from "@/components/preferences-form";
import { ReferenceWheel } from "@/components/reference-wheel";
import { RestaurantResults } from "@/components/restaurant-results";
import { RestaurantLoading } from "@/components/restaurant-loading";
import { useGooglePlaces } from "@/hooks/use-google-places";
import type { Restaurant, UserPreferences } from "@/types/restaurant";

type AppState = "hero" | "preferences" | "cuisine-spinning" | "restaurant-loading" | "restaurant-spinning" | "results" | "no-matches";

const cuisineOptions = [
  { id: "italian", name: "Italian", emoji: "🍝" },
  { id: "chinese", name: "Chinese", emoji: "🥡" },
  { id: "mexican", name: "Mexican", emoji: "🌮" },
  { id: "indian", name: "Indian", emoji: "🍛" },
  { id: "thai", name: "Thai", emoji: "🍜" },
  { id: "japanese", name: "Japanese", emoji: "🍣" },
  { id: "american", name: "American", emoji: "🍔" },
  { id: "mediterranean", name: "Mediterranean", emoji: "🫒" },
  { id: "korean", name: "Korean", emoji: "🥢" },
  { id: "vietnamese", name: "Vietnamese", emoji: "🍲" },
  { id: "french", name: "French", emoji: "🥐" },
  { id: "spanish", name: "Spanish", emoji: "🥘" }
];

export default function Home() {
  const [currentState, setCurrentState] = useState<AppState>("hero");
  const [preferences, setPreferences] = useState<UserPreferences | null>(null);
  const [selectedCuisine, setSelectedCuisine] = useState<string | null>(null);
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [selectedRestaurant, setSelectedRestaurant] = useState<Restaurant | null>(null);
  const [isSpinning, setIsSpinning] = useState(false);

  const { searchRestaurants, saveSpinHistory } = useGooglePlaces();

  const handleStartExperience = () => {
    setCurrentState("preferences");
  };

  const handlePreferencesComplete = (userPreferences: UserPreferences) => {
    setPreferences(userPreferences);
    setCurrentState("cuisine-spinning");
  };

  const handleCuisineSelected = async (selectedItem: Restaurant) => {
    const cuisine = selectedItem.name.toLowerCase();
    setSelectedCuisine(cuisine);
    setCurrentState("restaurant-loading");
    
    if (!preferences) return;
    
    try {
      // Update preferences with selected cuisine
      const updatedPreferences = {
        ...preferences,
        cuisines: [cuisine],
        cuisineType: cuisine
      };
      
      console.log("Searching for cuisine:", cuisine, "with updated preferences:", updatedPreferences);
      
      // Search for restaurants based on preferences and selected cuisine
      const foundRestaurants = await searchRestaurants.mutateAsync(updatedPreferences);
      
      console.log("Found restaurants:", foundRestaurants.length, foundRestaurants);
      
      if (foundRestaurants.length === 0) {
        setCurrentState("no-matches");
        return;
      }
      
      setRestaurants(foundRestaurants);
      setCurrentState("restaurant-spinning");
    } catch (error) {
      console.error("Error searching restaurants:", error);
      setCurrentState("no-matches");
    }
  };

  const handleSpinStart = () => {
    setIsSpinning(true);
  };

  const handleSpinComplete = async (restaurant: Restaurant) => {
    setSelectedRestaurant(restaurant);
    setIsSpinning(false);

    try {
      await saveSpinHistory.mutateAsync({
        userId: 1,
        selectedRestaurant: restaurant,
        preferences: preferences!,
      });
    } catch (error) {
      console.error("Error saving spin history:", error);
    }

    setCurrentState("results");
  };

  const handleReturnHome = () => {
    setCurrentState("hero");
    setPreferences(null);
    setSelectedCuisine(null);
    setRestaurants([]);
    setSelectedRestaurant(null);
    setIsSpinning(false);
  };

  const handleSpinAgain = () => {
    setCurrentState("cuisine-spinning");
    setSelectedCuisine(null);
    setRestaurants([]);
    setSelectedRestaurant(null);
    setIsSpinning(false);
  };

  const handleEditPreferences = () => {
    setCurrentState("preferences");
    setSelectedCuisine(null);
    setRestaurants([]);
    setSelectedRestaurant(null);
    setIsSpinning(false);
  };

  // Hero Section
  if (currentState === "hero") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-red-50">
        <div className="max-w-6xl mx-auto px-6 pt-20 pb-16">
          {/* Hero Header */}
          <div className="text-center mb-16">
            <div className="inline-flex items-center justify-center w-24 h-24 bg-gradient-to-br from-orange-500 to-red-600 rounded-2xl mb-8 shadow-2xl relative">
              {/* Smiley face made of spoons */}
              <div className="absolute inset-0 flex items-center justify-center">
                {/* Eyes (spoons upside down) */}
                <div className="text-white text-2xl absolute top-3 left-6 transform rotate-180">🥄</div>
                <div className="text-white text-2xl absolute top-3 right-6 transform rotate-180">🥄</div>
                {/* Smile (curved spoon) */}
                <div className="text-white text-3xl absolute bottom-3 transform rotate-90">🥄</div>
              </div>
            </div>
            
            <h1 className="text-5xl md:text-7xl font-black text-gray-800 mb-6 leading-tight">
              Spin<span className="bg-gradient-to-r from-orange-500 to-red-600 bg-clip-text text-transparent">2</span>Dine
            </h1>
            
            <p className="text-xl md:text-2xl text-gray-600 mb-8 max-w-3xl mx-auto leading-relaxed">
              Can't decide where to eat? Let our spinning wheel choose your next culinary adventure!
            </p>
            
            <div className="mb-12 flex flex-wrap justify-center gap-4">
              <div className="bg-white px-6 py-3 rounded-full shadow-lg border border-orange-200">
                <span className="text-orange-600 font-semibold">🎯 Personalized Results</span>
              </div>
              <div className="bg-white px-6 py-3 rounded-full shadow-lg border border-orange-200">
                <span className="text-orange-600 font-semibold">⚡ Instant Decisions</span>
              </div>
              <div className="bg-white px-6 py-3 rounded-full shadow-lg border border-orange-200">
                <span className="text-orange-600 font-semibold">🌟 Real Reviews</span>
              </div>
            </div>
            
            <Button
              onClick={handleStartExperience}
              className="bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700 text-white px-12 py-6 text-xl font-bold rounded-2xl shadow-2xl transform hover:scale-105 transition-all duration-300 mb-4"
            >
              Start Your Food Adventure
            </Button>
            <p className="text-gray-500 text-sm">Join thousands who've discovered their new favorite spots</p>
          </div>

          {/* Features Section */}
          <div className="max-w-6xl mx-auto mb-16">
            <div className="grid md:grid-cols-3 gap-8">
              <div className="bg-white rounded-2xl p-8 shadow-xl border border-orange-100">
                <div className="w-16 h-16 bg-gradient-to-br from-orange-400 to-red-500 rounded-2xl flex items-center justify-center mx-auto mb-6 text-white text-3xl">
                  🎰
                </div>
                <h3 className="text-2xl font-bold text-gray-800 mb-4 text-center">Game Show Experience</h3>
                <p className="text-gray-600 text-center">Professional spinning wheels with dramatic animations make choosing restaurants exciting and fun</p>
              </div>
              
              <div className="bg-white rounded-2xl p-8 shadow-xl border border-orange-100">
                <div className="w-16 h-16 bg-gradient-to-br from-orange-400 to-red-500 rounded-2xl flex items-center justify-center mx-auto mb-6 text-white text-3xl">
                  🎯
                </div>
                <h3 className="text-2xl font-bold text-gray-800 mb-4 text-center">Smart Matching</h3>
                <p className="text-gray-600 text-center">AI-powered recommendations based on your preferences, location, and dietary restrictions</p>
              </div>
              
              <div className="bg-white rounded-2xl p-8 shadow-xl border border-orange-100">
                <div className="w-16 h-16 bg-gradient-to-br from-orange-400 to-red-500 rounded-2xl flex items-center justify-center mx-auto mb-6 text-white text-3xl">
                  🗺️
                </div>
                <h3 className="text-2xl font-bold text-gray-800 mb-4 text-center">Real Restaurant Data</h3>
                <p className="text-gray-600 text-center">Live data from Google Places with ratings, photos, and direct navigation to your chosen spot</p>
              </div>
            </div>
          </div>

          {/* How It Works Section */}
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-bold text-center text-gray-800 mb-12">
              How It <span className="bg-gradient-to-r from-orange-500 to-red-600 bg-clip-text text-transparent">Works</span>
            </h2>
            
            <div className="grid md:grid-cols-4 gap-8">
              <div className="text-center">
                <div className="w-16 h-16 bg-gradient-to-br from-orange-400 to-red-500 rounded-2xl flex items-center justify-center mx-auto mb-4 text-white text-2xl font-bold shadow-lg">
                  1
                </div>
                <h3 className="text-xl font-bold text-gray-800 mb-2">Set Preferences</h3>
                <p className="text-gray-600">Tell us your location, dietary needs, and budget in just 3 steps</p>
              </div>
              
              <div className="text-center">
                <div className="w-16 h-16 bg-gradient-to-br from-orange-400 to-red-500 rounded-2xl flex items-center justify-center mx-auto mb-4 text-white text-2xl font-bold shadow-lg">
                  2
                </div>
                <h3 className="text-xl font-bold text-gray-800 mb-2">Spin for Cuisine</h3>
                <p className="text-gray-600">First wheel picks your cuisine type from 12 delicious options</p>
              </div>
              
              <div className="text-center">
                <div className="w-16 h-16 bg-gradient-to-br from-orange-400 to-red-500 rounded-2xl flex items-center justify-center mx-auto mb-4 text-white text-2xl font-bold shadow-lg">
                  3
                </div>
                <h3 className="text-xl font-bold text-gray-800 mb-2">Spin for Restaurant</h3>
                <p className="text-gray-600">Second wheel selects the perfect restaurant from curated matches</p>
              </div>
              
              <div className="text-center">
                <div className="w-16 h-16 bg-gradient-to-br from-orange-400 to-red-500 rounded-2xl flex items-center justify-center mx-auto mb-4 text-white text-2xl font-bold shadow-lg">
                  4
                </div>
                <h3 className="text-xl font-bold text-gray-800 mb-2">Discover & Enjoy</h3>
                <p className="text-gray-600">Get directions, view photos, and discover your new favorite spot</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Preferences Form
  if (currentState === "preferences") {
    return <PreferencesForm onComplete={handlePreferencesComplete} />;
  }

  // Cuisine Spinning Wheel
  if (currentState === "cuisine-spinning") {
    const cuisineWheelItems = cuisineOptions.map(cuisine => ({
      ...cuisine,
      place_id: cuisine.id,
      name: cuisine.name,
      rating: 5,
      user_ratings_total: 100,
      vicinity: cuisine.name,
      geometry: {
        location: { lat: 0, lng: 0 }
      },
      types: ['restaurant'],
      photos: []
    })) as Restaurant[];

    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-red-50">
        <div className="max-w-6xl mx-auto px-6 pt-12">
          {/* Header with Smiley Spoon Logo */}
          <div className="text-center mb-12">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-orange-500 to-red-600 rounded-full mb-6 shadow-2xl">
              <div className="text-white text-4xl transform rotate-12">
                🥄
              </div>
              <div className="text-white text-4xl -ml-3 transform -rotate-12">
                🥄
              </div>
            </div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent mb-2">
              Choose Your Cuisine
            </h1>
            <p className="text-xl text-gray-600 mb-12 max-w-2xl mx-auto">
              First, let's decide what type of food you're in the mood for!
            </p>
            
            <ReferenceWheel
              restaurants={cuisineWheelItems}
              onSpinComplete={handleCuisineSelected}
              isSpinning={isSpinning}
              onSpinStart={handleSpinStart}
            />
            
            <div className="mt-12 flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                variant="outline"
                onClick={handleEditPreferences}
                className="border-orange-300 text-orange-700 hover:bg-orange-50 px-8 py-3 text-lg font-semibold rounded-xl"
              >
                Edit Preferences
              </Button>
              <Button
                variant="outline"
                onClick={handleReturnHome}
                className="border-gray-300 text-gray-700 hover:bg-gray-50 px-8 py-3 text-lg font-semibold rounded-xl"
              >
                Start Over
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Restaurant Loading
  if (currentState === "restaurant-loading") {
    return <RestaurantLoading onComplete={() => setCurrentState("restaurant-spinning")} />;
  }

  // Restaurant Spinning Wheel
  if (currentState === "restaurant-spinning") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-red-50">
        <div className="max-w-6xl mx-auto px-6 pt-12">
          {/* Header with Smiley Spoon Logo */}
          <div className="text-center mb-12">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-orange-500 to-red-600 rounded-full mb-6 shadow-2xl">
              <div className="text-white text-4xl transform rotate-12">
                🥄
              </div>
              <div className="text-white text-4xl -ml-3 transform -rotate-12">
                🥄
              </div>
            </div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent mb-2">
              {selectedCuisine && `${selectedCuisine.charAt(0).toUpperCase() + selectedCuisine.slice(1)} Restaurants`}
            </h1>
            <p className="text-xl text-gray-600 mb-12 max-w-2xl mx-auto">
              Now let's find the perfect {selectedCuisine} restaurant for you!
            </p>
            
            <ReferenceWheel
              restaurants={restaurants}
              onSpinComplete={handleSpinComplete}
              isSpinning={isSpinning}
              onSpinStart={handleSpinStart}
            />
            
            <div className="mt-12 flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                variant="outline"
                onClick={() => setCurrentState("cuisine-spinning")}
                className="border-orange-300 text-orange-700 hover:bg-orange-50 px-8 py-3 text-lg font-semibold rounded-xl"
              >
                Choose Different Cuisine
              </Button>
              <Button
                variant="outline"
                onClick={handleReturnHome}
                className="border-gray-300 text-gray-700 hover:bg-gray-50 px-8 py-3 text-lg font-semibold rounded-xl"
              >
                Start Over
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Results
  if (currentState === "results" && selectedRestaurant) {
    return (
      <RestaurantResults
        selectedRestaurant={selectedRestaurant}
        alternativeRestaurants={restaurants.filter(r => r.place_id !== selectedRestaurant.place_id).slice(0, 5)}
        preferences={preferences!}
        onSpinAgain={handleSpinAgain}
        onEditPreferences={handleEditPreferences}
        onReturnHome={handleReturnHome}
        onSpinComplete={handleSpinComplete}
      />
    );
  }

  // No Matches
  if (currentState === "no-matches") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-red-50 flex items-center justify-center">
        <div className="max-w-md mx-auto text-center p-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-orange-500 to-red-600 rounded-full mb-6 shadow-2xl">
            <div className="text-white text-4xl transform rotate-12">
              🥄
            </div>
            <div className="text-white text-4xl -ml-3 transform -rotate-12">
              🥄
            </div>
          </div>
          <h2 className="text-3xl font-bold text-gray-800 mb-4">No Restaurants Found</h2>
          <p className="text-gray-600 mb-8">
            We couldn't find any restaurants matching your preferences. Try adjusting your location or expanding your search radius.
          </p>
          <div className="space-y-4">
            <Button
              onClick={handleEditPreferences}
              className="w-full bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700 text-white px-8 py-3 text-lg font-semibold rounded-xl"
            >
              Adjust Preferences
            </Button>
            <Button
              variant="outline"
              onClick={handleReturnHome}
              className="w-full border-gray-300 text-gray-700 hover:bg-gray-50 px-8 py-3 text-lg font-semibold rounded-xl"
            >
              Start Over
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return null;
}