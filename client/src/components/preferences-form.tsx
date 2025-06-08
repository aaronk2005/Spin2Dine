import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { useGeolocation } from "@/hooks/use-geolocation";
import { useGooglePlaces } from "@/hooks/use-google-places";
import { soundEffects } from "@/lib/sound-effects";
import type { UserPreferences, CuisineOption, PriceOption, DietaryOption } from "@/types/restaurant";

interface PreferencesFormProps {
  onComplete: (preferences: UserPreferences) => void;
}

const cuisineOptions: CuisineOption[] = [
  { id: "italian", name: "Italian", emoji: "🍝", keywords: ["pasta", "pizza", "risotto"] },
  { id: "chinese", name: "Chinese", emoji: "🥡", keywords: ["stir-fry", "dim sum", "noodles"] },
  { id: "mexican", name: "Mexican", emoji: "🌮", keywords: ["tacos", "burritos", "enchiladas"] },
  { id: "indian", name: "Indian", emoji: "🍛", keywords: ["curry", "biryani", "tandoori"] },
  { id: "thai", name: "Thai", emoji: "🍜", keywords: ["pad thai", "curry", "tom yum"] },
  { id: "japanese", name: "Japanese", emoji: "🍣", keywords: ["sushi", "ramen", "tempura"] },
  { id: "american", name: "American", emoji: "🍔", keywords: ["burgers", "steaks", "bbq"] },
  { id: "mediterranean", name: "Mediterranean", emoji: "🫒", keywords: ["hummus", "falafel", "kebab"] },
];

const priceOptions: PriceOption[] = [
  {
    level: 1,
    symbol: "$",
    label: "Budget-Friendly",
    range: "$1-15 per person",
    description: "Fast casual, food trucks, cafes",
  },
  {
    level: 2,
    symbol: "$$",
    label: "Moderate",
    range: "$15-30 per person",
    description: "Casual dining, family restaurants",
  },
  {
    level: 3,
    symbol: "$$$",
    label: "Upscale",
    range: "$30-60 per person",
    description: "Fine dining, trendy restaurants",
  },
  {
    level: 4,
    symbol: "$$$$",
    label: "Fine Dining",
    range: "$60+ per person",
    description: "High-end establishments, michelin stars",
  },
];

const dietaryOptions: DietaryOption[] = [
  {
    id: "vegetarian",
    name: "Vegetarian",
    emoji: "🥕",
    description: "",
  },
  {
    id: "vegan",
    name: "Vegan",
    emoji: "🌱",
    description: "",
  },
  {
    id: "gluten-free",
    name: "Gluten-Free",
    emoji: "🌾",
    description: "",
  },
  {
    id: "kosher",
    name: "Kosher",
    emoji: "✡️",
    description: "",
  },
  {
    id: "halal",
    name: "Halal",
    emoji: "☪️",
    description: "",
  },
  {
    id: "dairy-free",
    name: "Dairy-Free",
    emoji: "🥛",
    description: "",
  },
  {
    id: "nut-free",
    name: "Nut-Free",
    emoji: "🥜",
    description: "",
  },
  {
    id: "keto",
    name: "Keto-Friendly",
    emoji: "🥑",
    description: "",
  },
];

export function PreferencesForm({ onComplete }: PreferencesFormProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const [preferences, setPreferences] = useState<UserPreferences>({
    location: "",
    radius: 5,
    cuisines: [],
    priceRanges: [2],
    dietaryRestrictions: [],
  });

  const { coordinates, loading: geoLoading, getCurrentLocation } = useGeolocation();
  const { geocodeAddress } = useGooglePlaces();

  const totalSteps = 4;
  const progress = (currentStep / totalSteps) * 100;

  const handleLocationChange = (value: string) => {
    setPreferences(prev => ({ ...prev, location: value }));
  };

  const handleUseCurrentLocation = async () => {
    soundEffects.playClickSound();
    getCurrentLocation();
  };

  const handleCuisineToggle = (cuisineId: string) => {
    soundEffects.playClickSound();
    setPreferences(prev => ({
      ...prev,
      cuisines: prev.cuisines.includes(cuisineId)
        ? prev.cuisines.filter(id => id !== cuisineId)
        : [...prev.cuisines, cuisineId],
    }));
  };

  const handlePriceToggle = (priceLevel: number) => {
    soundEffects.playClickSound();
    setPreferences(prev => ({
      ...prev,
      priceRanges: prev.priceRanges.includes(priceLevel)
        ? prev.priceRanges.filter(level => level !== priceLevel)
        : [...prev.priceRanges, priceLevel],
    }));
  };

  const handleDietaryToggle = (dietaryId: string) => {
    soundEffects.playClickSound();
    setPreferences(prev => ({
      ...prev,
      dietaryRestrictions: prev.dietaryRestrictions.includes(dietaryId)
        ? prev.dietaryRestrictions.filter(id => id !== dietaryId)
        : [...prev.dietaryRestrictions, dietaryId],
    }));
  };

  const nextStep = () => {
    soundEffects.playClickSound();
    setCurrentStep(prev => Math.min(prev + 1, totalSteps));
  };

  const prevStep = () => {
    soundEffects.playClickSound();
    setCurrentStep(prev => Math.max(prev - 1, 1));
  };

  const handleComplete = async () => {
    let finalPreferences = { ...preferences };

    if (coordinates && !preferences.location) {
      finalPreferences.coordinates = coordinates;
      finalPreferences.location = "Current Location";
    } else if (preferences.location && !finalPreferences.coordinates) {
      const coords = await geocodeAddress.mutateAsync(preferences.location);
      if (coords) {
        finalPreferences.coordinates = coords;
      }
    }

    onComplete(finalPreferences);
  };

  const getStepTitle = () => {
    switch (currentStep) {
      case 1: return "Where are you dining?";
      case 2: return "What cuisines do you enjoy?";
      case 3: return "What's your budget?";
      case 4: return "Any dietary restrictions?";
      default: return "";
    }
  };

  const canProceed = () => {
    switch (currentStep) {
      case 1: return preferences.location.trim() || coordinates;
      case 2: return true;
      case 3: return preferences.priceRanges.length > 0;
      case 4: return true;
      default: return true;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-red-50">
      <div className="max-w-4xl mx-auto p-6 pt-12">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-orange-500 to-red-600 rounded-3xl mb-6 shadow-2xl">
            <svg className="w-10 h-10 text-white" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
            </svg>
          </div>
          <h2 className="text-4xl md:text-5xl font-black text-gray-800 mb-4 leading-tight">
            Tell Us Your <span className="bg-gradient-to-r from-orange-500 to-red-600 bg-clip-text text-transparent">Preferences</span>
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Help us find the perfect restaurant for your taste and budget
          </p>
        </div>

        {/* Progress Bar */}
        <div className="mb-10">
          <div className="flex items-center justify-between text-sm text-gray-600 mb-3">
            <span className="font-medium">Step {currentStep} of {totalSteps}</span>
            <span className="font-medium">{Math.round(progress)}% Complete</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div 
              className="bg-gradient-to-r from-orange-500 to-red-600 h-3 rounded-full transition-all duration-500 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Form Steps */}
        <Card className="shadow-2xl bg-white/90 backdrop-blur-sm border border-orange-100">
          <CardHeader className="text-center bg-gradient-to-r from-orange-50 to-red-50 rounded-t-lg">
            <div className="w-20 h-20 bg-gradient-to-br from-orange-500 to-red-600 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-lg">
              <span className="text-3xl">{currentStep === 1 ? '📍' : currentStep === 2 ? '🍽️' : currentStep === 3 ? '💰' : '🥗'}</span>
            </div>
            <CardTitle className="text-3xl font-bold text-gray-800">{getStepTitle()}</CardTitle>
          </CardHeader>

          <CardContent className="p-8">
            {/* Step 1: Location */}
            {currentStep === 1 && (
              <div className="space-y-8">
                <div>
                  <Label htmlFor="location" className="text-lg font-semibold text-gray-700 mb-4 block">
                    Your Location
                  </Label>
                  <div className="space-y-4">
                    <Input
                      id="location"
                      value={preferences.location}
                      onChange={(e) => handleLocationChange(e.target.value)}
                      placeholder="Enter your address, city, or zip code"
                      className="text-lg py-4 px-6 border-2 border-orange-200 focus:border-orange-500 rounded-xl"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleUseCurrentLocation}
                      disabled={geoLoading}
                      className="w-full py-4 text-lg border-2 border-orange-200 hover:border-orange-500 hover:bg-orange-50"
                    >
                      📍 {geoLoading ? "Getting location..." : "Use my current location"}
                    </Button>
                    {coordinates && (
                      <Badge variant="secondary" className="text-sm bg-green-100 text-green-800">
                        ✓ Location detected
                      </Badge>
                    )}
                  </div>
                </div>

                <div>
                  <Label className="text-lg font-semibold text-gray-700 mb-4 block">
                    Search Radius: {preferences.radius} miles
                  </Label>
                  <Slider
                    value={[preferences.radius]}
                    onValueChange={(value) =>
                      setPreferences(prev => ({ ...prev, radius: value[0] }))
                    }
                    max={25}
                    min={1}
                    step={1}
                    className="w-full"
                  />
                  <div className="flex justify-between text-sm text-gray-500 mt-2">
                    <span>1 mile</span>
                    <span>25 miles</span>
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: Cuisines */}
            {currentStep === 2 && (
              <div className="space-y-8">
                <p className="text-lg text-gray-600 text-center">
                  Select all the cuisines you'd like to explore (or skip for all options)
                </p>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                  {cuisineOptions.map((cuisine) => (
                    <div
                      key={cuisine.id}
                      onClick={() => handleCuisineToggle(cuisine.id)}
                      className={`
                        border-3 rounded-2xl p-6 text-center cursor-pointer transition-all duration-200 hover:shadow-lg hover:scale-105
                        ${preferences.cuisines.includes(cuisine.id)
                          ? "border-orange-500 bg-orange-50 shadow-md"
                          : "border-gray-200 hover:border-orange-300 bg-white"
                        }
                      `}
                    >
                      <div className="text-4xl mb-3">{cuisine.emoji}</div>
                      <div className="font-semibold text-gray-900 text-lg">{cuisine.name}</div>
                    </div>
                  ))}
                </div>
                <div className="text-center">
                  <Button
                    variant="outline"
                    onClick={() => {
                      const allSelected = preferences.cuisines.length === cuisineOptions.length;
                      setPreferences(prev => ({
                        ...prev,
                        cuisines: allSelected ? [] : cuisineOptions.map(c => c.id),
                      }));
                    }}
                    className="border-2 border-orange-200 hover:border-orange-500 hover:bg-orange-50"
                  >
                    {preferences.cuisines.length === cuisineOptions.length ? "Clear All" : "Select All"}
                  </Button>
                </div>
              </div>
            )}

            {/* Step 3: Price Range */}
            {currentStep === 3 && (
              <div className="space-y-6">
                <p className="text-lg text-gray-600 text-center mb-8">
                  Select all price ranges you're comfortable with
                </p>
                {priceOptions.map((price) => (
                  <div
                    key={price.level}
                    onClick={() => handlePriceToggle(price.level)}
                    className={`
                      border-3 rounded-2xl p-8 cursor-pointer transition-all duration-200 hover:shadow-lg hover:scale-102
                      ${preferences.priceRanges.includes(price.level)
                        ? "border-orange-500 bg-orange-50 shadow-md"
                        : "border-gray-200 hover:border-orange-300 bg-white"
                      }
                    `}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-6">
                        <div className="text-3xl font-bold text-green-600">
                          {price.symbol}
                        </div>
                        <div>
                          <div className="font-bold text-gray-900 text-xl">
                            {price.label}
                          </div>
                          <div className="text-gray-600 text-lg">{price.range}</div>
                          <div className="text-sm text-gray-500">{price.description}</div>
                        </div>
                      </div>
                      {preferences.priceRanges.includes(price.level) && (
                        <div className="text-orange-500 text-2xl">✓</div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Step 4: Dietary Restrictions */}
            {currentStep === 4 && (
              <div className="space-y-8">
                <p className="text-lg text-gray-600 text-center">
                  Select any dietary preferences or restrictions (optional)
                </p>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                  {dietaryOptions.map((dietary) => (
                    <div
                      key={dietary.id}
                      onClick={() => handleDietaryToggle(dietary.id)}
                      className={`
                        border-3 rounded-2xl p-6 text-center cursor-pointer transition-all duration-200 hover:shadow-lg hover:scale-105
                        ${preferences.dietaryRestrictions.includes(dietary.id)
                          ? "border-orange-500 bg-orange-50 shadow-md"
                          : "border-gray-200 hover:border-orange-300 bg-white"
                        }
                      `}
                    >
                      <div className="text-3xl mb-3">{dietary.emoji}</div>
                      <div className="font-semibold text-gray-900 text-sm">
                        {dietary.name}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Navigation */}
            <div className="flex justify-between mt-12 pt-8 border-t-2 border-gray-100">
              <Button
                variant="ghost"
                onClick={prevStep}
                disabled={currentStep === 1}
                className={`text-lg py-4 px-8 ${currentStep === 1 ? "invisible" : ""}`}
              >
                ← Back
              </Button>

              <div className="flex gap-4">
                {currentStep < totalSteps ? (
                  <Button
                    onClick={nextStep}
                    disabled={!canProceed()}
                    className="bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700 text-white font-bold text-lg py-4 px-12 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
                  >
                    Continue →
                  </Button>
                ) : (
                  <Button
                    onClick={handleComplete}
                    disabled={!canProceed()}
                    className="bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700 text-white font-bold text-lg py-4 px-12 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
                  >
                    🎯 Find My Restaurants
                  </Button>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}