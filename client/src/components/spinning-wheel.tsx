import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { soundEffects } from "@/lib/sound-effects";
import type { Restaurant } from "@/types/restaurant";

interface SpinningWheelProps {
  restaurants: Restaurant[];
  onSpinComplete: (restaurant: Restaurant) => void;
  isSpinning: boolean;
  onSpinStart: () => void;
}

export function SpinningWheel({
  restaurants,
  onSpinComplete,
  isSpinning,
  onSpinStart,
}: SpinningWheelProps) {
  const wheelRef = useRef<HTMLDivElement>(null);
  const [rotation, setRotation] = useState(0);

  // Generate wheel segments based on restaurants
  const segments = restaurants.slice(0, 8); // Limit to 8 segments for optimal display
  const segmentAngle = 360 / segments.length;

  // Color palette for wheel segments
  const colors = [
    "from-orange-500 to-orange-600",
    "from-teal-500 to-teal-600", 
    "from-red-500 to-red-600",
    "from-blue-500 to-blue-600",
    "from-purple-500 to-purple-600",
    "from-green-500 to-green-600",
    "from-yellow-500 to-yellow-600",
    "from-pink-500 to-pink-600",
  ];

  const spinWheel = async () => {
    if (isSpinning || segments.length === 0) return;

    onSpinStart();
    
    // Enable audio context on user interaction
    soundEffects.enableAudio();
    await soundEffects.playSpinSound();

    // Calculate final rotation
    const baseSpins = 5 + Math.random() * 3; // 5-8 full rotations
    const selectedIndex = Math.floor(Math.random() * segments.length);
    const targetAngle = 360 - (selectedIndex * segmentAngle + segmentAngle / 2);
    const finalRotation = baseSpins * 360 + targetAngle;

    setRotation(finalRotation);

    // Handle spin completion
    setTimeout(async () => {
      await soundEffects.playSuccessSound();
      onSpinComplete(segments[selectedIndex]);
    }, 4000);
  };

  // Reset wheel rotation when restaurants change
  useEffect(() => {
    setRotation(0);
  }, [restaurants]);

  if (segments.length === 0) {
    return (
      <Card className="p-8 text-center">
        <p className="text-gray-600">No restaurants found. Please adjust your preferences.</p>
      </Card>
    );
  }

  return (
    <div className="flex flex-col items-center space-y-8">
      <div className="relative">
        {/* Wheel Container */}
        <div className="relative w-80 h-80 md:w-96 md:h-96">
          {/* Wheel */}
          <div
            ref={wheelRef}
            className="w-full h-full rounded-full border-8 border-white shadow-2xl overflow-hidden transition-transform ease-out"
            style={{
              transitionDuration: '4000ms',
              transform: `rotate(${rotation}deg)`,
              background: `conic-gradient(from 0deg, ${segments
                .map((_, index) => {
                  const startAngle = index * segmentAngle;
                  const endAngle = (index + 1) * segmentAngle;
                  return `var(--segment-${index}) ${startAngle}deg ${endAngle}deg`;
                })
                .join(", ")})`,
            }}
          >
            {/* Dynamic CSS variables for segment colors */}
            <style>
              {segments
                .map((_, index) => {
                  const colorClass = colors[index % colors.length];
                  const [from, to] = colorClass.split(" ");
                  return `
                    :root {
                      --segment-${index}: ${from.includes("orange") ? "#FF6B35" :
                        from.includes("teal") ? "#4ECDC4" :
                        from.includes("red") ? "#EF4444" :
                        from.includes("blue") ? "#3B82F6" :
                        from.includes("purple") ? "#8B5CF6" :
                        from.includes("green") ? "#10B981" :
                        from.includes("yellow") ? "#F59E0B" :
                        "#EC4899"};
                    }
                  `;
                })
                .join("")}
            </style>

            {/* Restaurant Labels */}
            <div className="absolute inset-0 text-white font-semibold text-sm">
              {segments.map((restaurant, index) => {
                const angle = index * segmentAngle + segmentAngle / 2;
                const radian = (angle * Math.PI) / 180;
                const radius = 120; // Distance from center
                const x = Math.cos(radian - Math.PI / 2) * radius;
                const y = Math.sin(radian - Math.PI / 2) * radius;

                return (
                  <div
                    key={restaurant.place_id}
                    className="absolute text-center transform -translate-x-1/2 -translate-y-1/2"
                    style={{
                      left: `calc(50% + ${x}px)`,
                      top: `calc(50% + ${y}px)`,
                      transform: `translate(-50%, -50%) rotate(${angle}deg)`,
                    }}
                  >
                    <div
                      className="px-2 py-1 bg-black bg-opacity-20 rounded"
                      style={{ transform: `rotate(-${angle}deg)` }}
                    >
                      {restaurant.name.length > 12
                        ? restaurant.name.substring(0, 12) + "..."
                        : restaurant.name}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Pointer */}
          <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-2 z-10">
            <div className="w-0 h-0 border-l-[20px] border-r-[20px] border-b-[30px] border-l-transparent border-r-transparent border-b-primary-500 drop-shadow-lg"></div>
          </div>

          {/* Center Button */}
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-10">
            <Button
              onClick={spinWheel}
              disabled={isSpinning}
              className="w-20 h-20 rounded-full bg-white hover:bg-gray-50 text-primary-500 border-4 border-primary-500 text-2xl font-bold shadow-lg disabled:opacity-50"
            >
              {isSpinning ? (
                <i className="fas fa-spinner fa-spin"></i>
              ) : (
                <i className="fas fa-play ml-1"></i>
              )}
            </Button>
          </div>
        </div>
      </div>

      {/* Instructions */}
      <div className="text-center max-w-md">
        <p className="text-gray-600 mb-4">
          {isSpinning
            ? "Spinning the wheel of flavor..."
            : "Click the center button to spin and discover your next dining adventure!"}
        </p>
        <p className="text-sm text-gray-500">
          🎯 Showing {segments.length} restaurants based on your preferences
        </p>
      </div>
    </div>
  );
}
