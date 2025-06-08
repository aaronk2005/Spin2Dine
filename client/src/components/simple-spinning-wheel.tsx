import { useCallback, useEffect, useRef, useState } from "react";
import type { Restaurant } from "@/types/restaurant";
import { soundEffects } from "@/lib/sound-effects";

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
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [rotation, setRotation] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);

  // Use up to 8 restaurants for optimal display
  const wheelRestaurants = restaurants.slice(0, 8);

  // Colors for wheel segments
  const colors = [
    '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4',
    '#FFEAA7', '#DDA0DD', '#98D8C8', '#F7DC6F'
  ];

  const drawWheel = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = Math.min(centerX, centerY) - 20;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (wheelRestaurants.length === 0) {
      ctx.fillStyle = '#666';
      ctx.font = '16px Arial';
      ctx.textAlign = 'center';
      ctx.fillText('No restaurants available', centerX, centerY);
      return;
    }

    const segmentAngle = (2 * Math.PI) / wheelRestaurants.length;

    // Draw segments
    wheelRestaurants.forEach((restaurant, index) => {
      const startAngle = index * segmentAngle + rotation;
      const endAngle = (index + 1) * segmentAngle + rotation;

      // Draw segment
      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.arc(centerX, centerY, radius, startAngle, endAngle);
      ctx.closePath();
      ctx.fillStyle = colors[index % colors.length];
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Draw text
      ctx.save();
      ctx.translate(centerX, centerY);
      ctx.rotate(startAngle + segmentAngle / 2);
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 14px Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      
      const text = restaurant.name.length > 15 ? 
        restaurant.name.substring(0, 15) + '...' : 
        restaurant.name;
      
      ctx.fillText(text, radius * 0.7, 0);
      ctx.restore();
    });

    // Draw center circle
    ctx.beginPath();
    ctx.arc(centerX, centerY, 20, 0, 2 * Math.PI);
    ctx.fillStyle = '#fff';
    ctx.fill();
    ctx.strokeStyle = '#ccc';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Draw pointer
    ctx.beginPath();
    ctx.moveTo(centerX, 10);
    ctx.lineTo(centerX - 15, 40);
    ctx.lineTo(centerX + 15, 40);
    ctx.closePath();
    ctx.fillStyle = '#ff4444';
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    ctx.stroke();
  }, [wheelRestaurants, rotation]);

  const spin = () => {
    if (isAnimating || wheelRestaurants.length === 0) return;

    onSpinStart();
    setIsAnimating(true);
    soundEffects.playSpinSound();

    const spins = 5 + Math.random() * 5; // 5-10 full rotations
    const finalAngle = Math.random() * 2 * Math.PI;
    const totalRotation = spins * 2 * Math.PI + finalAngle;

    let startTime = Date.now();
    const duration = 3000; // 3 seconds

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      // Ease out animation
      const easeOut = 1 - Math.pow(1 - progress, 3);
      const currentRotation = totalRotation * easeOut;
      
      setRotation(currentRotation);

      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        // Animation complete - determine winner
        setIsAnimating(false);
        
        const normalizedRotation = (currentRotation % (2 * Math.PI));
        const segmentAngle = (2 * Math.PI) / wheelRestaurants.length;
        const winnerIndex = Math.floor((2 * Math.PI - normalizedRotation + segmentAngle / 2) / segmentAngle) % wheelRestaurants.length;
        
        setTimeout(() => {
          soundEffects.playSuccessSound();
          onSpinComplete(wheelRestaurants[winnerIndex]);
        }, 500);
      }
    };

    animate();
  };

  useEffect(() => {
    drawWheel();
  }, [drawWheel]);

  return (
    <div className="flex flex-col items-center space-y-6">
      {/* Restaurant count */}
      <div className="text-center">
        <p className="text-sm text-gray-600 mb-2">
          {wheelRestaurants.length} restaurant{wheelRestaurants.length !== 1 ? 's' : ''} available
        </p>
        <div className="flex flex-wrap justify-center gap-2 max-w-md">
          {wheelRestaurants.map((restaurant, index) => (
            <span
              key={restaurant.place_id}
              className="text-xs px-2 py-1 rounded-full bg-gray-100 text-gray-600"
            >
              {restaurant.name.length > 12 ? restaurant.name.slice(0, 12) + '...' : restaurant.name}
            </span>
          ))}
        </div>
      </div>

      {/* Wheel */}
      <div className="relative">
        <canvas
          ref={canvasRef}
          width={400}
          height={400}
          className="rounded-full shadow-xl cursor-pointer border-4 border-white"
          onClick={spin}
        />
        {!isAnimating && wheelRestaurants.length > 0 && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="bg-black bg-opacity-50 text-white px-4 py-2 rounded-full text-sm">
              Click to spin!
            </div>
          </div>
        )}
      </div>

      {/* Status */}
      <div className="text-center">
        {isAnimating ? (
          <p className="text-lg font-medium text-orange-600">Spinning...</p>
        ) : wheelRestaurants.length === 0 ? (
          <p className="text-lg text-gray-500">No restaurants to display</p>
        ) : (
          <p className="text-lg font-medium text-gray-700">Ready to spin!</p>
        )}
      </div>
    </div>
  );
}