import { useCallback, useEffect, useRef, useState } from "react";
import type { Restaurant } from "@/types/restaurant";

interface GameShowWheelProps {
  restaurants: Restaurant[];
  onSpinComplete: (restaurant: Restaurant) => void;
  isSpinning: boolean;
  onSpinStart: () => void;
}

export function GameShowWheel({
  restaurants,
  onSpinComplete,
  isSpinning,
  onSpinStart,
}: GameShowWheelProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [rotation, setRotation] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const wheelRestaurants = restaurants.slice(0, 12); // Limit to 12 for better visibility

  const drawWheel = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || wheelRestaurants.length === 0) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = Math.min(centerX, centerY) - 30;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const colors = [
      '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7',
      '#DDA0DD', '#FF8C94', '#A8E6CF', '#FFD93D', '#6C5CE7',
      '#FD79A8', '#FDCB6E'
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

    // Draw outer ring border for game show look
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius + 15, 0, 2 * Math.PI);
    ctx.fillStyle = '#2d3748';
    ctx.fill();

    // Draw inner shadow
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius + 10, 0, 2 * Math.PI);
    ctx.fillStyle = '#4a5568';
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
      ctx.strokeStyle = '#2d3748';
      ctx.lineWidth = 4;
      ctx.stroke();

      // Draw text with adaptive sizing
      ctx.save();
      ctx.translate(centerX, centerY);
      ctx.rotate(startAngle + segmentAngle / 2);
      
      // Text styling
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 2;
      
      // Calculate optimal font size
      const availableWidth = radius * 0.6;
      const textLength = restaurant.name.length;
      let fontSize = Math.min(18, availableWidth / (textLength * 0.5));
      fontSize = Math.max(12, fontSize);
      
      ctx.font = `bold ${fontSize}px Arial`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      
      // Fit text in segment
      let text = restaurant.name;
      let textMetrics = ctx.measureText(text);
      
      // Truncate if too long
      while (textMetrics.width > availableWidth && text.length > 0) {
        text = text.slice(0, -1);
        textMetrics = ctx.measureText(text + '...');
      }
      if (text !== restaurant.name) {
        text += '...';
      }
      
      const textRadius = radius * 0.65;
      
      // Draw text with outline for visibility
      ctx.strokeText(text, textRadius, 0);
      ctx.fillText(text, textRadius, 0);
      ctx.restore();
    });

    // Draw center hub with gradient
    const hubGradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, 40);
    hubGradient.addColorStop(0, '#4a5568');
    hubGradient.addColorStop(1, '#2d3748');
    
    ctx.beginPath();
    ctx.arc(centerX, centerY, 40, 0, 2 * Math.PI);
    ctx.fillStyle = hubGradient;
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4;
    ctx.stroke();

    // Draw center text
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 14px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('SPIN', centerX, centerY);

    // Draw game show style pointer with shadow
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
    ctx.shadowBlur = 5;
    ctx.shadowOffsetY = 3;
    
    ctx.beginPath();
    ctx.moveTo(centerX, 10);
    ctx.lineTo(centerX - 25, 60);
    ctx.lineTo(centerX - 12, 55);
    ctx.lineTo(centerX, 20);
    ctx.lineTo(centerX + 12, 55);
    ctx.lineTo(centerX + 25, 60);
    ctx.closePath();
    
    // Pointer gradient
    const pointerGradient = ctx.createLinearGradient(centerX - 25, 0, centerX + 25, 0);
    pointerGradient.addColorStop(0, '#ff4444');
    pointerGradient.addColorStop(0.5, '#ff6666');
    pointerGradient.addColorStop(1, '#cc0000');
    ctx.fillStyle = pointerGradient;
    ctx.fill();
    
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();
  }, [wheelRestaurants, rotation]);

  const spin = () => {
    if (isAnimating || wheelRestaurants.length === 0) return;

    onSpinStart();
    setIsAnimating(true);

    const spins = 4 + Math.random() * 4; // 4-8 full rotations
    const finalAngle = Math.random() * 2 * Math.PI;
    const totalRotation = spins * 2 * Math.PI + finalAngle;

    let startTime = Date.now();
    const duration = 4000; // 4 seconds for dramatic effect

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      // Easing function for natural deceleration
      const easeOut = 1 - Math.pow(1 - progress, 4);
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
        }, 800);
      }
    };

    animate();
  };

  useEffect(() => {
    drawWheel();
  }, [drawWheel]);

  return (
    <div className="flex flex-col items-center space-y-8">
      {/* Wheel container with game show styling */}
      <div className="relative">
        <canvas
          ref={canvasRef}
          width={400}
          height={400}
          className="drop-shadow-2xl"
        />
        
        {/* Click overlay for spinning */}
        {!isAnimating && (
          <div
            className="absolute inset-0 cursor-pointer flex items-center justify-center"
            onClick={spin}
          >
            <div className="w-20 h-20 rounded-full bg-transparent" />
          </div>
        )}
      </div>

      {/* Instructions */}
      <div className="text-center">
        <p className="text-lg font-semibold text-gray-700 mb-2">
          {isAnimating ? "Spinning..." : "Click the wheel to spin!"}
        </p>
        {!isAnimating && (
          <button
            onClick={spin}
            disabled={isAnimating || wheelRestaurants.length === 0}
            className="bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700 text-white px-8 py-4 text-xl font-bold rounded-2xl shadow-lg transform hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            🎯 SPIN THE WHEEL
          </button>
        )}
      </div>

      {/* Options display */}
      <div className="text-center max-w-2xl">
        <p className="text-sm text-gray-600 mb-4">
          {wheelRestaurants.length} option{wheelRestaurants.length !== 1 ? 's' : ''} available
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          {wheelRestaurants.map((restaurant, index) => (
            <span
              key={restaurant.place_id || index}
              className="text-xs px-3 py-1 rounded-full bg-gray-100 text-gray-700 border"
            >
              {restaurant.name}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}