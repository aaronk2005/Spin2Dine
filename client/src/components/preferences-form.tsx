import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { AddressAutocomplete } from "@/components/address-autocomplete";
import { useGeolocation } from "@/hooks/use-geolocation";
import { useGooglePlaces } from "@/hooks/use-google-places";
import type { UserPreferences, PriceOption, DietaryOption } from "@/types/restaurant";

interface PreferencesFormProps {
  onComplete: (preferences: UserPreferences) => void;
}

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
    label: "Premium",
    range: "$60+ per person",
    description: "Luxury dining, chef experiences",
  },
];

const dietaryOptions: DietaryOption[] = [
  {
    id: "vegetarian",
    name: "Vegetarian",
    emoji: "🥬",
    description: "No meat or fish",
  },
  {
    id: "vegan",
    name: "Vegan",
    emoji: "🌱",
    description: "No animal products",
  },
  {
    id: "gluten-free",
    name: "Gluten-Free",
    emoji: "🌾",
    description: "No wheat, barley, or rye",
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
    radius: 10,
    cuisines: [],
    priceRanges: [1, 2],
    dietaryRestrictions: [],
  });

  const { coordinates, loading: geoLoading, getCurrentLocation } = useGeolocation();
  const { geocodeAddress } = useGooglePlaces();
  const [manualCoordinates, setManualCoordinates] = useState<{ lat: number; lng: number } | null>(null);

  const totalSteps = 3;
  const progress = (currentStep / totalSteps) * 100;

  const handleLocationChange = (value: string) => {
    setPreferences(prev => ({ ...prev, location: value }));
  };

  const handleAddressSelect = (place: any) => {
    if (place?.geometry?.location) {
      setManualCoordinates({
        lat: place.geometry.location.lat,
        lng: place.geometry.location.lng
      });
      setPreferences(prev => ({ 
        ...prev, 
        location: place.formatted_address || prev.location 
      }));
    }
  };

  const handleUseCurrentLocation = async () => {
    getCurrentLocation();
  };

  const handlePriceToggle = (priceLevel: number) => {
    setPreferences(prev => ({
      ...prev,
      priceRanges: prev.priceRanges.includes(priceLevel)
        ? prev.priceRanges.filter(level => level !== priceLevel)
        : [...prev.priceRanges, priceLevel],
    }));
  };

  const handleDietaryToggle = (dietaryId: string) => {
    setPreferences(prev => ({
      ...prev,
      dietaryRestrictions: prev.dietaryRestrictions.includes(dietaryId)
        ? prev.dietaryRestrictions.filter(id => id !== dietaryId)
        : [...prev.dietaryRestrictions, dietaryId],
    }));
  };

  const nextStep = () => {
    setCurrentStep(prev => Math.min(prev + 1, totalSteps));
  };

  const prevStep = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
  };

  const handleSubmit = async () => {
    let finalPreferences = { ...preferences };

    // Use manual coordinates from address selection first, then GPS coordinates
    if (manualCoordinates) {
      finalPreferences.coordinates = manualCoordinates;
    } else if (coordinates && !preferences.location.trim()) {
      finalPreferences.coordinates = coordinates;
    } else if (preferences.location.trim()) {
      try {
        const coords = await geocodeAddress.mutateAsync(preferences.location);
        if (coords) {
          finalPreferences.coordinates = coords;
        }
      } catch (error) {
        console.error("Geocoding failed:", error);
      }
    }

    onComplete(finalPreferences);
  };

  const getStepTitle = () => {
    switch (currentStep) {
      case 1: return "Where are you located?";
      case 2: return "What's your budget?";
      case 3: return "Any dietary restrictions?";
      default: return "";
    }
  };

  const canProceed = () => {
    switch (currentStep) {
      case 1: return preferences.location.trim() || coordinates;
      case 2: return preferences.priceRanges.length > 0;
      case 3: return true;
      default: return true;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50">
      <div className="max-w-4xl mx-auto p-6 pt-12">
        {/* Header */}
        <div className="text-center mb-12">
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
              <span className="text-3xl">{currentStep === 1 ? '📍' : currentStep === 2 ? '💰' : '🥗'}</span>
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
                    <AddressAutocomplete
                      value={preferences.location}
                      onChange={handleLocationChange}
                      onSelect={handleAddressSelect}
                      placeholder="Enter your address, city, or zip code"
                      className="text-lg py-4 px-6 border-2 border-blue-200 focus:border-purple-500 rounded-xl"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleUseCurrentLocation}
                      disabled={geoLoading}
                      className="w-full border-blue-300 text-blue-700 hover:bg-blue-50 py-3 text-lg font-semibold rounded-xl"
                    >
                      {geoLoading ? "Getting location..." : "📍 Use Current Location"}
                    </Button>
                    {(coordinates || manualCoordinates) && (
                      <p className="text-green-600 font-medium text-center">
                        ✓ Location detected successfully
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <Label className="text-lg font-semibold text-gray-700 mb-4 block">
                    Search Radius: {preferences.radius} miles
                  </Label>
                  <Slider
                    value={[preferences.radius]}
                    onValueChange={(value) => setPreferences(prev => ({ ...prev, radius: value[0] }))}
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

            {/* Step 2: Price Range */}
            {currentStep === 2 && (
              <div className="space-y-6">
                <p className="text-gray-600 text-lg">
                  Select your preferred price ranges (you can choose multiple):
                </p>
                <div className="grid gap-4">
                  {priceOptions.map((option) => (
                    <Card
                      key={option.level}
                      className={`cursor-pointer transition-all duration-300 border-2 ${
                        preferences.priceRanges.includes(option.level)
                          ? "border-orange-500 bg-orange-50 shadow-lg scale-105"
                          : "border-gray-200 hover:border-orange-300 hover:shadow-md"
                      }`}
                      onClick={() => handlePriceToggle(option.level)}
                    >
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-4">
                            <div className="text-3xl font-bold text-orange-600">
                              {option.symbol}
                            </div>
                            <div>
                              <h3 className="text-xl font-bold text-gray-800">{option.label}</h3>
                              <p className="text-orange-600 font-semibold">{option.range}</p>
                              <p className="text-gray-600 text-sm">{option.description}</p>
                            </div>
                          </div>
                          {preferences.priceRanges.includes(option.level) && (
                            <div className="text-orange-600 text-2xl">✓</div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            {/* Step 3: Dietary Restrictions */}
            {currentStep === 3 && (
              <div className="space-y-6">
                <p className="text-gray-600 text-lg">
                  Do you have any dietary restrictions? (Optional - select all that apply):
                </p>
                <div className="grid md:grid-cols-2 gap-4">
                  {dietaryOptions.map((option) => (
                    <Badge
                      key={option.id}
                      variant={preferences.dietaryRestrictions.includes(option.id) ? "default" : "outline"}
                      className={`cursor-pointer p-4 text-lg font-semibold transition-all duration-300 ${
                        preferences.dietaryRestrictions.includes(option.id)
                          ? "bg-gradient-to-r from-orange-500 to-red-600 text-white shadow-lg scale-105"
                          : "border-orange-300 text-orange-700 hover:bg-orange-50"
                      }`}
                      onClick={() => handleDietaryToggle(option.id)}
                    >
                      <span className="mr-2">{option.emoji}</span>
                      {option.name}
                    </Badge>
                  ))}
                </div>
                {preferences.dietaryRestrictions.length === 0 && (
                  <p className="text-gray-500 text-center mt-6">
                    No dietary restrictions? That's perfectly fine! We'll show you all available options.
                  </p>
                )}
              </div>
            )}

            {/* Navigation Buttons */}
            <div className="flex justify-between mt-12 pt-8 border-t border-gray-200">
              <Button
                variant="outline"
                onClick={prevStep}
                disabled={currentStep === 1}
                className="px-8 py-3 text-lg font-semibold border-gray-300 text-gray-700 hover:bg-gray-50 rounded-xl"
              >
                ← Previous
              </Button>

              {currentStep < totalSteps ? (
                <Button
                  onClick={nextStep}
                  disabled={!canProceed()}
                  className="px-8 py-3 text-lg font-semibold bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700 text-white rounded-xl shadow-lg"
                >
                  Next →
                </Button>
              ) : (
                <Button
                  onClick={handleSubmit}
                  disabled={!canProceed()}
                  className="px-12 py-3 text-xl font-bold bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700 text-white rounded-xl shadow-2xl transform hover:scale-105 transition-all duration-300"
                >
                  Let's Spin! 🎯
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}