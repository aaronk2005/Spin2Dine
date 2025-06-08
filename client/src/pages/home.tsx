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
        <>
          <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
            {/* Animated Background Grid */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_110%)]" />
            
            {/* Floating Elements */}
            <div className="absolute inset-0 overflow-hidden">
              <div className="absolute -top-40 -right-32 w-80 h-80 bg-gradient-to-br from-orange-400/20 to-red-400/20 rounded-full blur-3xl animate-pulse" />
              <div className="absolute -bottom-40 -left-32 w-80 h-80 bg-gradient-to-br from-purple-400/20 to-pink-400/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: "2s" }} />
              <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-br from-blue-400/10 to-cyan-400/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: "1s" }} />
            </div>

            {/* Main Content */}
            <div className="relative z-10 flex items-center justify-center min-h-screen">
              <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                
                {/* Logo/Brand */}
                <div className="mb-8">
                  <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-orange-500 to-red-600 rounded-2xl mb-6 shadow-2xl">
                    <svg className="w-10 h-10 text-white" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                    </svg>
                  </div>
                  <h1 className="text-6xl lg:text-8xl font-black bg-gradient-to-r from-white via-gray-100 to-gray-300 bg-clip-text text-transparent leading-tight">
                    Spin2Dine
                  </h1>
                </div>

                {/* Tagline */}
                <div className="mb-12">
                  <h2 className="text-2xl lg:text-4xl font-light text-gray-300 mb-4 leading-relaxed">
                    Where Every Meal is an
                    <span className="bg-gradient-to-r from-orange-400 to-red-500 bg-clip-text text-transparent font-semibold"> Adventure</span>
                  </h2>
                  <p className="text-lg lg:text-xl text-gray-400 max-w-2xl mx-auto leading-relaxed">
                    Transform restaurant selection into an exciting game. Set your preferences, spin the wheel, and discover your next culinary destination.
                  </p>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-6 justify-center mb-16">
                  <Button 
                    onClick={handleStartExperience}
                    size="lg"
                    className="group relative bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700 text-white font-semibold text-lg px-12 py-6 rounded-2xl shadow-2xl hover:shadow-orange-500/25 transform hover:scale-105 transition-all duration-300 border-0"
                  >
                    <span className="relative z-10 flex items-center justify-center">
                      🎯 Start Your Adventure
                    </span>
                    <div className="absolute inset-0 bg-gradient-to-r from-orange-400 to-red-500 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  </Button>
                  <Button 
                    variant="outline"
                    size="lg"
                    className="group bg-white/10 backdrop-blur-sm border-white/20 text-white hover:bg-white/20 font-medium text-lg px-12 py-6 rounded-2xl shadow-xl transition-all duration-300"
                  >
                    <span className="flex items-center justify-center">
                      🎲 How It Works
                    </span>
                  </Button>
                </div>

                {/* Features Preview */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
                  <div className="group bg-white/5 backdrop-blur-sm rounded-3xl p-8 border border-white/10 hover:bg-white/10 transition-all duration-300 hover:scale-105">
                    <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-2xl flex items-center justify-center mb-6 mx-auto">
                      <span className="text-2xl">🎯</span>
                    </div>
                    <h3 className="text-xl font-semibold text-white mb-4">Smart Preferences</h3>
                    <p className="text-gray-400 leading-relaxed">
                      AI-powered matching based on your cuisine preferences, dietary needs, and location.
                    </p>
                  </div>
                  
                  <div className="group bg-white/5 backdrop-blur-sm rounded-3xl p-8 border border-white/10 hover:bg-white/10 transition-all duration-300 hover:scale-105">
                    <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center mb-6 mx-auto">
                      <span className="text-2xl">🎪</span>
                    </div>
                    <h3 className="text-xl font-semibold text-white mb-4">Interactive Spinning</h3>
                    <p className="text-gray-400 leading-relaxed">
                      Gamified restaurant selection with beautiful animations and sound effects.
                    </p>
                  </div>
                  
                  <div className="group bg-white/5 backdrop-blur-sm rounded-3xl p-8 border border-white/10 hover:bg-white/10 transition-all duration-300 hover:scale-105">
                    <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-emerald-500 rounded-2xl flex items-center justify-center mb-6 mx-auto">
                      <span className="text-2xl">🗺️</span>
                    </div>
                    <h3 className="text-xl font-semibold text-white mb-4">Real Restaurants</h3>
                    <p className="text-gray-400 leading-relaxed">
                      Authentic venues from Google Places with photos, ratings, and directions.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Scroll Indicator */}
            <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
              <div className="w-8 h-12 border-2 border-white/30 rounded-full flex justify-center">
                <div className="w-1 h-3 bg-white/50 rounded-full mt-2 animate-pulse" />
              </div>
            </div>
          </div>

          {/* Stats Section */}
          <div className="bg-slate-900 py-20">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center mb-16">
                <h2 className="text-4xl font-bold text-white mb-4">
                  Trusted by Food Explorers
                </h2>
                <p className="text-xl text-gray-400">
                  Join thousands who've discovered their new favorite restaurants
                </p>
              </div>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                <div className="text-center">
                  <div className="text-4xl font-bold bg-gradient-to-r from-orange-400 to-red-500 bg-clip-text text-transparent mb-2">
                    50K+
                  </div>
                  <div className="text-gray-400">Restaurants Discovered</div>
                </div>
                <div className="text-center">
                  <div className="text-4xl font-bold bg-gradient-to-r from-blue-400 to-cyan-500 bg-clip-text text-transparent mb-2">
                    25K+
                  </div>
                  <div className="text-gray-400">Happy Diners</div>
                </div>
                <div className="text-center">
                  <div className="text-4xl font-bold bg-gradient-to-r from-purple-400 to-pink-500 bg-clip-text text-transparent mb-2">
                    100+
                  </div>
                  <div className="text-gray-400">Cities Covered</div>
                </div>
                <div className="text-center">
                  <div className="text-4xl font-bold bg-gradient-to-r from-green-400 to-emerald-500 bg-clip-text text-transparent mb-2">
                    4.9★
                  </div>
                  <div className="text-gray-400">User Rating</div>
                </div>
              </div>
            </div>
          </div>
        </>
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
