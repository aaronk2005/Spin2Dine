import { useCallback, useEffect, useRef, useState } from "react";
import type { Restaurant } from "@/types/restaurant";
import { soundEffects } from "@/lib/sound-effects";

interface ModernSpinningWheelProps {
  restaurants: Restaurant[];
  onSpinComplete: (restaurant: Restaurant) => void;
  isSpinning: boolean;
  onSpinStart: () => void;
}

export function ModernSpinningWheel({
  restaurants,
  onSpinComplete,
  isSpinning,
  onSpinStart,
}: ModernSpinningWheelProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationFrameRef = useRef<number>();
  const [currentRotation, setCurrentRotation] = useState(0);
  const [selectedRestaurant, setSelectedRestaurant] = useState<Restaurant | null>(null);
  const [winningSegment, setWinningSegment] = useState<number | null>(null);
  const [showWinnerName, setShowWinnerName] = useState(false);
  const [canvasSize, setCanvasSize] = useState(400);

  const segments = restaurants.slice(0, 8); // Modern design with 8 segments max
  const segmentAngle = segments.length > 0 ? (2 * Math.PI) / segments.length : 0;

  // Modern color palette - gradients and vibrant colors
  const modernColors = [
    { primary: '#6366f1', secondary: '#8b5cf6' }, // Purple gradient
    { primary: '#f59e0b', secondary: '#f97316' }, // Orange gradient
    { primary: '#10b981', secondary: '#059669' }, // Green gradient
    { primary: '#ef4444', secondary: '#dc2626' }, // Red gradient
    { primary: '#3b82f6', secondary: '#2563eb' }, // Blue gradient
    { primary: '#ec4899', secondary: '#d946ef' }, // Pink gradient
    { primary: '#84cc16', secondary: '#65a30d' }, // Lime gradient
    { primary: '#06b6d4', secondary: '#0891b2' }, // Cyan gradient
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
        setCanvasSize(400);
      }
    };

    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  const drawWheel = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || segments.length === 0) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = Math.min(centerX, centerY) - 20;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Apply rotation
    ctx.save();
    ctx.translate(centerX, centerY);
    ctx.rotate(currentRotation);

    // Draw segments with modern gradients
    segments.forEach((restaurant, index) => {
      const startAngle = index * segmentAngle;
      const endAngle = (index + 1) * segmentAngle;
      const colorPair = modernColors[index % modernColors.length];

      // Create gradient for each segment
      const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, radius);
      gradient.addColorStop(0, colorPair.primary);
      gradient.addColorStop(1, colorPair.secondary);

      // Draw segment
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, radius, startAngle, endAngle);
      ctx.closePath();
      ctx.fillStyle = gradient;
      ctx.fill();

      // Add subtle border
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Add restaurant name with proper centering
      ctx.save();
      ctx.rotate(startAngle + segmentAngle / 2);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#ffffff";
      ctx.font = `bold ${Math.max(14, canvasSize / 20)}px Inter, -apple-system, BlinkMacSystemFont, sans-serif`;
      ctx.shadowColor = 'rgba(0,0,0,0.7)';
      ctx.shadowBlur = 3;
      ctx.shadowOffsetX = 1;
      ctx.shadowOffsetY = 1;

      const textRadius = radius * 0.65;
      const maxWidth = radius * 0.5;
      let text = restaurant.name;
      
      // Improved text truncation with better readability
      let fontSize = Math.max(14, canvasSize / 20);
      ctx.font = `bold ${fontSize}px Inter, sans-serif`;
      
      while (ctx.measureText(text).width > maxWidth && text.length > 3) {
        if (text.includes(' ')) {
          const words = text.split(' ');
          if (words.length > 2) {
            text = words.slice(0, 2).join(' ');
          } else if (words[0].length > 8) {
            text = words[0].slice(0, 8) + '...';
          } else {
            text = words[0];
          }
        } else {
          text = text.slice(0, -1);
        }
      }

      // Position text in center of segment
      ctx.fillText(text, textRadius, 0);
      ctx.restore();
    });

    ctx.restore();

    // Draw modern center circle with glassmorphism effect
    const centerRadius = 40;
    const centerGradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, centerRadius);
    centerGradient.addColorStop(0, 'rgba(255, 255, 255, 0.9)');
    centerGradient.addColorStop(1, 'rgba(255, 255, 255, 0.7)');
    
    ctx.beginPath();
    ctx.arc(centerX, centerY, centerRadius, 0, 2 * Math.PI);
    ctx.fillStyle = centerGradient;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Add center logo/icon
    ctx.fillStyle = '#6366f1';
    ctx.font = `${centerRadius * 0.6}px Inter, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🎯', centerX, centerY);

    // Draw modern pointer (triangle with glow)
    drawModernPointer(ctx, centerX, centerY, radius);

    // Highlight winning segment
    if (winningSegment !== null && showWinnerName) {
      highlightWinningSegment(ctx, centerX, centerY, radius, winningSegment);
    }
  }, [segments, currentRotation, winningSegment, showWinnerName, canvasSize, segmentAngle]);

  const drawModernPointer = (ctx: CanvasRenderingContext2D, centerX: number, centerY: number, radius: number) => {
    const pointerLength = 30;
    const pointerWidth = 15;
    
    ctx.save();
    ctx.translate(centerX, centerY - radius - 10);
    
    // Glow effect
    ctx.shadowColor = '#6366f1';
    ctx.shadowBlur = 10;
    
    // Main pointer
    ctx.beginPath();
    ctx.moveTo(0, pointerLength);
    ctx.lineTo(-pointerWidth / 2, 0);
    ctx.lineTo(pointerWidth / 2, 0);
    ctx.closePath();
    
    const pointerGradient = ctx.createLinearGradient(0, 0, 0, pointerLength);
    pointerGradient.addColorStop(0, '#8b5cf6');
    pointerGradient.addColorStop(1, '#6366f1');
    
    ctx.fillStyle = pointerGradient;
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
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
    
    // Glowing highlight
    ctx.shadowColor = '#fbbf24';
    ctx.shadowBlur = 20;
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 6;
    
    ctx.beginPath();
    ctx.arc(0, 0, radius + 5, startAngle, endAngle);
    ctx.stroke();
    
    ctx.restore();
  };

  const handleSpin = async () => {
    if (isSpinning || segments.length === 0) return;

    setShowWinnerName(false);
    setWinningSegment(null);
    setSelectedRestaurant(null);

    onSpinStart();
    soundEffects.enableAudio();
    await soundEffects.playSpinSound();

    const selectedIndex = Math.floor(Math.random() * segments.length);
    const baseSpins = 4 + Math.random() * 2; // Fewer spins for modern feel
    const targetAngle = (selectedIndex * segmentAngle) + (segmentAngle / 2);
    const totalRotation = baseSpins * (2 * Math.PI) + targetAngle;

    const finalRotation = currentRotation + totalRotation;
    const duration = 2500; // Faster animation
    const startTime = Date.now();
    const startRotation = currentRotation;

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      // Modern easing with bounce
      const easeOut = 1 - Math.pow(1 - progress, 4);
      const newRotation = startRotation + (totalRotation * easeOut);
      
      setCurrentRotation(newRotation);
      
      if (progress < 1) {
        animationFrameRef.current = requestAnimationFrame(animate);
      } else {
        setCurrentRotation(finalRotation);
        setWinningSegment(selectedIndex);
        setSelectedRestaurant(segments[selectedIndex]);
        
        // Show winner with delay for dramatic effect
        setTimeout(() => {
          setShowWinnerName(true);
          soundEffects.playSuccessSound();
          onSpinComplete(segments[selectedIndex]);
        }, 500);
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

  useEffect(() => {
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, []);

  return (
    <div className="flex flex-col items-center space-y-8">
      {/* Modern Wheel Container */}
      <div className="relative">
        <div className="relative p-4 rounded-full bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-900 shadow-2xl">
          <canvas
            ref={canvasRef}
            width={canvasSize}
            height={canvasSize}
            className="rounded-full shadow-inner"
            style={{ filter: 'drop-shadow(0 0 20px rgba(99, 102, 241, 0.3))' }}
          />
        </div>
        
        {/* Winner Display */}
        {selectedRestaurant && showWinnerName && (
          <div className="absolute -bottom-4 left-1/2 transform -translate-x-1/2 px-6 py-3 bg-gradient-to-r from-yellow-400 to-orange-500 text-white rounded-full shadow-lg animate-bounce">
            <div className="font-bold text-center">
              🎉 {selectedRestaurant.name}
            </div>
          </div>
        )}
      </div>
      
      {/* Modern Spin Button */}
      <div className="flex flex-col items-center space-y-4">
        <button
          onClick={handleSpin}
          disabled={isSpinning}
          className={`
            group relative overflow-hidden px-12 py-4 rounded-2xl font-bold text-lg
            transition-all duration-300 transform-gpu min-w-[240px]
            ${isSpinning 
              ? 'bg-gradient-to-r from-slate-400 to-slate-500 cursor-not-allowed text-slate-200 scale-95' 
              : `bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 
                 hover:from-indigo-600 hover:via-purple-600 hover:to-pink-600
                 text-white shadow-xl hover:shadow-2xl hover:scale-105 active:scale-95
                 border-2 border-white/20`
            }
          `}
          style={{
            background: !isSpinning ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' : undefined,
          }}
        >
          {/* Animated Background */}
          {!isSpinning && (
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent 
                           -skew-x-12 translate-x-[-200%] group-hover:translate-x-[200%] transition-transform duration-1000"></div>
          )}
          
          <span className="relative z-10 flex items-center justify-center space-x-3">
            {isSpinning ? (
              <>
                <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                <span>Finding Your Match...</span>
              </>
            ) : (
              <>
                <span className="text-2xl">🎲</span>
                <span>SPIN TO DISCOVER</span>
              </>
            )}
          </span>
        </button>
        
        <div className="text-center text-slate-600 dark:text-slate-400">
          <p className="font-medium">{restaurants.length} restaurants ready to discover</p>
          <p className="text-sm">Powered by advanced AI matching</p>
        </div>
      </div>
    </div>
  );
}