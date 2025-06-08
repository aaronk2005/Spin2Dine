import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { PreferencesForm } from "@/components/preferences-form";
import { RestaurantSpinningWheel } from "@/components/restaurant-spinning-wheel";
import { RestaurantResults } from "@/components/restaurant-results";
import { RestaurantLoading } from "@/components/restaurant-loading";
import { useGooglePlaces } from "@/hooks/use-google-places";
import { soundEffects } from "@/lib/sound-effects";
import type { Restaurant, UserPreferences } from "@/types/restaurant";

type AppState = "hero" | "preferences" | "loading" | "spinning" | "results" | "no-matches";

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
        setCurrentState("no-matches");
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

  const handleAdjustRequirements = () => {
    soundEffects.playClickSound();
    setCurrentState("preferences");
  };

  const getAlternativeRestaurants = (): Restaurant[] => {
    if (!selectedRestaurant) return [];
    return restaurants.filter(r => r.place_id !== selectedRestaurant.place_id);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      {currentState === "hero" && (
        <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-orange-50 via-white to-red-50">
          {/* Animated Background Pattern */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#f97316_1px,transparent_1px),linear-gradient(to_bottom,#f97316_1px,transparent_1px)] bg-[size:4rem_4rem] opacity-5" />
          
          {/* Floating Elements */}
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute -top-40 -right-32 w-80 h-80 bg-gradient-to-br from-orange-300/20 to-red-400/20 rounded-full blur-3xl animate-pulse" />
            <div className="absolute -bottom-40 -left-32 w-80 h-80 bg-gradient-to-br from-red-300/20 to-orange-400/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: "2s" }} />
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-br from-orange-200/10 to-red-200/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: "1s" }} />
          </div>

          {/* Main Content */}
          <div className="relative z-10 flex items-center justify-center min-h-screen">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
              
              {/* Logo/Brand */}
              <div className="mb-12">
                <div className="inline-flex items-center justify-center w-32 h-32 bg-gradient-to-br from-orange-500 to-red-600 rounded-3xl mb-8 shadow-2xl">
                  <svg className="w-16 h-16 text-white" fill="currentColor" viewBox="0 0 30 30">
                    {/* Left spoon (upside down - circular part at bottom) */}
                    <rect x="9" y="4" width="2" height="10" rx="1"/>
                    <ellipse cx="10" cy="18" rx="3" ry="5"/>
                    
                    {/* Right spoon (upside down - circular part at bottom) */}
                    <rect x="19" y="4" width="2" height="10" rx="1"/>
                    <ellipse cx="20" cy="18" rx="3" ry="5"/>
                    
                    {/* Smiley curve - positioned to not get cut off */}
                    <path d="M8 25 Q15 29 22 25" stroke="currentColor" strokeWidth="3" fill="none" strokeLinecap="round"/>
                  </svg>
                </div>
                <h1 className="text-7xl lg:text-9xl font-black bg-gradient-to-r from-gray-800 to-gray-900 bg-clip-text text-transparent leading-tight mb-6">
                  Spin2Dine
                </h1>
                <h2 className="text-3xl lg:text-5xl font-light text-gray-700 mb-6 leading-relaxed">
                  Where Every Meal is an
                  <span className="bg-gradient-to-r from-orange-500 to-red-600 bg-clip-text text-transparent font-bold"> Adventure</span>
                </h2>
                <p className="text-xl lg:text-2xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
                  Transform restaurant selection into an exciting game. Set your preferences, spin the wheel, and discover your next culinary destination.
                </p>
              </div>

              {/* Action Button */}
              <div className="mb-20">
                <Button 
                  onClick={handleStartExperience}
                  size="lg"
                  className="group relative bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700 text-white font-bold text-xl px-16 py-8 rounded-full shadow-2xl hover:shadow-orange-500/30 transform hover:scale-105 transition-all duration-300 border-0"
                >
                  <span className="relative z-10 flex items-center justify-center">
                    🎯 Start Your Adventure
                  </span>
                  <div className="absolute inset-0 bg-gradient-to-r from-orange-400 to-red-500 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                </Button>
              </div>

              {/* Features Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
                <div className="group bg-white/80 backdrop-blur-sm rounded-3xl p-10 border border-orange-100 hover:bg-white transition-all duration-300 hover:scale-105 shadow-lg hover:shadow-xl">
                  <div className="w-20 h-20 bg-gradient-to-br from-orange-500 to-red-600 rounded-3xl flex items-center justify-center mb-8 mx-auto">
                    <span className="text-3xl">🎯</span>
                  </div>
                  <h3 className="text-2xl font-bold text-gray-800 mb-6">Smart Preferences</h3>
                  <p className="text-gray-600 leading-relaxed text-lg">
                    AI-powered matching based on your cuisine preferences, dietary needs, and location.
                  </p>
                </div>
                
                <div className="group bg-white/80 backdrop-blur-sm rounded-3xl p-10 border border-orange-100 hover:bg-white transition-all duration-300 hover:scale-105 shadow-lg hover:shadow-xl">
                  <div className="w-20 h-20 bg-gradient-to-br from-orange-500 to-red-600 rounded-3xl flex items-center justify-center mb-8 mx-auto">
                    <span className="text-3xl">🎪</span>
                  </div>
                  <h3 className="text-2xl font-bold text-gray-800 mb-6">Interactive Spinning</h3>
                  <p className="text-gray-600 leading-relaxed text-lg">
                    Gamified restaurant selection with beautiful animations and sound effects.
                  </p>
                </div>
                
                <div className="group bg-white/80 backdrop-blur-sm rounded-3xl p-10 border border-orange-100 hover:bg-white transition-all duration-300 hover:scale-105 shadow-lg hover:shadow-xl">
                  <div className="w-20 h-20 bg-gradient-to-br from-orange-500 to-red-600 rounded-3xl flex items-center justify-center mb-8 mx-auto">
                    <span className="text-3xl">🗺️</span>
                  </div>
                  <h3 className="text-2xl font-bold text-gray-800 mb-6">Real Restaurants</h3>
                  <p className="text-gray-600 leading-relaxed text-lg">
                    Authentic venues from Google Places with photos, ratings, and directions.
                  </p>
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
        <div className="py-16 bg-gradient-to-br from-orange-50 via-white to-red-50 min-h-screen flex items-center">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-4xl sm:text-5xl font-black mb-6 bg-gradient-to-r from-gray-800 to-gray-900 bg-clip-text text-transparent">
              Ready to <span className="bg-gradient-to-r from-orange-500 to-red-600 bg-clip-text text-transparent">Spin</span>?
            </h2>
            <p className="text-xl text-gray-600 mb-12 max-w-2xl mx-auto">
              Based on your preferences, we've found some amazing restaurants. Let the wheel decide your next culinary adventure!
            </p>
            
            <RestaurantSpinningWheel
              restaurants={restaurants}
              onSpinComplete={handleSpinComplete}
              isSpinning={isSpinning}
              onSpinStart={handleSpinStart}
            />
            
            <div className="mt-12 flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                variant="outline"
                onClick={handleEditPreferences}
                className="border-orange-500 text-orange-600 hover:bg-orange-500 hover:text-white px-6 py-3 text-base font-medium"
              >
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4"/>
                </svg>
                Change Preferences
              </Button>
              <Button
                variant="ghost"
                onClick={handleStartOver}
                className="text-gray-600 hover:bg-gray-100 px-6 py-3 text-base font-medium"
              >
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/>
                </svg>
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
                  <i className="fas fa-utensils text-white text-2xl"></i>
                </div>
                <h3 className="text-xl font-bold text-foreground mb-4">Quality Focused</h3>
                <p className="text-muted-foreground leading-relaxed">Discover highly-rated restaurants with verified reviews and ratings. We prioritize quality establishments to ensure memorable dining experiences.</p>
              </div>

              <div className="text-center group">
                <div className="w-16 h-16 bg-gradient-to-br from-teal-500 to-cyan-500 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300">
                  <i className="fas fa-clock text-white text-2xl"></i>
                </div>
                <h3 className="text-xl font-bold text-foreground mb-4">Instant Results</h3>
                <p className="text-muted-foreground leading-relaxed">Get personalized restaurant recommendations in seconds. No more endless scrolling through reviews or decision paralysis.</p>
              </div>


            </div>
          </div>
        </section>
        
        {/* How It Works Section */}
        <section className="py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-4xl lg:text-5xl font-black text-gray-800 mb-6">
                How It Works
              </h2>
              <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                Three simple steps to discover your next favorite restaurant
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-12">
              <div className="text-center">
                <div className="w-20 h-20 bg-gradient-to-br from-orange-500 to-red-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-xl">
                  <span className="text-white text-2xl font-bold">1</span>
                </div>
                <h3 className="text-2xl font-bold text-gray-800 mb-4">Set Your Preferences</h3>
                <p className="text-gray-600 leading-relaxed">
                  Tell us your location, cuisine preferences, budget, and any dietary restrictions. The more details you provide, the better we can match you.
                </p>
              </div>

              <div className="text-center">
                <div className="w-20 h-20 bg-gradient-to-br from-orange-500 to-red-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-xl">
                  <span className="text-white text-2xl font-bold">2</span>
                </div>
                <h3 className="text-2xl font-bold text-gray-800 mb-4">Spin the Wheel</h3>
                <p className="text-gray-600 leading-relaxed">
                  Watch as our AI-powered wheel loads with personalized restaurant recommendations, then spin to let fate decide your dining destination.
                </p>
              </div>

              <div className="text-center">
                <div className="w-20 h-20 bg-gradient-to-br from-orange-500 to-red-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-xl">
                  <span className="text-white text-2xl font-bold">3</span>
                </div>
                <h3 className="text-2xl font-bold text-gray-800 mb-4">Enjoy Your Meal</h3>
                <p className="text-gray-600 leading-relaxed">
                  Get directions, view photos, check hours, and make reservations. Don't like the result? Spin again for more options.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Stats Section */}
        <section className="py-20 bg-gradient-to-r from-orange-500 to-red-600 text-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid md:grid-cols-4 gap-8 text-center">
              <div>
                <div className="text-4xl font-bold mb-2">50K+</div>
                <div className="text-orange-100">Restaurants</div>
              </div>
              <div>
                <div className="text-4xl font-bold mb-2">100+</div>
                <div className="text-orange-100">Cities</div>
              </div>
              <div>
                <div className="text-4xl font-bold mb-2">25+</div>
                <div className="text-orange-100">Cuisine Types</div>
              </div>
              <div>
                <div className="text-4xl font-bold mb-2">1M+</div>
                <div className="text-orange-100">Happy Diners</div>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 bg-gray-50">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-4xl lg:text-5xl font-black text-gray-800 mb-6">
              Ready to Discover Your Next Great Meal?
            </h2>
            <p className="text-xl text-gray-600 mb-10">
              Join thousands of food lovers who've made dining decisions fun and effortless
            </p>
            <Button 
              onClick={handleStartExperience}
              size="lg"
              className="bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700 text-white font-bold text-xl px-16 py-8 rounded-full shadow-2xl hover:shadow-orange-500/30 transform hover:scale-105 transition-all duration-300"
            >
              Start Spinning Now
            </Button>
          </div>
        </section>
      )}

      {/* No Matches Found Section */}
      {currentState === "no-matches" && (
        <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-red-50 flex items-center justify-center p-4">
          <div className="max-w-md mx-auto text-center">
            <div className="w-24 h-24 bg-gradient-to-br from-orange-500 to-red-600 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-xl">
              <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 12h6m-6-4h6m2 5.291A7.962 7.962 0 0112 15c-2.34 0-4.29-1.009-5.824-2.562M15 6.306a7.962 7.962 0 00-6 0m6 0V3a1 1 0 00-1-1H10a1 1 0 00-1 1v3.306" />
              </svg>
            </div>
            
            <h2 className="text-3xl font-bold text-gray-800 mb-4">
              No Matches Found
            </h2>
            
            <p className="text-lg text-gray-600 mb-8 leading-relaxed">
              We couldn't find any restaurants matching your current preferences. Try adjusting your requirements to discover more dining options.
            </p>
            
            <div className="space-y-4">
              <Button 
                onClick={handleAdjustRequirements}
                size="lg"
                className="w-full bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700 text-white font-bold text-lg px-8 py-6 rounded-xl shadow-xl hover:shadow-orange-500/30 transform hover:scale-105 transition-all duration-300"
              >
                Adjust Requirements
              </Button>
              
              <Button 
                onClick={handleStartOver}
                variant="outline"
                size="lg"
                className="w-full border-2 border-orange-200 text-orange-600 hover:bg-orange-50 font-semibold text-lg px-8 py-6 rounded-xl transition-all duration-300"
              >
                Start Over
              </Button>
            </div>
            
            <div className="mt-8 p-6 bg-orange-50 rounded-xl border border-orange-100">
              <h3 className="font-semibold text-orange-800 mb-2">Try expanding your search by:</h3>
              <ul className="text-sm text-orange-700 space-y-1">
                <li>• Increasing your distance radius</li>
                <li>• Selecting additional cuisine types</li>
                <li>• Adjusting your price range</li>
                <li>• Reducing dietary restrictions</li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
