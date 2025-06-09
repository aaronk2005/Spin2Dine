import { useCallback, useEffect, useRef, useState } from "react";
import type { Restaurant } from "@/types/restaurant";

interface ReferenceWheelProps {
  restaurants: Restaurant[];
  onSpinComplete: (restaurant: Restaurant) => void;
  isSpinning: boolean;
  onSpinStart: () => void;
}

export function ReferenceWheel({
  restaurants,
  onSpinComplete,
  isSpinning,
  onSpinStart,
}: ReferenceWheelProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [rotation, setRotation] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const wheelRestaurants = restaurants.slice(0, 8); // Limit to 8 for better visibility

  const drawWheel = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || wheelRestaurants.length === 0) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = Math.min(centerX, centerY) - 20;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Colors matching the reference image
    const colors = [
      '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', 
      '#FFEAA7', '#DDA0DD', '#FF8C94', '#A8E6CF'
    ];

    if (wheelRestaurants.length === 0) {
      ctx.fillStyle = '#f3f4f6';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#6b7280';
      ctx.font = '16px Arial';
      ctx.textAlign = 'center';
      ctx.fillText('No options available', centerX, centerY);
      return;
    }

    const segmentAngle = (2 * Math.PI) / wheelRestaurants.length;

    // Draw outer border ring
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius + 8, 0, 2 * Math.PI);
    ctx.fillStyle = '#2d3748';
    ctx.fill();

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
      
      // Draw segment borders
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Draw text
      ctx.save();
      ctx.translate(centerX, centerY);
      ctx.rotate(startAngle + segmentAngle / 2);
      
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 1;
      
      // Calculate font size based on segment
      const availableWidth = radius * 0.7;
      let fontSize = Math.min(14, availableWidth / (restaurant.name.length * 0.4));
      fontSize = Math.max(10, fontSize);
      
      ctx.font = `bold ${fontSize}px Arial`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      
      // Fit text in segment
      let text = restaurant.name;
      let textMetrics = ctx.measureText(text);
      
      while (textMetrics.width > availableWidth && text.length > 0) {
        text = text.slice(0, -1);
        textMetrics = ctx.measureText(text + '...');
      }
      if (text !== restaurant.name) {
        text += '...';
      }
      
      const textRadius = radius * 0.65;
      
      // Draw text with outline
      ctx.strokeText(text, textRadius, 0);
      ctx.fillText(text, textRadius, 0);
      ctx.restore();
    });

    // Draw center hub
    ctx.beginPath();
    ctx.arc(centerX, centerY, 30, 0, 2 * Math.PI);
    ctx.fillStyle = '#2d3748';
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Draw center text
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 12px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('SPIN', centerX, centerY);

    // Draw pointer - triangle style matching reference
    ctx.save();
    ctx.fillStyle = '#ff4444';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    
    ctx.beginPath();
    ctx.moveTo(centerX, 15);
    ctx.lineTo(centerX - 12, 45);
    ctx.lineTo(centerX + 12, 45);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }, [wheelRestaurants, rotation]);

  const spin = () => {
    if (isAnimating || wheelRestaurants.length === 0) return;

    onSpinStart();
    setIsAnimating(true);

    const spins = 3 + Math.random() * 3; // 3-6 full rotations
    const finalAngle = Math.random() * 2 * Math.PI;
    const totalRotation = spins * 2 * Math.PI + finalAngle;

    let startTime = Date.now();
    const duration = 3000; // 3 seconds

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      // Easing function for natural deceleration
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
      <div className="relative">
        <canvas
          ref={canvasRef}
          width={350}
          height={350}
          className="drop-shadow-lg"
        />
        
        {!isAnimating && (
          <div
            className="absolute inset-0 cursor-pointer"
            onClick={spin}
          />
        )}
      </div>

      <div className="text-center">
        <p className="text-lg font-semibold text-gray-700 mb-2">
          {isAnimating ? "Spinning..." : "Click the wheel to spin!"}
        </p>
        {!isAnimating && (
          <button
            onClick={spin}
            disabled={isAnimating || wheelRestaurants.length === 0}
            className="bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700 text-white px-8 py-3 text-lg font-bold rounded-xl shadow-lg transform hover:scale-105 transition-all duration-300 disabled:opacity-50"
          >
            🎯 SPIN THE WHEEL
          </button>
        )}
      </div>

      <div className="text-center max-w-2xl">
        <p className="text-sm text-gray-600 mb-3">
          {wheelRestaurants.length} option{wheelRestaurants.length !== 1 ? 's' : ''} available
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          {wheelRestaurants.map((restaurant, index) => (
            <span
              key={restaurant.place_id || index}
              className="text-xs px-2 py-1 rounded-full bg-gray-100 text-gray-700 border"
            >
              {restaurant.name}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}