import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import type { Restaurant } from "@/types/restaurant";

interface SimpleSpinningWheelProps {
  restaurants: Restaurant[];
  onSpinComplete: (restaurant: Restaurant) => void;
  isSpinning: boolean;
  onSpinStart: () => void;
}

export function SimpleSpinningWheel({
  restaurants,
  onSpinComplete,
  isSpinning,
  onSpinStart,
}: SimpleSpinningWheelProps) {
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
        title: "Choose Your Option",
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
    <div className="flex flex-col items-center space-y-6">
      {/* Restaurant count */}
      <div className="text-center">
        <p className="text-sm text-gray-600 mb-2">
          {restaurants.length} option{restaurants.length !== 1 ? 's' : ''} available
        </p>
        <div className="flex flex-wrap justify-center gap-2 max-w-md">
          {restaurants.slice(0, 8).map((restaurant, index) => (
            <span
              key={restaurant.place_id || index}
              className="text-xs px-2 py-1 rounded-full bg-blue-100 text-blue-600"
            >
              {restaurant.name.length > 12 ? restaurant.name.slice(0, 12) + '...' : restaurant.name}
            </span>
          ))}
          {restaurants.length > 8 && (
            <span className="text-xs px-2 py-1 rounded-full bg-purple-100 text-purple-600">
              +{restaurants.length - 8} more
            </span>
          )}
        </div>
      </div>

      {/* Wheel */}
      <div className="relative">
        {wheelId && wheelId !== 'fallback' ? (
          <iframe
            src={`${API_BASE}/wheel/${wheelId}/embed`}
            width="400"
            height="400"
            className="rounded-full shadow-xl border-4 border-blue-200"
            style={{ border: 'none' }}
          />
        ) : (
          <div className="w-96 h-96 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center shadow-xl border-4 border-white cursor-pointer" onClick={handleSpin}>
            <div className="text-white text-center">
              <div className="text-5xl mb-4">🎯</div>
              <div className="text-lg font-bold">
                {restaurants.length} Options Ready
              </div>
              <div className="text-sm mt-2 opacity-80">
                Click to spin!
              </div>
            </div>
          </div>
        )}
      </div>

      {wheelId && wheelId !== 'fallback' && (
        <Button
          onClick={handleSpin}
          disabled={isSpinning || restaurants.length === 0}
          className="px-8 py-3 text-lg font-bold bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white rounded-full shadow-lg transform transition-all duration-200 hover:scale-105 disabled:opacity-50 disabled:scale-100"
        >
          {isSpinning ? (
            <div className="flex items-center space-x-2">
              <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
              <span>Spinning...</span>
            </div>
          ) : (
            "🎯 SPIN"
          )}
        </Button>
      )}
    </div>
  );
}