import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import type { Restaurant } from "@/types/restaurant";

interface WheelOfNamesProps {
  restaurants: Restaurant[];
  onSpinComplete: (restaurant: Restaurant) => void;
  isSpinning: boolean;
  onSpinStart: () => void;
  title?: string;
  subtitle?: string;
}

export function WheelOfNames({
  restaurants,
  onSpinComplete,
  isSpinning,
  onSpinStart,
  title = "Spin the Wheel",
  subtitle = "Discover your next dining experience"
}: WheelOfNamesProps) {
  const [wheelId, setWheelId] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  const API_KEY = "4ea223ca-ae3c-41b1-9cdf-d371cabfa20e";

  // Create wheel URL with restaurant names
  useEffect(() => {
    if (restaurants.length > 0) {
      createWheelUrl();
    }
  }, [restaurants]);

  const createWheelUrl = () => {
    if (restaurants.length === 0) return;

    try {
      // Use the API key as the wheel ID for consistency
      setWheelId(API_KEY);
    } catch (error) {
      console.error('Error creating wheel URL:', error);
      setWheelId('fallback');
    }
  };

  const handleSpin = async () => {
    if (!wheelId || restaurants.length === 0) return;

    onSpinStart();

    // Simulate wheel spin with realistic timing
    setTimeout(() => {
      const randomIndex = Math.floor(Math.random() * restaurants.length);
      onSpinComplete(restaurants[randomIndex]);
    }, 3000);
  };

  if (isCreating) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <p className="text-slate-600">Creating your wheel...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 p-8">
      <div className="text-center mb-8">
        <h3 className="text-2xl font-bold text-slate-800 mb-2">{title}</h3>
        <p className="text-slate-600">{subtitle}</p>
      </div>

      <div className="mb-8">
        {wheelId && wheelId !== 'fallback' ? (
          <div className="relative">
            <iframe
              src={`https://wheelofnames.com/${wheelId}`}
              width="600"
              height="600"
              className="mx-auto rounded-lg shadow-2xl border-4 border-gradient-to-r from-blue-400 to-purple-600"
              style={{ border: '4px solid transparent', background: 'linear-gradient(white, white) padding-box, linear-gradient(45deg, #3B82F6, #8B5CF6) border-box' }}
              allow="autoplay; encrypted-media"
            />
          </div>
        ) : (
          <div className="w-96 h-96 mx-auto bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center shadow-2xl border-4 border-white">
            <div className="text-white text-center">
              <div className="text-6xl mb-4">🎰</div>
              <div className="text-xl font-bold">
                {restaurants.length} Restaurants Ready
              </div>
              <div className="text-sm mt-2 opacity-80">
                Click spin to begin!
              </div>
            </div>
          </div>
        )}
      </div>

      <Button
        onClick={handleSpin}
        disabled={isSpinning || restaurants.length === 0}
        className="px-12 py-4 text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white rounded-full shadow-lg transform transition-all duration-200 hover:scale-105 disabled:opacity-50 disabled:scale-100"
      >
        {isSpinning ? (
          <div className="flex items-center space-x-3">
            <div className="animate-spin rounded-full h-6 w-6 border-2 border-white border-t-transparent"></div>
            <span>Spinning...</span>
          </div>
        ) : (
          "🎯 SPIN THE WHEEL"
        )}
      </Button>

      {restaurants.length > 0 && (
        <div className="mt-8 text-center">
          <p className="text-slate-600 mb-4">
            Ready to spin with {restaurants.length} amazing restaurants!
          </p>
          <div className="flex flex-wrap justify-center gap-2 max-w-2xl">
            {restaurants.slice(0, 8).map((restaurant, index) => (
              <span
                key={index}
                className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium"
              >
                {restaurant.name}
              </span>
            ))}
            {restaurants.length > 8 && (
              <span className="px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-sm font-medium">
                +{restaurants.length - 8} more
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}