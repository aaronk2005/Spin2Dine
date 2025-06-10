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

  const API_KEY = "48ca8373-b677-4724-bf1f-5d86c843d0c5";
  const API_BASE = "http://localhost:8080/v1";

  // Create wheel when restaurants change
  useEffect(() => {
    if (restaurants.length > 0) {
      createWheel();
    }
  }, [restaurants]);

  const createWheel = async () => {
    if (restaurants.length === 0) return;

    setIsCreating(true);
    try {
      const headers = { 
        Authorization: `Bearer ${API_KEY}`,
        'Content-Type': 'application/json'
      };

      const wheelData = {
        title: title,
        segments: restaurants.map(restaurant => ({
          text: restaurant.name,
          color: getRandomColor()
        })),
        config: {
          spinDuration: 3000,
          animationType: 'ease-out',
          showPointer: true
        }
      };

      const response = await fetch(`${API_BASE}/wheel/create`, {
        method: 'POST',
        headers,
        body: JSON.stringify(wheelData)
      });

      if (response.ok) {
        const result = await response.json();
        setWheelId(result.wheelId || result.id || 'fallback');
      } else {
        console.error('Failed to create wheel:', response.status, response.statusText);
        setWheelId('fallback');
      }
    } catch (error) {
      console.error('Error creating wheel:', error);
      setWheelId('fallback');
    } finally {
      setIsCreating(false);
    }
  };

  const getRandomColor = () => {
    const colors = ['#3B82F6', '#8B5CF6', '#06B6D4', '#10B981', '#F59E0B', '#EF4444'];
    return colors[Math.floor(Math.random() * colors.length)];
  };

  const handleSpin = async () => {
    if (!wheelId || restaurants.length === 0) return;

    onSpinStart();

    if (wheelId === 'fallback') {
      setTimeout(() => {
        const randomIndex = Math.floor(Math.random() * restaurants.length);
        onSpinComplete(restaurants[randomIndex]);
      }, 3000);
      return;
    }

    try {
      const headers = { 
        Authorization: `Bearer ${API_KEY}`,
        'Content-Type': 'application/json'
      };

      const response = await fetch(`${API_BASE}/wheel/${wheelId}/spin`, {
        method: 'POST',
        headers
      });

      if (response.ok) {
        const result = await response.json();
        const winnerText = result.winner || result.selectedSegment;
        
        const winningRestaurant = restaurants.find(r => r.name === winnerText);
        
        if (winningRestaurant) {
          setTimeout(() => {
            onSpinComplete(winningRestaurant);
          }, 3000);
        } else {
          const randomIndex = Math.floor(Math.random() * restaurants.length);
          setTimeout(() => {
            onSpinComplete(restaurants[randomIndex]);
          }, 3000);
        }
      } else {
        const randomIndex = Math.floor(Math.random() * restaurants.length);
        setTimeout(() => {
          onSpinComplete(restaurants[randomIndex]);
        }, 3000);
      }
    } catch (error) {
      console.error('Error spinning wheel:', error);
      const randomIndex = Math.floor(Math.random() * restaurants.length);
      setTimeout(() => {
        onSpinComplete(restaurants[randomIndex]);
      }, 3000);
    }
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
              src={`${API_BASE}/wheel/${wheelId}/embed`}
              width="500"
              height="500"
              className="mx-auto rounded-lg shadow-2xl border-4 border-blue-200"
              style={{ border: 'none' }}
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