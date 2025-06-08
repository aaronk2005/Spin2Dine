import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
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
    description: "No meat, but may include dairy and eggs",
  },
  {
    id: "vegan",
    name: "Vegan",
    emoji: "🌱",
    description: "No animal products whatsoever",
  },
  {
    id: "gluten-free",
    name: "Gluten-Free",
    emoji: "🌾",
    description: "No wheat, barley, rye, or gluten",
  },
  {
    id: "kosher",
    name: "Kosher",
    emoji: "✡️",
    description: "Adheres to Jewish dietary laws",
  },
  {
    id: "halal",
    name: "Halal",
    emoji: "☪️",
    description: "Adheres to Islamic dietary laws",
  },
  {
    id: "dairy-free",
    name: "Dairy-Free",
    emoji: "🥛",
    description: "No milk, cheese, or dairy products",
  },
  {
    id: "nut-free",
    name: "Nut-Free",
    emoji: "🥜",
    description: "No tree nuts or peanuts",
  },
  {
    id: "keto",
    name: "Keto-Friendly",
    emoji: "🥑",
    description: "Low-carb, high-fat options",
  },
];

export function PreferencesForm({ onComplete }: PreferencesFormProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const [preferences, setPreferences] = useState<UserPreferences>({
    location: "",
    radius: 5,
    cuisines: [],
    priceRanges: [2], // Default to moderate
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

    // If user used current location, use those coordinates
    if (coordinates && !preferences.location) {
      finalPreferences.coordinates = coordinates;
      finalPreferences.location = "Current Location";
    } else if (preferences.location && !finalPreferences.coordinates) {
      // Geocode the entered address
      const coords = await geocodeAddress.mutateAsync(preferences.location);
      if (coords) {
        finalPreferences.coordinates = coords;
      }
    }

    onComplete(finalPreferences);
  };

  const getStepIcon = (step: number) => {
    switch (step) {
      case 1: return "fas fa-map-marker-alt";
      case 2: return "fas fa-utensils";
      case 3: return "fas fa-dollar-sign";
      case 4: return "fas fa-leaf";
      default: return "fas fa-circle";
    }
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
      case 2: return true; // No cuisines selected means "any"
      case 3: return preferences.priceRanges.length > 0;
      case 4: return true; // Optional step
      default: return true;
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      {/* Header */}
      <div className="text-center mb-8">
        <h2 className="text-3xl md:text-4xl font-display font-bold text-gray-900 mb-4">
          Tell Us Your Preferences
        </h2>
        <p className="text-lg text-gray-600">
          Help us find the perfect restaurant for your taste and budget
        </p>
      </div>

      {/* Progress Bar */}
      <div className="mb-8">
        <div className="flex items-center justify-between text-sm text-gray-600 mb-2">
          <span>Step {currentStep} of {totalSteps}</span>
          <span>{Math.round(progress)}% Complete</span>
        </div>
        <Progress value={progress} className="h-2" />
      </div>

      {/* Form Steps */}
      <Card className="shadow-lg">
        <CardHeader className="text-center">
          <div className="w-16 h-16 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <i className={`${getStepIcon(currentStep)} text-white text-2xl`}></i>
          </div>
          <CardTitle className="text-2xl">{getStepTitle()}</CardTitle>
        </CardHeader>

        <CardContent>
          {/* Step 1: Location */}
          {currentStep === 1 && (
            <div className="space-y-6">
              <div>
                <Label htmlFor="location" className="text-base font-medium">
                  Your Location
                </Label>
                <div className="mt-2 space-y-3">
                  <Input
                    id="location"
                    value={preferences.location}
                    onChange={(e) => handleLocationChange(e.target.value)}
                    placeholder="Enter your address, city, or zip code"
                    className="text-base py-3"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleUseCurrentLocation}
                    disabled={geoLoading}
                    className="w-full"
                  >
                    <i className="fas fa-crosshairs mr-2"></i>
                    {geoLoading ? "Getting location..." : "Use my current location"}
                  </Button>
                  {coordinates && (
                    <Badge variant="secondary" className="text-sm">
                      ✓ Location detected
                    </Badge>
                  )}
                </div>
              </div>

              <div>
                <Label className="text-base font-medium mb-4 block">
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
            <div className="space-y-6">
              <p className="text-gray-600 text-center">
                Select all the cuisines you'd like to explore (or skip for all options)
              </p>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {cuisineOptions.map((cuisine) => (
                  <div
                    key={cuisine.id}
                    onClick={() => handleCuisineToggle(cuisine.id)}
                    className={`
                      border-2 rounded-xl p-4 text-center cursor-pointer transition-all duration-200 hover:shadow-md
                      ${preferences.cuisines.includes(cuisine.id)
                        ? "border-primary-500 bg-primary-50"
                        : "border-gray-200 hover:border-primary-300"
                      }
                    `}
                  >
                    <div className="text-3xl mb-2">{cuisine.emoji}</div>
                    <div className="font-medium text-gray-900">{cuisine.name}</div>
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
                >
                  {preferences.cuisines.length === cuisineOptions.length ? "Clear All" : "Select All"}
                </Button>
              </div>
            </div>
          )}

          {/* Step 3: Price Range */}
          {currentStep === 3 && (
            <div className="space-y-4">
              <p className="text-gray-600 text-center mb-6">
                Select all price ranges you're comfortable with
              </p>
              {priceOptions.map((price) => (
                <div
                  key={price.level}
                  onClick={() => handlePriceToggle(price.level)}
                  className={`
                    border-2 rounded-xl p-6 cursor-pointer transition-all duration-200 hover:shadow-md
                    ${preferences.priceRanges.includes(price.level)
                      ? "border-primary-500 bg-primary-50"
                      : "border-gray-200 hover:border-primary-300"
                    }
                  `}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="text-2xl font-bold text-green-500">
                        {price.symbol}
                      </div>
                      <div>
                        <div className="font-semibold text-gray-900 text-lg">
                          {price.label}
                        </div>
                        <div className="text-gray-600">{price.range}</div>
                        <div className="text-sm text-gray-500">{price.description}</div>
                      </div>
                    </div>
                    {preferences.priceRanges.includes(price.level) && (
                      <i className="fas fa-check-circle text-primary-500 text-xl"></i>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Step 4: Dietary Restrictions */}
          {currentStep === 4 && (
            <div className="space-y-6">
              <p className="text-gray-600 text-center">
                Select any dietary preferences or restrictions (optional)
              </p>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {dietaryOptions.map((dietary) => (
                  <div
                    key={dietary.id}
                    onClick={() => handleDietaryToggle(dietary.id)}
                    className={`
                      border-2 rounded-xl p-4 text-center cursor-pointer transition-all duration-200 hover:shadow-md
                      ${preferences.dietaryRestrictions.includes(dietary.id)
                        ? "border-primary-500 bg-primary-50"
                        : "border-gray-200 hover:border-primary-300"
                      }
                    `}
                  >
                    <div className="text-2xl mb-2">{dietary.emoji}</div>
                    <div className="font-medium text-gray-900 text-sm mb-1">
                      {dietary.name}
                    </div>
                    <div className="text-xs text-gray-500">{dietary.description}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="flex justify-between mt-8 pt-6 border-t">
            <Button
              variant="ghost"
              onClick={prevStep}
              disabled={currentStep === 1}
              className={currentStep === 1 ? "invisible" : ""}
            >
              <i className="fas fa-arrow-left mr-2"></i>
              Back
            </Button>

            <div className="flex gap-3">
              {currentStep < totalSteps ? (
                <Button
                  onClick={nextStep}
                  disabled={!canProceed()}
                  className="bg-primary-500 hover:bg-primary-600"
                >
                  Continue
                  <i className="fas fa-arrow-right ml-2"></i>
                </Button>
              ) : (
                <Button
                  onClick={handleComplete}
                  disabled={!canProceed()}
                  className="bg-gradient-to-r from-primary-500 to-secondary-500 hover:from-primary-600 hover:to-secondary-600"
                >
                  <i className="fas fa-magic mr-2"></i>
                  Let's Spin!
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
