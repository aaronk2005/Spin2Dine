import { useCallback, useEffect, useRef, useState } from "react";
import type { Restaurant } from "@/types/restaurant";
import { soundEffects } from "@/lib/sound-effects";

interface RestaurantSpinningWheelProps {
  restaurants: Restaurant[];
  onSpinComplete: (restaurant: Restaurant) => void;
  isSpinning: boolean;
  onSpinStart: () => void;
}

export function RestaurantSpinningWheel({
  restaurants,
  onSpinComplete,
  isSpinning,
  onSpinStart,
}: RestaurantSpinningWheelProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationFrameRef = useRef<number>();
  const [currentRotation, setCurrentRotation] = useState(0);
  const [spinVelocity, setSpinVelocity] = useState(0);
  const [isDecelerating, setIsDecelerating] = useState(false);
  const [selectedRestaurant, setSelectedRestaurant] = useState<Restaurant | null>(null);
  const [winningSegment, setWinningSegment] = useState<number | null>(null);
  const [showConfetti, setShowConfetti] = useState(false);
  const [canvasSize, setCanvasSize] = useState(400);

  // Use up to 8 restaurants for optimal wheel display
  const wheelRestaurants = restaurants.slice(0, 8);
  const segmentAngle = wheelRestaurants.length > 0 ? (2 * Math.PI) / wheelRestaurants.length : 0;

  // Debug logging
  console.log("Spinning wheel - restaurants:", restaurants.length, restaurants);
  console.log("Spinning wheel - wheelRestaurants:", wheelRestaurants.length, wheelRestaurants);

  // Vibrant restaurant-themed colors
  const restaurantColors = [
    { bg: '#FF6B6B', text: '#FFFFFF', shadow: '#E55555' }, // Red
    { bg: '#4ECDC4', text: '#FFFFFF', shadow: '#3BAF99' }, // Teal
    { bg: '#45B7D1', text: '#FFFFFF', shadow: '#369BC1' }, // Blue
    { bg: '#96CEB4', text: '#FFFFFF', shadow: '#7BB89A' }, // Green
    { bg: '#FFEAA7', text: '#2D3436', shadow: '#FDCB6E' }, // Yellow
    { bg: '#DDA0DD', text: '#FFFFFF', shadow: '#C589C5' }, // Plum
    { bg: '#98D8C8', text: '#FFFFFF', shadow: '#7BC4B4' }, // Mint
    { bg: '#F7DC6F', text: '#2D3436', shadow: '#F4D03F' }, // Gold
  ];

  // Responsive canvas sizing
  useEffect(() => {
    const updateSize = () => {
      const width = window.innerWidth;
      if (width < 480) {
        setCanvasSize(280);
      } else if (width < 768) {
        setCanvasSize(350);
      } else {
        setCanvasSize(420);
      }
    };

    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  const drawWheel = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = Math.min(centerX, centerY) - 30;

    // Show message if no restaurants
    if (wheelRestaurants.length === 0) {
      ctx.fillStyle = '#F8F9FA';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#6B7280';
      ctx.font = '16px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('No restaurants available', centerX, centerY);
      return;
    }

    // Clear canvas with subtle background
    ctx.fillStyle = '#F8F9FA';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw outer ring shadow
    ctx.save();
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius + 8, 0, 2 * Math.PI);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
    ctx.fill();
    ctx.restore();

    // Apply rotation
    ctx.save();
    ctx.translate(centerX, centerY);
    ctx.rotate(currentRotation);

    // Draw restaurant segments
    wheelRestaurants.forEach((restaurant, index) => {
      const startAngle = index * segmentAngle;
      const endAngle = (index + 1) * segmentAngle;
      const colors = restaurantColors[index % restaurantColors.length];

      // Draw main segment
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, radius, startAngle, endAngle);
      ctx.closePath();
      ctx.fillStyle = colors.bg;
      ctx.fill();

      // Add inner shadow for depth
      ctx.save();
      ctx.clip();
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, radius - 5, startAngle, endAngle);
      ctx.closePath();
      ctx.fillStyle = colors.shadow;
      ctx.fill();
      ctx.restore();

      // Add segment border
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, radius, startAngle, endAngle);
      ctx.closePath();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 3;
      ctx.stroke();

      // Draw restaurant name
      ctx.save();
      ctx.rotate(startAngle + segmentAngle / 2);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      
      const fontSize = Math.max(14, canvasSize / 20);
      ctx.font = `bold ${fontSize}px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`;
      
      // Enhanced text shadow for better readability
      ctx.shadowColor = 'rgba(0, 0, 0, 0.7)';
      ctx.shadowBlur = 4;
      ctx.shadowOffsetX = 2;
      ctx.shadowOffsetY = 2;
      
      // White text with strong contrast
      ctx.fillStyle = '#FFFFFF';

      const textRadius = radius * 0.65;
      const maxWidth = radius * 0.55;
      let displayName = restaurant.name;
      
      // Smart text truncation with better logic
      while (ctx.measureText(displayName).width > maxWidth && displayName.length > 3) {
        if (displayName.includes(' ')) {
          const words = displayName.split(' ');
          if (words.length > 2) {
            displayName = words.slice(0, 2).join(' ');
          } else if (words.length > 1) {
            displayName = words[0] + ' ' + words[1].charAt(0) + '.';
          } else {
            displayName = words[0].slice(0, 10) + '...';
          }
        } else {
          displayName = displayName.slice(0, -1);
        }
      }

      // Draw text with outline for extra visibility
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.8)';
      ctx.lineWidth = 3;
      ctx.strokeText(displayName, textRadius, 0);
      ctx.fillText(displayName, textRadius, 0);
      ctx.restore();

      // Add small cuisine indicator
      if (restaurant.types && restaurant.types.length > 0) {
        ctx.save();
        ctx.rotate(startAngle + segmentAngle / 2);
        ctx.fillStyle = colors.text;
        ctx.font = `${fontSize * 0.7}px -apple-system, BlinkMacSystemFont, Inter, sans-serif`;
        ctx.globalAlpha = 0.8;
        
        const cuisineText = restaurant.types[0].replace(/_/g, ' ');
        const truncatedCuisine = cuisineText.length > 12 ? cuisineText.slice(0, 12) + '...' : cuisineText;
        ctx.fillText(truncatedCuisine, textRadius * 0.5, 0);
        ctx.restore();
      }
    });

    ctx.restore();

    // Draw center hub with gradient
    const centerRadius = Math.max(25, canvasSize / 16);
    const centerGradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, centerRadius);
    centerGradient.addColorStop(0, '#FFFFFF');
    centerGradient.addColorStop(0.7, '#F8F9FA');
    centerGradient.addColorStop(1, '#E9ECEF');
    
    ctx.beginPath();
    ctx.arc(centerX, centerY, centerRadius, 0, 2 * Math.PI);
    ctx.fillStyle = centerGradient;
    ctx.fill();
    ctx.strokeStyle = '#DEE2E6';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Add spinning indicator in center
    if (isSpinning) {
      ctx.fillStyle = '#FF6B6B';
      ctx.font = `${centerRadius * 0.8}px -apple-system, BlinkMacSystemFont, Inter, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🎲', centerX, centerY);
    } else {
      ctx.fillStyle = '#6C757D';
      ctx.font = `bold ${centerRadius * 0.5}px -apple-system, BlinkMacSystemFont, Inter, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('SPIN', centerX, centerY);
    }

    // Draw pointer
    drawPointer(ctx, centerX, centerY, radius);

    // Highlight winning segment if spin is complete
    if (winningSegment !== null && !isSpinning) {
      highlightWinningSegment(ctx, centerX, centerY, radius, winningSegment);
    }
  }, [wheelRestaurants, currentRotation, winningSegment, isSpinning, canvasSize, segmentAngle]);

  const drawPointer = (ctx: CanvasRenderingContext2D, centerX: number, centerY: number, radius: number) => {
    const pointerLength = Math.max(25, canvasSize / 16);
    const pointerWidth = Math.max(12, canvasSize / 32);
    
    ctx.save();
    ctx.translate(centerX, centerY - radius - 8);
    
    // Pointer shadow
    ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
    ctx.shadowBlur = 5;
    ctx.shadowOffsetY = 2;
    
    // Main pointer shape
    ctx.beginPath();
    ctx.moveTo(0, pointerLength);
    ctx.lineTo(-pointerWidth / 2, 0);
    ctx.lineTo(pointerWidth / 2, 0);
    ctx.closePath();
    
    // Gradient fill
    const pointerGradient = ctx.createLinearGradient(0, 0, 0, pointerLength);
    pointerGradient.addColorStop(0, '#FF6B6B');
    pointerGradient.addColorStop(1, '#E55555');
    
    ctx.fillStyle = pointerGradient;
    ctx.fill();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2;
    ctx.stroke();
    
    ctx.restore();
  };

  const highlightWinningSegment = (ctx: CanvasRenderingContext2D, centerX: number, centerY: number, radius: number, segmentIndex: number) => {
    const startAngle = segmentIndex * segmentAngle;
    const endAngle = (segmentIndex + 1) * segmentAngle;
    
    ctx.save();
    ctx.translate(centerX, centerY);
    ctx.rotate(currentRotation);
    
    // Pulsing glow effect
    const time = Date.now() / 200;
    const glowIntensity = 0.3 + 0.2 * Math.sin(time);
    
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, radius + 5, startAngle, endAngle);
    ctx.closePath();
    ctx.fillStyle = `rgba(255, 215, 0, ${glowIntensity})`;
    ctx.fill();
    
    ctx.restore();
  };

  const getWinningSegment = (rotation: number): number => {
    // Normalize rotation to 0-2π range
    const normalizedRotation = ((rotation % (2 * Math.PI)) + (2 * Math.PI)) % (2 * Math.PI);
    
    // Calculate which segment the pointer is on (pointer is at top, so we need to account for that)
    const pointerAngle = (2 * Math.PI - normalizedRotation + Math.PI / 2) % (2 * Math.PI);
    const segmentIndex = Math.floor(pointerAngle / segmentAngle);
    
    return Math.min(segmentIndex, wheelRestaurants.length - 1);
  };

  const handleSpin = () => {
    if (isSpinning || wheelRestaurants.length === 0) return;
    
    onSpinStart();
    setSelectedRestaurant(null);
    setWinningSegment(null);
    setShowConfetti(false);
    
    // Play spin sound
    soundEffects.playSpinSound();
    
    // Random spin parameters for natural feel
    const baseSpins = 3 + Math.random() * 2; // 3-5 full rotations
    const finalAngle = Math.random() * 2 * Math.PI;
    const totalRotation = baseSpins * 2 * Math.PI + finalAngle;
    
    let startTime = Date.now();
    let initialVelocity = 0.3; // Radians per frame
    const deceleration = 0.98;
    let currentVel = initialVelocity;
    let totalRot = 0;
    
    setSpinVelocity(currentVel);
    setIsDecelerating(false);

    const animate = () => {
      const elapsed = Date.now() - startTime;
      
      if (totalRot < totalRotation && currentVel > 0.01) {
        // Continue spinning with deceleration
        if (elapsed > 1000) { // Start decelerating after 1 second
          currentVel *= deceleration;
          setIsDecelerating(true);
        }
        
        totalRot += currentVel;
        setCurrentRotation(prev => prev + currentVel);
        setSpinVelocity(currentVel);
        
        animationFrameRef.current = requestAnimationFrame(animate);
      } else {
        // Spin complete
        setSpinVelocity(0);
        setIsDecelerating(false);
        
        const winner = getWinningSegment(currentRotation);
        setWinningSegment(winner);
        setSelectedRestaurant(wheelRestaurants[winner]);
        setShowConfetti(true);
        
        // Play success sound and complete callback
        setTimeout(() => {
          soundEffects.playSuccessSound();
          onSpinComplete(wheelRestaurants[winner]);
        }, 500);
      }
    };
    
    animate();
  };

  // Draw wheel on every update
  useEffect(() => {
    drawWheel();
  }, [drawWheel]);

  // Cleanup animation on unmount
  useEffect(() => {
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, []);

  return (
    <div className="flex flex-col items-center space-y-6">
      {/* Restaurant count indicator */}
      <div className="text-center">
        <p className="text-sm text-gray-600 mb-2">
          Considering {wheelRestaurants.length} restaurant{wheelRestaurants.length !== 1 ? 's' : ''}
        </p>
        <div className="flex flex-wrap justify-center gap-2 max-w-md">
          {wheelRestaurants.map((restaurant, index) => (
            <span
              key={restaurant.place_id}
              className={`text-xs px-2 py-1 rounded-full ${
                winningSegment === index && !isSpinning
                  ? 'bg-yellow-200 text-yellow-800 font-medium'
                  : 'bg-gray-100 text-gray-600'
              }`}
            >
              {restaurant.name.length > 15 ? restaurant.name.slice(0, 15) + '...' : restaurant.name}
            </span>
          ))}
        </div>
      </div>

      {/* Spinning wheel */}
      <div className="relative">
        <canvas
          ref={canvasRef}
          width={canvasSize}
          height={canvasSize}
          className={`rounded-full shadow-2xl cursor-pointer transition-all duration-300 ${
            isSpinning ? 'shadow-orange-200' : 'hover:shadow-orange-100'
          }`}
          onClick={handleSpin}
        />
        
        {/* Spin button overlay */}
        {!isSpinning && (
          <button
            onClick={handleSpin}
            className="absolute inset-0 rounded-full flex items-center justify-center bg-transparent hover:bg-black/5 transition-colors"
            disabled={wheelRestaurants.length === 0}
          >
            <span className="sr-only">Spin the wheel</span>
          </button>
        )}
      </div>

      {/* Spin status */}
      <div className="text-center min-h-[60px] flex flex-col justify-center">
        {isSpinning ? (
          <div className="space-y-2">
            <p className="text-lg font-medium text-orange-600">
              Spinning the wheel...
            </p>
            <div className="w-32 h-1 bg-gray-200 rounded-full mx-auto overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-orange-500 to-red-500 rounded-full transition-all duration-100"
                style={{ width: `${Math.max(10, (1 - spinVelocity / 0.3) * 100)}%` }}
              />
            </div>
          </div>
        ) : selectedRestaurant ? (
          <div className="space-y-2 animate-bounce-in">
            <p className="text-lg font-medium text-green-600">
              🎉 Winner: {selectedRestaurant.name}!
            </p>
            <p className="text-sm text-gray-600">
              Click below to see details
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            <p className="text-lg font-medium text-gray-700">
              Ready to discover your next meal?
            </p>
            <p className="text-sm text-gray-500">
              Click the wheel to spin!
            </p>
          </div>
        )}
      </div>
    </div>
  );
}