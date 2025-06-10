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
  const API_BASE = "https://wheelofnames.com/api";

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
      const wheelData = {
        title: title,
        entries: restaurants.map(restaurant => restaurant.name),
        config: {
          duringSpinSound: 'ticking-sound',
          afterSpinSound: 'winner-sound',
          colors: ['#3B82F6', '#8B5CF6', '#06B6D4', '#10B981', '#F59E0B', '#EF4444'],
          textColor: '#FFFFFF',
          centerImageUrl: '',
          animateWinner: true,
          launchConfetti: true
        }
      };

      const response = await fetch(`${API_BASE}/wheels`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': API_KEY
        },
        body: JSON.stringify(wheelData)
      });

      if (response.ok) {
        const result = await response.json();
        setWheelId(result.wheel.id);
      } else {
        console.error('Failed to create wheel:', response.statusText);
        setWheelId('fallback');
      }
    } catch (error) {
      console.error('Error creating wheel:', error);
      setWheelId('fallback');
    } finally {
      setIsCreating(false);
    }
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
      const response = await fetch(`${API_BASE}/wheels/${wheelId}/spin`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': API_KEY
        }
      });

      if (response.ok) {
        const result = await response.json();
        const winnerText = result.winner || '';
        
        const winningRestaurant = restaurants.find(r => r.name === winnerText);
        
        if (winningRestaurant) {
          setTimeout(() => {
            onSpinComplete(winningRestaurant);
          }, 4000);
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
    <div className="text-center py-8">
      <div className="mb-8">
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
        className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-bold px-12 py-4 text-xl rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 disabled:opacity-50"
      >
        {isSpinning ? (
          <div className="flex items-center gap-3">
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
            Spinning...
          </div>
        ) : (
          <div className="flex items-center gap-3">
            🎲 Spin the Wheel
          </div>
        )}
      </Button>

      {restaurants.length > 0 && (
        <p className="text-sm text-slate-500 mt-4">
          {restaurants.length} restaurants loaded and ready to spin
        </p>
      )}
    </div>
  );
}