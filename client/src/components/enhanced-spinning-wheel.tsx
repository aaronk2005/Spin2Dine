import { useRef, useEffect, useState, useCallback } from "react";
import type { Restaurant } from "@/types/restaurant";
import { soundEffects } from "@/lib/sound-effects";

interface EnhancedSpinningWheelProps {
  restaurants: Restaurant[];
  onSpinComplete: (restaurant: Restaurant) => void;
  isSpinning: boolean;
  onSpinStart: () => void;
}

export function EnhancedSpinningWheel({
  restaurants,
  onSpinComplete,
  isSpinning,
  onSpinStart,
}: EnhancedSpinningWheelProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const animationFrameRef = useRef<number>();
  const [currentRotation, setCurrentRotation] = useState(0);
  const [animationSpeed, setAnimationSpeed] = useState(0);
  const [selectedRestaurant, setSelectedRestaurant] = useState<Restaurant | null>(null);
  const [winningSegment, setWinningSegment] = useState<number | null>(null);
  const [showWinnerName, setShowWinnerName] = useState(false);

  const segments = restaurants.slice(0, 12); // Limit to 12 for optimal visibility
  const segmentAngle = segments.length > 0 ? (2 * Math.PI) / segments.length : 0;

  // Enhanced color palette with better contrast
  const segmentColors = [
    "#FF6B35", "#F7931E", "#FFD23F", "#06FFA5", "#118AB2", "#073B4C",
    "#E63946", "#F77F00", "#FCBF49", "#8ECAE6", "#219EBC", "#023047",
  ];

  const getCanvasSize = () => {
    if (typeof window !== 'undefined') {
      const width = window.innerWidth;
      if (width < 640) return 280; // mobile
      if (width < 768) return 350; // tablet
      if (width < 1024) return 400; // desktop small
      return 450; // desktop large
    }
    return 400;
  };

  const [canvasSize, setCanvasSize] = useState(getCanvasSize);

  useEffect(() => {
    const handleResize = () => setCanvasSize(getCanvasSize());
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const drawWheel = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || segments.length === 0) {
      console.log("Cannot draw wheel - canvas:", !!canvas, "segments:", segments.length);
      return;
    }

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = Math.min(centerX, centerY) - 30;

    // Clear canvas with better background
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw outer glow
    const outerGlow = ctx.createRadialGradient(centerX, centerY, radius - 10, centerX, centerY, radius + 30);
    outerGlow.addColorStop(0, "rgba(255, 107, 53, 0.3)");
    outerGlow.addColorStop(1, "rgba(255, 107, 53, 0)");
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius + 30, 0, 2 * Math.PI);
    ctx.fillStyle = outerGlow;
    ctx.fill();

    // Draw segments with enhanced visuals
    segments.forEach((restaurant, index) => {
      const startAngle = (index * segmentAngle) + currentRotation;
      const endAngle = ((index + 1) * segmentAngle) + currentRotation;
      const color = segmentColors[index % segmentColors.length];

      // Create gradient for depth
      const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius);
      gradient.addColorStop(0, adjustBrightness(color, 0.3));
      gradient.addColorStop(0.7, color);
      gradient.addColorStop(1, adjustBrightness(color, -0.2));

      // Draw segment
      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.arc(centerX, centerY, radius, startAngle, endAngle);
      ctx.closePath();
      ctx.fillStyle = gradient;
      ctx.fill();

      // Enhanced border
      ctx.strokeStyle = "rgba(255, 255, 255, 0.9)";
      ctx.lineWidth = 3;
      ctx.stroke();

      // Inner accent
      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.arc(centerX, centerY, radius * 0.85, startAngle, endAngle);
      ctx.closePath();
      ctx.strokeStyle = "rgba(255, 255, 255, 0.3)";
      ctx.lineWidth = 1;
      ctx.stroke();

      // Show restaurant names on all segments
      ctx.save();
      ctx.translate(centerX, centerY);
      const textAngle = startAngle + segmentAngle / 2;
      
      // Avoid upside-down text
      let displayAngle = textAngle;
      let textRadius = radius * 0.65;
      const normalizedAngle = textAngle % (2 * Math.PI);
      
      if (normalizedAngle > Math.PI / 2 && normalizedAngle < 3 * Math.PI / 2) {
        displayAngle = textAngle + Math.PI;
        textRadius = radius * 0.65;
      }
      
      ctx.rotate(displayAngle);
      ctx.fillStyle = "white";
      ctx.font = `bold ${Math.max(10, Math.min(16, radius / 20))}px system-ui, -apple-system, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.shadowColor = "rgba(0, 0, 0, 0.8)";
      ctx.shadowBlur = 3;
      ctx.shadowOffsetX = 1;
      ctx.shadowOffsetY = 1;
      
      const maxLength = Math.floor(radius / 15);
      const displayName = restaurant.name.length > maxLength 
        ? restaurant.name.substring(0, maxLength - 3) + "..."
        : restaurant.name;
      
      ctx.fillText(displayName, textRadius, 0);
      ctx.restore();

      // Rating indicator only for winning segment
      if (showWinnerName && winningSegment === index && !isSpinning && restaurant.rating) {
        ctx.save();
        ctx.translate(centerX, centerY);
        const textAngle = startAngle + segmentAngle / 2;
        ctx.rotate(textAngle);
        
        ctx.shadowColor = "transparent";
        ctx.beginPath();
        ctx.arc(radius * 0.6 - 40, -15, 5, 0, 2 * Math.PI);
        const ratingColor = restaurant.rating >= 4.5 ? "#10B981" : 
                           restaurant.rating >= 4.0 ? "#F59E0B" : "#EF4444";
        ctx.fillStyle = ratingColor;
        ctx.fill();
        ctx.strokeStyle = "white";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
      }
    });

    // Enhanced center circle
    const centerGradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, 50);
    centerGradient.addColorStop(0, "#ffffff");
    centerGradient.addColorStop(0.7, "#f8f9fa");
    centerGradient.addColorStop(1, "#e9ecef");
    
    ctx.beginPath();
    ctx.arc(centerX, centerY, 50, 0, 2 * Math.PI);
    ctx.fillStyle = centerGradient;
    ctx.fill();
    ctx.strokeStyle = "#FF6B35";
    ctx.lineWidth = 5;
    ctx.stroke();

    // Center logo
    ctx.fillStyle = "#FF6B35";
    ctx.font = `bold ${Math.max(12, radius / 25)}px Inter, sans-serif`;
    ctx.textAlign = "center";
    ctx.shadowColor = "transparent";
    ctx.fillText("SPIN", centerX, centerY - 5);
    ctx.font = `${Math.max(8, radius / 35)}px Inter, sans-serif`;
    ctx.fillText("2DINE", centerX, centerY + 12);

    // Draw enhanced pointer
    drawPointer(ctx, centerX, centerY, radius);
  }, [segments, currentRotation, canvasSize]);

  const drawPointer = (ctx: CanvasRenderingContext2D, centerX: number, centerY: number, radius: number) => {
    ctx.save();
    ctx.translate(centerX, centerY);
    
    // Pointer shadow
    ctx.beginPath();
    ctx.moveTo(radius - 15, 0);
    ctx.lineTo(radius + 25, -15);
    ctx.lineTo(radius + 25, 15);
    ctx.closePath();
    ctx.fillStyle = "rgba(0, 0, 0, 0.3)";
    ctx.fill();
    
    // Main pointer
    ctx.beginPath();
    ctx.moveTo(radius - 20, 0);
    ctx.lineTo(radius + 20, -12);
    ctx.lineTo(radius + 20, 12);
    ctx.closePath();
    
    const pointerGradient = ctx.createLinearGradient(radius - 20, 0, radius + 20, 0);
    pointerGradient.addColorStop(0, "#FF6B35");
    pointerGradient.addColorStop(1, "#E76F51");
    ctx.fillStyle = pointerGradient;
    ctx.fill();
    ctx.strokeStyle = "white";
    ctx.lineWidth = 2;
    ctx.stroke();
    
    ctx.restore();
  };

  const adjustBrightness = (color: string, amount: number) => {
    const num = parseInt(color.replace("#", ""), 16);
    const amt = Math.round(2.55 * amount * 100);
    const R = (num >> 16) + amt;
    const G = (num >> 8 & 0x00FF) + amt;
    const B = (num & 0x0000FF) + amt;
    return "#" + (0x1000000 + (R < 255 ? R < 1 ? 0 : R : 255) * 0x10000 +
      (G < 255 ? G < 1 ? 0 : G : 255) * 0x100 +
      (B < 255 ? B < 1 ? 0 : B : 255)).toString(16).slice(1);
  };

  const handleSpin = async () => {
    console.log("Spin button clicked, segments:", segments.length, segments);
    if (isSpinning || segments.length === 0) {
      console.log("Cannot spin - isSpinning:", isSpinning, "segments length:", segments.length);
      return;
    }

    // Reset winner display
    setShowWinnerName(false);
    setWinningSegment(null);
    setSelectedRestaurant(null);

    onSpinStart();
    soundEffects.enableAudio();
    await soundEffects.playSpinSound();

    const selectedIndex = Math.floor(Math.random() * segments.length);
    const baseSpins = 5 + Math.random() * 3;
    const targetAngle = (selectedIndex * segmentAngle) + (segmentAngle / 2);
    const totalRotation = baseSpins * (2 * Math.PI) + targetAngle;

    const finalRotation = currentRotation + totalRotation;
    const duration = 3000; // 3 seconds
    const startTime = Date.now();
    const startRotation = currentRotation;

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      // Easing function for smooth deceleration
      const easeOut = 1 - Math.pow(1 - progress, 3);
      const newRotation = startRotation + (totalRotation * easeOut);
      
      setCurrentRotation(newRotation);
      setAnimationSpeed(0.3 * (1 - progress));
      
      if (progress < 1) {
        animationFrameRef.current = requestAnimationFrame(animate);
      } else {
        console.log("Animation complete - selected restaurant:", segments[selectedIndex]);
        setCurrentRotation(finalRotation);
        setAnimationSpeed(0);
        setWinningSegment(selectedIndex);
        setSelectedRestaurant(segments[selectedIndex]);
        soundEffects.playSuccessSound();
        onSpinComplete(segments[selectedIndex]);
      }
    };

    animate();
  };

  useEffect(() => {
    drawWheel();
  }, [drawWheel]);

  useEffect(() => {
    if (canvasRef.current) {
      canvasRef.current.width = canvasSize;
      canvasRef.current.height = canvasSize;
      drawWheel();
    }
  }, [canvasSize, drawWheel]);

  // Cleanup animation frame on unmount
  useEffect(() => {
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, []);

  return (
    <div className="relative flex flex-col items-center justify-center py-4 sm:py-8">
      {/* Responsive Wheel Container */}
      <div 
        ref={containerRef}
        className="relative flex items-center justify-center"
      >
        {/* Ambient Glow */}
        <div className="absolute inset-0 bg-gradient-to-r from-orange-400/20 via-red-400/20 to-orange-400/20 rounded-full blur-2xl animate-pulse"></div>
        
        {/* Canvas */}
        <canvas
          ref={canvasRef}
          className={`
            relative z-10 drop-shadow-2xl transition-all duration-500
            ${isSpinning ? 'brightness-105' : 'hover:scale-105'}
          `}
          style={{ 
            width: canvasSize,
            height: canvasSize,
            imageRendering: 'crisp-edges'
          }}
        />
        
        {/* Spinning Effects */}
        {isSpinning && (
          <>
            <div className="absolute inset-0 rounded-full bg-gradient-conic from-transparent via-white/10 to-transparent animate-spin pointer-events-none"></div>
            <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-orange-400 animate-spin-fast pointer-events-none"></div>
          </>
        )}
      </div>
      
      {/* Enhanced Controls */}
      <div className="mt-6 sm:mt-8 flex flex-col items-center space-y-4">
        <button
          onClick={handleSpin}
          disabled={isSpinning}
          className={`
            group relative overflow-hidden px-8 py-4 rounded-full font-bold text-lg
            transition-all duration-300 transform-gpu min-w-[200px]
            ${isSpinning 
              ? 'bg-gray-400 dark:bg-gray-600 cursor-not-allowed text-gray-200 dark:text-gray-400' 
              : `bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 
                 text-white shadow-lg hover:shadow-2xl hover:scale-105 active:scale-95
                 dark:from-orange-600 dark:to-red-600 dark:hover:from-orange-700 dark:hover:to-red-700`
            }
          `}
        >
          {/* Shimmer Effect */}
          {!isSpinning && (
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent 
                           -skew-x-12 translate-x-[-200%] group-hover:translate-x-[200%] transition-transform duration-1000"></div>
          )}
          
          <span className="relative z-10 flex items-center justify-center space-x-3">
            {isSpinning ? (
              <>
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                <span>Spinning...</span>
              </>
            ) : (
              <>
                <span className="text-xl">🎲</span>
                <span>SPIN THE WHEEL!</span>
              </>
            )}
          </span>
        </button>
        
        {/* Restaurant Count & Status */}
        <div className="flex flex-col items-center space-y-2 text-center">
          <div className="text-sm font-medium text-gray-600 dark:text-gray-400">
            {segments.length} restaurants ready to discover
          </div>
          {selectedRestaurant && (
            <div className="text-xs text-orange-600 dark:text-orange-400 font-medium">
              Last selected: {selectedRestaurant.name}
            </div>
          )}
        </div>
      </div>
      
      {/* Floating Particles */}
      {isSpinning && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {[...Array(8)].map((_, i) => (
            <div
              key={i}
              className="absolute w-2 h-2 bg-orange-400 rounded-full animate-bounce"
              style={{
                left: `${15 + (i * 10)}%`,
                top: `${25 + (i * 8)}%`,
                animationDelay: `${i * 0.15}s`,
                animationDuration: `${2 + (i * 0.2)}s`
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}