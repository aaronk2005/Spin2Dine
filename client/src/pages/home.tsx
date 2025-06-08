import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { PreferencesForm } from "@/components/preferences-form";
import { ModernSpinningWheel } from "@/components/modern-spinning-wheel";
import { RestaurantResults } from "@/components/restaurant-results";
import { RestaurantLoading } from "@/components/restaurant-loading";
import { useGooglePlaces } from "@/hooks/use-google-places";
import { soundEffects } from "@/lib/sound-effects";
import type { Restaurant, UserPreferences } from "@/types/restaurant";

type AppState = "hero" | "preferences" | "loading" | "spinning" | "results";

export default function Home() {
  const [currentState, setCurrentState] = useState<AppState>("hero");
  const [preferences, setPreferences] = useState<UserPreferences | null>(null);
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [selectedRestaurant, setSelectedRestaurant] = useState<Restaurant | null>(null);
  const [isSpinning, setIsSpinning] = useState(false);

  const { searchRestaurants, saveSpinHistory } = useGooglePlaces();

  // Enable audio on first user interaction
  useEffect(() => {
    const enableAudio = () => {
      soundEffects.enableAudio();
      document.removeEventListener("click", enableAudio);
    };
    document.addEventListener("click", enableAudio);
    
    return () => document.removeEventListener("click", enableAudio);
  }, []);

  const handleStartExperience = () => {
    soundEffects.playClickSound();
    setCurrentState("preferences");
  };

  const handlePreferencesComplete = async (userPreferences: UserPreferences) => {
    setPreferences(userPreferences);
    setCurrentState("loading");
    
    try {
      // Search for restaurants based on preferences
      const foundRestaurants = await searchRestaurants.mutateAsync(userPreferences);
      
      console.log("Found restaurants:", foundRestaurants.length, foundRestaurants);
      
      if (foundRestaurants.length === 0) {
        setCurrentState("hero");
        alert("No restaurants found with your current preferences. Please try different criteria.");
        return;
      }
      
      setRestaurants(foundRestaurants);
    } catch (error) {
      console.error("Error searching restaurants:", error);
      setCurrentState("preferences");
      alert("Failed to search for restaurants. Please check your internet connection and try again.");
    }
  };

  const handleLoadingComplete = () => {
    setCurrentState("spinning");
  };

  const handleSpinStart = () => {
    setIsSpinning(true);
  };

  const handleSpinComplete = async (restaurant: Restaurant) => {
    console.log("Spin completed with restaurant:", restaurant);
    setSelectedRestaurant(restaurant);
    setIsSpinning(false);
    
    // Save spin to history
    if (preferences) {
      try {
        await saveSpinHistory.mutateAsync({
          userId: 1, // Default user for demo
          selectedRestaurant: restaurant,
          preferences: preferences,
        });
      } catch (error) {
        console.error("Error saving spin history:", error);
      }
    }
    
    setCurrentState("results");
  };

  const handleSpinAgain = () => {
    soundEffects.playClickSound();
    setSelectedRestaurant(null);
    setCurrentState("spinning");
  };

  const handleEditPreferences = () => {
    soundEffects.playClickSound();
    setCurrentState("preferences");
  };

  const handleStartOver = () => {
    soundEffects.playClickSound();
    setCurrentState("hero");
    setPreferences(null);
    setRestaurants([]);
    setSelectedRestaurant(null);
    setIsSpinning(false);
  };

  const getAlternativeRestaurants = (): Restaurant[] => {
    if (!selectedRestaurant) return [];
    return restaurants.filter(r => r.place_id !== selectedRestaurant.place_id);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      {currentState === "hero" && (
        <div className="relative bg-gradient-to-br from-orange-500 via-orange-400 to-red-500 text-white overflow-hidden dark:from-orange-600 dark:to-red-600">
          {/* Background Image */}
          <div 
            className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-20"
            style={{
              backgroundImage: "url('https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&h=1380')",
            }}
          />
          
          {/* Background decorative elements */}
          <div className="absolute inset-0">
            <div className="absolute top-20 left-10 w-32 h-32 bg-white bg-opacity-10 rounded-full animate-bounce" style={{ animationDelay: "0s" }}></div>
            <div className="absolute bottom-20 right-20 w-24 h-24 bg-white bg-opacity-10 rounded-full animate-bounce" style={{ animationDelay: "1s" }}></div>
            <div className="absolute top-1/2 right-10 w-16 h-16 bg-white bg-opacity-10 rounded-full animate-bounce" style={{ animationDelay: "2s" }}></div>
          </div>
          
          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-32">
            <div className="text-center">
              <h1 className="text-5xl lg:text-7xl font-bold leading-tight mb-6">
                Spin Your Way to 
                <span className="text-yellow-300 block">Delicious</span>
              </h1>
              <p className="text-xl sm:text-2xl mb-8 text-white text-opacity-90 leading-relaxed max-w-3xl mx-auto">
                Eliminate decision fatigue and discover amazing restaurants through our gamified spinning wheel experience.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
                <Button 
                  onClick={handleStartExperience}
                  size="lg"
                  className="bg-white text-orange-500 hover:bg-gray-100 font-semibold text-lg px-8 py-4 rounded-full shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300"
                >
                  <i className="fas fa-play mr-2"></i>
                  Start Spinning
                </Button>

              </div>
              <div className="flex items-center justify-center space-x-6 text-white text-opacity-80">
                <div className="flex items-center space-x-2">
                  <i className="fas fa-map-marker-alt"></i>
                  <span>Location-based</span>
                </div>
                <div className="flex items-center space-x-2">
                  <i className="fas fa-filter"></i>
                  <span>Smart Filtering</span>
                </div>
                <div className="flex items-center space-x-2">
                  <i className="fas fa-star"></i>
                  <span>Personalized</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Preferences Form */}
      {currentState === "preferences" && (
        <div className="py-12">
          <PreferencesForm onComplete={handlePreferencesComplete} />
        </div>
      )}

      {/* Loading Screen */}
      {currentState === "loading" && (
        <RestaurantLoading onComplete={handleLoadingComplete} />
      )}

      {/* Spinning Section */}
      {currentState === "spinning" && (
        <div className="py-16 bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white min-h-screen flex items-center">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-4xl sm:text-5xl font-display font-bold mb-6">
              Ready to <span className="text-orange-400">Spin</span>?
            </h2>
            <p className="text-xl text-gray-300 mb-12 max-w-2xl mx-auto">
              Based on your preferences, we've found some amazing restaurants. Let the wheel decide your next culinary adventure!
            </p>
            
            <ModernSpinningWheel
              restaurants={restaurants}
              onSpinComplete={handleSpinComplete}
              isSpinning={isSpinning}
              onSpinStart={handleSpinStart}
            />
            
            <div className="mt-12 flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                variant="outline"
                onClick={handleEditPreferences}
                className="border-white text-white hover:bg-white hover:text-gray-900 px-6 py-3 text-base font-medium"
              >
                <i className="fas fa-sliders-h mr-2"></i>
                Change Preferences
              </Button>
              <Button
                variant="ghost"
                onClick={handleStartOver}
                className="text-gray-300 hover:text-white hover:bg-white/10 px-6 py-3 text-base font-medium"
              >
                <i className="fas fa-home mr-2"></i>
                Start Over
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Results Section */}
      {currentState === "results" && selectedRestaurant && preferences && (
        <div className="py-12">
          <RestaurantResults
            selectedRestaurant={selectedRestaurant}
            alternativeRestaurants={getAlternativeRestaurants()}
            preferences={preferences}
            onSpinAgain={handleSpinAgain}
            onEditPreferences={handleEditPreferences}
            onReturnHome={handleStartOver}
            onSpinComplete={handleSpinComplete}
          />
        </div>
      )}

      {/* Features Section (shown on hero) */}
      {currentState === "hero" && (
        <section className="py-20 bg-background">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
                Why Choose <span className="text-orange-600">Spin2Dine</span>?
              </h2>
              <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
                We combine the thrill of discovery with smart recommendations to make restaurant selection fun and effortless.
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              <div className="text-center group">
                <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-red-500 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300">
                  <i className="fas fa-magic text-white text-2xl"></i>
                </div>
                <h3 className="text-xl font-bold text-foreground mb-4">Gamified Discovery</h3>
                <p className="text-muted-foreground leading-relaxed">Turn the stress of choosing into an exciting game. Our spinning wheel makes restaurant selection fun and eliminates decision fatigue.</p>
              </div>

              <div className="text-center group">
                <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-500 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300">
                  <i className="fas fa-search-location text-white text-2xl"></i>
                </div>
                <h3 className="text-xl font-bold text-foreground mb-4">Smart Matching</h3>
                <p className="text-muted-foreground leading-relaxed">Our algorithm considers your location, cuisine preferences, budget, and dietary restrictions to find perfect matches tailored just for you.</p>
              </div>

              <div className="text-center group">
                <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-blue-500 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300">
                  <i className="fas fa-map-marked-alt text-white text-2xl"></i>
                </div>
                <h3 className="text-xl font-bold text-foreground mb-4">Local Focus</h3>
                <p className="text-muted-foreground leading-relaxed">Discover hidden gems and popular spots in your area. We prioritize quality local restaurants with real reviews and ratings.</p>
              </div>

              <div className="text-center group">
                <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300">
                  <i className="fas fa-filter text-white text-2xl"></i>
                </div>
                <h3 className="text-xl font-bold text-foreground mb-4">Dietary Friendly</h3>
                <p className="text-muted-foreground leading-relaxed">Filter by vegetarian, vegan, gluten-free, kosher, halal, and other dietary needs. Find restaurants that cater to your specific requirements.</p>
              </div>

              <div className="text-center group">
                <div className="w-16 h-16 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300">
                  <i className="fas fa-mobile-alt text-white text-2xl"></i>
                </div>
                <h3 className="text-xl font-bold text-foreground mb-4">Mobile Optimized</h3>
                <p className="text-muted-foreground leading-relaxed">Fully responsive design that works perfectly on all devices. Spin the wheel, get directions, and make reservations on the go.</p>
              </div>

              <div className="text-center group">
                <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300">
                  <i className="fas fa-history text-white text-2xl"></i>
                </div>
                <h3 className="text-xl font-bold text-foreground mb-4">Memory & Favorites</h3>
                <p className="text-muted-foreground leading-relaxed">Keep track of your dining history, save favorite restaurants, and never forget where you had that amazing meal.</p>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
