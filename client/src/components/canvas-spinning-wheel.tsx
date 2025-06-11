import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import type { Restaurant } from "@/types/restaurant";

interface CanvasSpinningWheelProps {
  restaurants: Restaurant[];
  onSpinComplete: (restaurant: Restaurant) => void;
  isSpinning: boolean;
  onSpinStart: () => void;
  title?: string;
  subtitle?: string;
}

export function CanvasSpinningWheel({
  restaurants,
  onSpinComplete,
  isSpinning,
  onSpinStart,
  title = "Spin the Wheel",
  subtitle = "Discover your perfect choice"
}: CanvasSpinningWheelProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [rotation, setRotation] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);

  // Use all restaurants, limit display for readability
  const wheelItems = restaurants.slice(0, 20);

  // Enhanced color palette for better visuals
  const colors = [
    '#3B82F6', '#8B5CF6', '#06B6D4', '#10B981', '#F59E0B', '#EF4444',
    '#8350E6', '#06B6D4', '#10B981', '#F59E0B', '#EF4444', '#3B82F6',
    '#EC4899', '#F97316', '#84CC16', '#6366F1', '#14B8A6', '#F43F5E',
    '#A855F7', '#0EA5E9'
  ];

  const drawWheel = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = Math.min(centerX, centerY) - 10;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (wheelItems.length === 0) {
      ctx.fillStyle = '#64748B';
      ctx.font = 'bold 20px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('No options available', centerX, centerY);
      return;
    }

    const anglePerSegment = (2 * Math.PI) / wheelItems.length;

    // Draw segments (starting from top and going clockwise)
    wheelItems.forEach((item, index) => {
      const startAngle = index * anglePerSegment + rotation - Math.PI / 2; // Start from top
      const endAngle = (index + 1) * anglePerSegment + rotation - Math.PI / 2;

      // Draw segment
      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.arc(centerX, centerY, radius, startAngle, endAngle);
      ctx.closePath();
      
      // Highlight selected segment
      if (index === selectedIndex) {
        ctx.fillStyle = '#FFD700';
        ctx.shadowColor = '#FFD700';
        ctx.shadowBlur = 20;
      } else {
        ctx.fillStyle = colors[index % colors.length];
        ctx.shadowColor = 'transparent';
        ctx.shadowBlur = 0;
      }
      
      ctx.fill();

      // Add segment border
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 3;
      ctx.stroke();

      // Draw text perpendicular to segment for better fit
      const textAngle = startAngle + anglePerSegment / 2;
      const textRadius = radius * 0.65;
      const textX = centerX + Math.cos(textAngle) * textRadius;
      const textY = centerY + Math.sin(textAngle) * textRadius;

      ctx.save();
      ctx.translate(textX, textY);
      
      // Make text perpendicular to the radius (radial orientation)
      let textRotation = textAngle;
      
      // Flip text if it would be upside down (bottom half of wheel)
      if (textAngle > Math.PI / 2 && textAngle < 3 * Math.PI / 2) {
        textRotation += Math.PI;
      }
      
      ctx.rotate(textRotation);
      
      // Enhanced text styling with better contrast and premium font
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = 'rgba(0,0,0,0.9)';
      ctx.lineWidth = 2.5;
      ctx.font = 'bold 16px system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = 'rgba(0,0,0,0.7)';
      ctx.shadowBlur = 4;
      ctx.shadowOffsetX = 1;
      ctx.shadowOffsetY = 1;
      
      // Increased width for radial text layout
      const maxWidth = Math.max(120, (radius * 1.5) / wheelItems.length);
      let text = typeof item === 'string' ? item : item.name;
      
      // More generous truncation for perpendicular text
      const maxLength = 20; // Increased maximum characters
      if (text.length > maxLength) {
        text = text.substring(0, maxLength - 3) + "...";
      }
      
      const textWidth = ctx.measureText(text).width;
      
      if (textWidth > maxWidth) {
        const words = text.split(' ');
        if (words.length > 1 && !text.includes('...')) {
          // Multi-word: split into two lines with better spacing
          const midPoint = Math.ceil(words.length / 2);
          const firstLine = words.slice(0, midPoint).join(' ');
          const secondLine = words.slice(midPoint).join(' ');
          
          // Add text stroke for better readability
          ctx.strokeText(firstLine, 0, -10);
          ctx.fillText(firstLine, 0, -10);
          ctx.strokeText(secondLine, 0, 10);
          ctx.fillText(secondLine, 0, 10);
        } else {
          // Single word or already truncated: use smaller font with stroke
          ctx.font = 'bold 12px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
          ctx.strokeText(text, 0, 0);
          ctx.fillText(text, 0, 0);
        }
      } else {
        // Normal text with stroke for better visibility
        ctx.strokeText(text, 0, 0);
        ctx.fillText(text, 0, 0);
      }
      ctx.restore();
    });

    // Draw center circle with enhanced design
    ctx.beginPath();
    ctx.arc(centerX, centerY, 35, 0, 2 * Math.PI);
    const centerGradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, 35);
    centerGradient.addColorStop(0, '#374151');
    centerGradient.addColorStop(1, '#1F2937');
    ctx.fillStyle = centerGradient;
    ctx.fill();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 4;
    ctx.stroke();

    // Add subtle center design
    ctx.beginPath();
    ctx.arc(centerX, centerY, 15, 0, 2 * Math.PI);
    ctx.fillStyle = '#4F46E5';
    ctx.fill();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Draw pointer
    drawPointer(ctx, centerX, centerY);
  }, [wheelItems, rotation, selectedIndex, colors]);

  const drawPointer = (ctx: CanvasRenderingContext2D, centerX: number, centerY: number) => {
    const pointerLength = 50;
    const pointerWidth = 20;
    
    ctx.save();
    ctx.translate(centerX, centerY);
    
    // Pointer shadow
    ctx.shadowColor = 'rgba(0,0,0,0.4)';
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 3;
    
    // Pointer shape pointing downward to wheel
    ctx.beginPath();
    ctx.moveTo(0, -pointerLength - 30); // Point at top
    ctx.lineTo(-pointerWidth, -30); // Left base
    ctx.lineTo(pointerWidth, -30); // Right base
    ctx.closePath();
    
    // Modern gradient fill
    const gradient = ctx.createLinearGradient(0, -pointerLength - 30, 0, -30);
    gradient.addColorStop(0, '#6366F1');
    gradient.addColorStop(0.5, '#4F46E5');
    gradient.addColorStop(1, '#3730A3');
    ctx.fillStyle = gradient;
    ctx.fill();
    
    // Clean border
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2;
    ctx.stroke();
    
    // Add a sleek circle at the base
    ctx.beginPath();
    ctx.arc(0, -30, 6, 0, 2 * Math.PI);
    const baseGradient = ctx.createRadialGradient(0, -30, 0, 0, -30, 6);
    baseGradient.addColorStop(0, '#FFFFFF');
    baseGradient.addColorStop(1, '#E5E7EB');
    ctx.fillStyle = baseGradient;
    ctx.fill();
    ctx.strokeStyle = '#6366F1';
    ctx.lineWidth = 1;
    ctx.stroke();
    
    ctx.restore();
  };

  const spin = () => {
    if (isAnimating || wheelItems.length === 0) return;

    onSpinStart();
    setIsAnimating(true);
    setSelectedIndex(-1);

    // Random spin between 5-10 full rotations plus random angle
    const minSpins = 5;
    const maxSpins = 10;
    const spins = Math.random() * (maxSpins - minSpins) + minSpins;
    const finalRotation = rotation + spins * 2 * Math.PI;

    // Calculate which segment the pointer lands on
    const anglePerSegment = (2 * Math.PI) / wheelItems.length;
    
    // Normalize the final rotation
    const normalizedRotation = ((finalRotation % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
    
    // Calculate which segment the pointer (at top) is pointing to
    // The wheel rotates clockwise, segments are drawn starting from top going clockwise
    // We need to find which segment is at the 12 o'clock position after rotation
    const adjustedRotation = (2 * Math.PI - normalizedRotation) % (2 * Math.PI);
    const selectedIdx = Math.floor(adjustedRotation / anglePerSegment) % wheelItems.length;
    
    console.log('Wheel Debug:', {
      finalRotation: finalRotation,
      normalizedRotation: normalizedRotation,
      adjustedRotation: adjustedRotation,
      anglePerSegment: anglePerSegment,
      selectedIdx: selectedIdx,
      totalSegments: wheelItems.length,
      selectedItem: wheelItems[selectedIdx]?.name || wheelItems[selectedIdx],
      allItems: wheelItems.map((item, i) => ({ index: i, name: item.name || item }))
    });

    // Animate the wheel
    const startTime = Date.now();
    const duration = 4000; // 4 seconds

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      // Easing function for natural deceleration
      const easeOut = 1 - Math.pow(1 - progress, 3);
      const currentRotation = rotation + (finalRotation - rotation) * easeOut;
      
      setRotation(currentRotation);

      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        setSelectedIndex(selectedIdx);
        setTimeout(() => {
          setIsAnimating(false);
          onSpinComplete(wheelItems[selectedIdx]);
        }, 1000);
      }
    };

    requestAnimationFrame(animate);
  };

  useEffect(() => {
    drawWheel();
  }, [drawWheel]);

  return (
    <div className="flex flex-col items-center justify-center space-y-8">
      <div className="text-center">
        <h3 className="text-2xl font-bold text-slate-800 mb-2">{title}</h3>
        <p className="text-slate-600">{subtitle}</p>
      </div>

      {/* Restaurant count */}
      <div className="text-center">
        <p className="text-sm text-gray-600 mb-4">
          {restaurants.length} option{restaurants.length !== 1 ? 's' : ''} available
        </p>
        <div className="flex flex-wrap justify-center gap-2 max-w-2xl">
          {restaurants.slice(0, 8).map((restaurant, index) => (
            <span
              key={restaurant.place_id || index}
              className="text-xs px-3 py-1 rounded-full bg-blue-100 text-blue-600 font-medium"
            >
              {restaurant.name.length > 12 ? restaurant.name.slice(0, 12) + '...' : restaurant.name}
            </span>
          ))}
          {restaurants.length > 8 && (
            <span className="text-xs px-3 py-1 rounded-full bg-purple-100 text-purple-600 font-medium">
              +{restaurants.length - 8} more
            </span>
          )}
        </div>
      </div>

      {/* Wheel */}
      <div className="relative w-full max-w-md mx-auto px-4">
        <canvas
          ref={canvasRef}
          width={400}
          height={400}
          className="w-full h-auto max-w-[400px] rounded-full shadow-2xl cursor-pointer border-4 border-white touch-manipulation"
          onClick={spin}
          onTouchStart={spin}
          style={{ touchAction: 'manipulation' }}
        />

      </div>

      <div className="w-full max-w-sm mx-auto px-4">
        <Button
          onClick={spin}
          disabled={isAnimating || wheelItems.length === 0}
          className="w-full px-8 py-4 text-lg font-bold bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white rounded-2xl shadow-lg transform transition-all duration-200 hover:scale-105 disabled:opacity-50 disabled:scale-100 min-h-[56px] touch-manipulation"
        >
          {isAnimating ? (
            <div className="flex items-center justify-center space-x-3">
              <div className="animate-spin rounded-full h-6 w-6 border-2 border-white border-t-transparent"></div>
              <span>Spinning...</span>
            </div>
          ) : (
            "🎯 SPIN THE WHEEL"
          )}
        </Button>
      </div>

      {selectedIndex >= 0 && (
        <div className="text-center animate-bounce">
          <div className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white px-6 py-3 rounded-full text-lg font-bold shadow-lg">
            🎉 {wheelItems[selectedIndex]?.name}
          </div>
        </div>
      )}
    </div>
  );
}