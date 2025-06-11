import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/ui/logo";
import { PageHeader } from "@/components/ui/page-header";
import { TechCard } from "@/components/ui/tech-card";
import { PreferencesForm } from "@/components/preferences-form";
import { HighTechWheel } from "@/components/high-tech-wheel";
import { CanvasSpinningWheel } from "@/components/canvas-spinning-wheel";
import { RestaurantResults } from "@/components/restaurant-results";
import { RestaurantLoading } from "@/components/restaurant-loading";
import { useGooglePlaces } from "@/hooks/use-google-places";
import { Sparkles, Zap, MapPin, Star } from "lucide-react";

import type { Restaurant, UserPreferences, AppState } from "@/types/restaurant";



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
    setCurrentState("loading");
    
    // Start loading restaurants immediately
    loadRestaurants(cuisine);
  };

  const loadRestaurants = async (cuisine: string) => {
    if (!preferences) {
      setCurrentState("no-matches");
      return;
    }
    
    try {
      // Enhanced preference mapping with explicit cuisine type
      const updatedPreferences: UserPreferences = {
        ...preferences,
        cuisines: [cuisine],
        cuisineType: cuisine
      };
      
      // Search for restaurants with enhanced error handling
      const foundRestaurants = await searchRestaurants.mutateAsync(updatedPreferences);
      
      // Enhanced validation
      if (!foundRestaurants || foundRestaurants.length === 0) {
        setCurrentState("no-matches");
        return;
      }
      
      // Enhanced cuisine matching with comprehensive keyword checking
      const matchingRestaurants = foundRestaurants.filter(restaurant => {
        const restaurantText = restaurant.name.toLowerCase();
        const restaurantTypes = restaurant.types?.join(' ').toLowerCase() || '';
        const fullText = `${restaurantText} ${restaurantTypes}`;
        
        const cuisineKeywords = {
          'italian': ['pizza', 'pasta', 'trattoria', 'pizzeria', 'italian', 'ristorante', 'osteria', 'capocaccia', 'mercatto', 'diplomatico', 'paisano', 'scaddabush', 'fusaro'],
          'chinese': ['chinese', 'dim sum', 'noodles', 'wonton', 'congee', 'wok', 'szechuan', 'cantonese', 'mandarin', 'dragon', 'pearl'],
          'mexican': ['taco', 'burrito', 'mexican', 'quesadilla', 'nachos', 'salsa', 'cantina', 'casa', 'el', 'la'],
          'japanese': ['sushi', 'ramen', 'japanese', 'tempura', 'yakitori', 'teriyaki', 'bento', 'miso', 'katsu'],
          'indian': ['curry', 'indian', 'tandoori', 'biryani', 'naan', 'masala', 'tikka', 'samosa', 'dal'],
          'thai': ['thai', 'pad thai', 'curry', 'tom yum', 'basil', 'lemongrass'],
          'french': ['bistro', 'french', 'croissant', 'baguette', 'cafe', 'brasserie', 'chez'],
          'american': ['burger', 'steakhouse', 'diner', 'bbq', 'grill', 'wings', 'fries', 'american', 'bar', 'pub', 'sports', 'classic', 'comfort', 'southern', 'western', 'homestyle', 'tavern', 'gladiator', 'restaurant', 'food'],
          'korean': ['korean', 'bbq', 'kimchi', 'bulgogi'],
          'vietnamese': ['pho', 'vietnamese', 'banh mi'],
          'greek': ['greek', 'gyro', 'souvlaki', 'mediterranean'],
          'spanish': ['tapas', 'paella', 'spanish'],
          'lebanese': ['lebanese', 'shawarma', 'hummus', 'falafel'],
          'turkish': ['turkish', 'kebab', 'doner']
        };
        
        const keywords = cuisineKeywords[cuisine as keyof typeof cuisineKeywords] || [cuisine];
        const hasKeyword = keywords.some(keyword => fullText.includes(keyword));
        
        return hasKeyword;
      });
      
      // Increase restaurant variety - use up to 12 restaurants
      const finalRestaurants = matchingRestaurants.length >= 3 ? matchingRestaurants.slice(0, 12) : foundRestaurants.slice(0, 12);
      
      setRestaurants(finalRestaurants);
      
      // Show popup for minimum 3 seconds, then move to restaurant wheel when ready
      setTimeout(() => {
        setCurrentState("restaurant-spinning");
      }, 3000);
    } catch (error) {
      setCurrentState("no-matches");
    }
  };

  const handleSpinStart = () => {
    setIsSpinning(true);
  };

  const handleSpinComplete = async (restaurant: Restaurant) => {
    // Immediately set the selected restaurant and transition to results
    setSelectedRestaurant(restaurant);
    setIsSpinning(false);
    setCurrentState("results");

    // Save spin history asynchronously without blocking UI
    try {
      await saveSpinHistory.mutateAsync({
        userId: 1,
        selectedRestaurant: restaurant,
        preferences: preferences!,
      });
    } catch (error) {
      console.error("Error saving spin history:", error);
    }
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
    // Go directly to restaurant wheel instead of cuisine selection
    setCurrentState("restaurant-spinning");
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
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50 tech-grid safe-area-inset">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-12 sm:pt-16 pb-16 sm:pb-20">
          {/* Floating Header */}
          <div className="text-center mb-20">
            <div className="flex justify-center mb-8 animate-float">
              <Logo size="2xl" showText={true} variant="glow" className="scale-150" />
            </div>
            
            <p className="text-lg sm:text-xl md:text-2xl lg:text-3xl text-slate-600 mb-8 sm:mb-12 max-w-4xl mx-auto leading-relaxed font-light px-4">
              AI-powered restaurant discovery meets the thrill of chance
            </p>
            
            {/* Tech feature badges */}
            <div className="mb-12 sm:mb-16 flex flex-col sm:flex-row flex-wrap justify-center gap-3 sm:gap-6 px-4">
              <TechCard variant="glass" className="px-4 sm:px-6 py-3 sm:py-4 w-full sm:w-auto">
                <div className="flex items-center justify-center sm:justify-start gap-3">
                  <Sparkles className="w-5 h-5 sm:w-6 sm:h-6 text-orange-500" />
                  <span className="text-slate-700 font-semibold text-sm sm:text-base">AI-Powered Matching</span>
                </div>
              </TechCard>
              <TechCard variant="glass" className="px-4 sm:px-6 py-3 sm:py-4 w-full sm:w-auto">
                <div className="flex items-center justify-center sm:justify-start gap-3">
                  <Zap className="w-5 h-5 sm:w-6 sm:h-6 text-blue-500" />
                  <span className="text-slate-700 font-semibold text-sm sm:text-base">Instant Results</span>
                </div>
              </TechCard>
              <TechCard variant="glass" className="px-4 sm:px-6 py-3 sm:py-4 w-full sm:w-auto">
                <div className="flex items-center justify-center sm:justify-start gap-3">
                  <Star className="w-5 h-5 sm:w-6 sm:h-6 text-yellow-500" />
                  <span className="text-slate-700 font-semibold text-sm sm:text-base">Verified Reviews</span>
                </div>
              </TechCard>
            </div>
            
            <Button
              onClick={handleStartExperience}
              className="group relative overflow-hidden bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700 text-white px-8 sm:px-12 lg:px-16 py-4 sm:py-6 lg:py-8 text-lg sm:text-xl lg:text-2xl font-bold rounded-2xl sm:rounded-3xl shadow-2xl transform hover:scale-105 transition-all duration-300 mb-6 touch-manipulation"
            >
              <div className="absolute inset-0 shimmer" />
              <span className="relative z-10 flex items-center gap-2 sm:gap-3">
                <Sparkles className="w-5 h-5 sm:w-6 sm:h-6" />
                <span className="hidden xs:inline">Launch Discovery</span>
                <span className="xs:hidden">Start</span>
                <Zap className="w-5 h-5 sm:w-6 sm:h-6 group-hover:animate-pulse" />
              </span>
            </Button>
            
            <div className="flex items-center justify-center gap-2 text-slate-500 font-mono text-sm">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              <span>50,000+ restaurants analyzed</span>
            </div>
          </div>

          {/* Enhanced Features Section */}
          <div className="max-w-6xl mx-auto mb-20">
            <h2 className="text-4xl md:text-5xl font-bold text-center text-slate-800 mb-16">
              Why Choose <span className="bg-gradient-to-r from-orange-500 to-red-600 bg-clip-text text-transparent">Spin2Dine</span>
            </h2>
            
            <div className="grid md:grid-cols-3 gap-10">
              <TechCard variant="gradient" glow={true} className="p-10">
                <div className="text-center">
                  <div className="w-20 h-20 bg-gradient-to-br from-purple-500 to-blue-600 rounded-3xl flex items-center justify-center mx-auto mb-8 text-white text-4xl shadow-2xl">
                    🎰
                  </div>
                  <h3 className="text-2xl font-bold text-slate-800 mb-6">Interactive Gaming</h3>
                  <p className="text-slate-600 leading-relaxed">Experience the thrill of a game show with professional spinning wheels and dramatic reveal animations</p>
                </div>
              </TechCard>
              
              <TechCard variant="gradient" glow={true} className="p-10">
                <div className="text-center">
                  <div className="w-20 h-20 bg-gradient-to-br from-green-500 to-teal-600 rounded-3xl flex items-center justify-center mx-auto mb-8 text-white text-4xl shadow-2xl">
                    🧠
                  </div>
                  <h3 className="text-2xl font-bold text-slate-800 mb-6">AI Intelligence</h3>
                  <p className="text-slate-600 leading-relaxed">Advanced algorithms analyze your preferences, dietary needs, and location for perfect matches</p>
                </div>
              </TechCard>
              
              <TechCard variant="gradient" glow={true} className="p-10">
                <div className="text-center">
                  <div className="w-20 h-20 bg-gradient-to-br from-red-500 to-pink-600 rounded-3xl flex items-center justify-center mx-auto mb-8 text-white text-4xl shadow-2xl">
                    📍
                  </div>
                  <h3 className="text-2xl font-bold text-slate-800 mb-6">Real-Time Data</h3>
                  <p className="text-slate-600 leading-relaxed">Live restaurant information with current hours, ratings, photos, and instant navigation</p>
                </div>
              </TechCard>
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

  // Loading State - wait until restaurants are loaded
  if (currentState === "loading") {
    return (
      <RestaurantLoading 
        onComplete={() => {
          // Only advance if we have restaurants loaded
          if (restaurants && restaurants.length > 0) {
            setCurrentState("restaurant-spinning");
          }
        }}
      />
    );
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
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50 tech-grid">
        <div className="max-w-6xl mx-auto px-6 pt-16">
          {/* Enhanced Header */}
          <div className="text-center mb-16">
            <div className="flex justify-center mb-8 animate-float">
              <Logo size="xl" showText={false} variant="glow" />
            </div>
            
            <TechCard variant="glass" className="inline-block px-8 py-4 mb-8">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 bg-orange-500 rounded-full animate-pulse" />
                <span className="text-slate-700 font-mono text-sm">STEP 1 OF 2</span>
                <div className="w-3 h-3 bg-orange-500 rounded-full animate-pulse" />
              </div>
            </TechCard>
            
            <h1 className="text-5xl md:text-6xl font-black text-slate-800 mb-6 leading-tight tracking-tight">
              Choose Your <span className="bg-gradient-to-r from-orange-500 to-red-600 bg-clip-text text-transparent drop-shadow-sm">Cuisine</span>
            </h1>
            
            <p className="text-xl text-slate-600 mb-16 max-w-3xl mx-auto leading-relaxed">
              The algorithm will analyze thousands of restaurants to find perfect matches for your selected cuisine type
            </p>
            
            <CanvasSpinningWheel
              restaurants={cuisineWheelItems}
              onSpinComplete={handleCuisineSelected}
              isSpinning={isSpinning}
              onSpinStart={handleSpinStart}
              title="Select Your Cuisine"
              subtitle="AI will analyze thousands of restaurants to find perfect matches"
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

  // Simplified Cuisine Selected Popup with Food Animation
  if (currentState === "cuisine-selected") {
    const cuisineEmoji = cuisineOptions.find(c => c.id === selectedCuisine)?.emoji || "🍽️";
    const cuisineName = selectedCuisine ? selectedCuisine.charAt(0).toUpperCase() + selectedCuisine.slice(1) : "Cuisine";
    
    const foodEmojis = ['🍕', '🍔', '🍜', '🍣', '🥗', '🍝', '🌮', '🍲', '🥘', '🍱', '🥙', '🌯', '🍛', '🥟', '🍳', '🍰', '🧁', '🍪', '🥐', '🥞', '🧇', '🍗', '🍖', '🥓', '🌭', '🥪', '🥨', '🧀', '🥚', '🍤', '🦐', '🦞', '🦀', '🐟', '🥑', '🍅', '🥒', '🌶️', '🫒', '🥕', '🌽', '🥦', '🥬', '🫑', '🍄', '🧄', '🧅', '🍓', '🫐', '🍇', '🍈', '🍉', '🍊', '🍋', '🍌', '🥭', '🍍', '🥝', '🍑', '🍒', '🥥', '🌰', '🥜'];
    
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50 flex items-center justify-center relative overflow-hidden">
        {/* Animated Food Background */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {Array.from({ length: 50 }, (_, index) => {
            const emoji = foodEmojis[Math.floor(Math.random() * foodEmojis.length)];
            return (
              <div
                key={index}
                className="absolute text-2xl opacity-20 animate-float-random"
                style={{
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 100}%`,
                  animationDelay: `${Math.random() * 5}s`,
                  animationDuration: `${3 + Math.random() * 4}s`
                }}
              >
                {emoji}
              </div>
            );
          })}
        </div>
        
        <div className="text-center relative z-10">
          <TechCard variant="gradient" className="p-12 max-w-xl mx-auto">
            <div className="space-y-6">
              <div className="flex justify-center items-center">
                <div className="relative w-40 h-40 flex items-center justify-center">
                  {/* Outer rotating ring */}
                  <div className="absolute inset-0 rounded-full border-4 border-blue-300 opacity-30 animate-spin-slow"></div>
                  {/* Inner rotating ring - opposite direction */}
                  <div className="absolute inset-2 rounded-full border-2 border-purple-300 opacity-40 animate-spin" style={{animationDirection: 'reverse', animationDuration: '4s'}}></div>
                  {/* Center emoji with perfect centering */}
                  <div className="absolute inset-0 flex items-center justify-center z-10">
                    <div className="text-8xl animate-bounce filter drop-shadow-lg leading-none" style={{lineHeight: '1', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                      {cuisineEmoji}
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="space-y-3">
                <h2 className="text-4xl font-bold text-slate-800">
                  Perfect Choice!
                </h2>
                <div className="text-2xl font-semibold">
                  You landed on <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">{cuisineName}</span>!
                </div>
              </div>
              
              <div className="space-y-4">
                <p className="text-lg text-slate-600">
                  Finding the best restaurants for you...
                </p>
                
                {/* Simple Progress Bar */}
                <div className="w-full bg-slate-200 rounded-full h-3">
                  <div className="bg-gradient-to-r from-blue-500 to-purple-600 h-3 rounded-full animate-pulse" style={{ width: '60%' }}></div>
                </div>
              </div>
            </div>
          </TechCard>
        </div>
      </div>
    );
  }



  // Restaurant Spinning Wheel
  if (currentState === "restaurant-spinning") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50 tech-grid">
        <div className="max-w-6xl mx-auto px-6 pt-16">
          {/* Enhanced Header */}
          <div className="text-center mb-16">
            <div className="flex justify-center mb-8 animate-float">
              <Logo size="xl" showText={true} variant="glow" />
            </div>
            
            <TechCard variant="glass" className="inline-block px-8 py-4 mb-8">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse" />
                <span className="text-slate-700 font-mono text-sm">STEP 2 OF 2</span>
                <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse" />
              </div>
            </TechCard>
            
            {selectedCuisine && (
              <TechCard variant="gradient" className="inline-block px-6 py-3 mb-8">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">{cuisineOptions.find(c => c.name.toLowerCase() === selectedCuisine?.toLowerCase())?.emoji || '🍽️'}</span>
                  <span className="text-slate-700 font-semibold">{selectedCuisine.charAt(0).toUpperCase() + selectedCuisine.slice(1)} Selected</span>
                </div>
              </TechCard>
            )}
            
            <h1 className="text-5xl md:text-6xl font-bold text-slate-800 mb-6 leading-tight">
              Your Perfect <span className="bg-gradient-to-r from-orange-500 to-red-600 bg-clip-text text-transparent">Match</span>
            </h1>
            
            <p className="text-xl text-slate-600 mb-16 max-w-3xl mx-auto leading-relaxed">
              AI has analyzed {restaurants.length} {selectedCuisine} restaurants based on your preferences
            </p>
            
            <CanvasSpinningWheel
              restaurants={restaurants}
              onSpinComplete={handleSpinComplete}
              isSpinning={isSpinning}
              onSpinStart={handleSpinStart}
              title={`${selectedCuisine?.charAt(0).toUpperCase()}${selectedCuisine?.slice(1)} Restaurants`}
              subtitle={`Discover the perfect ${selectedCuisine} dining experience`}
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
  if (currentState === "results") {
    if (!selectedRestaurant || !preferences) {
      return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50 tech-grid flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-slate-600">Loading your restaurant...</p>
          </div>
        </div>
      );
    }

    return (
      <RestaurantResults
        selectedRestaurant={selectedRestaurant}
        alternativeRestaurants={restaurants.filter(r => r.place_id !== selectedRestaurant.place_id).slice(0, 5)}
        preferences={preferences}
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
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50 tech-grid flex items-center justify-center">
        <div className="max-w-lg mx-auto text-center p-8">
          <TechCard variant="glass" className="p-12">
            <div className="flex justify-center mb-8">
              <Logo size="xl" showText={false} variant="glow" />
            </div>
            
            <h2 className="text-3xl font-bold text-slate-800 mb-6">Search Results Limited</h2>
            <p className="text-slate-600 mb-8 leading-relaxed">
              We found very few {selectedCuisine} restaurants matching your exact preferences. Try adjusting your price range or location radius for more options.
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
          </TechCard>
        </div>
      </div>
    );
  }

  return null;
}