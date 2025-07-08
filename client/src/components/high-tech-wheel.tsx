import { useCallback, useEffect, useRef, useState } from "react";
import { TechCard } from "@/components/ui/tech-card";
import { Zap, Target, Sparkles } from "lucide-react";
import type { Restaurant } from "@/types/restaurant";

interface HighTechWheelProps {
  restaurants: Restaurant[];
  onSpinComplete: (restaurant: Restaurant) => void;
  isSpinning: boolean;
  onSpinStart: () => void;
  title?: string;
  subtitle?: string;
}

export function HighTechWheel({
  restaurants,
  onSpinComplete,
  isSpinning,
  onSpinStart,
  title = "Spin to Discover",
  subtitle
}: HighTechWheelProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [rotation, setRotation] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const wheelRestaurants = restaurants.slice(0, 8); // Optimal for visibility

  const colors = [
    '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', 
    '#FFEAA7', '#DDA0DD', '#FF8C94', '#A8E6CF'
  ];

  const drawWheel = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = Math.min(centerX, centerY) - 30;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (wheelRestaurants.length === 0) {
      // Draw empty state with tech styling
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
      ctx.fillStyle = '#334155';
      ctx.fill();
      
      ctx.fillStyle = '#94a3b8';
      ctx.font = 'bold 18px Inter';
      ctx.textAlign = 'center';
      ctx.fillText('Loading restaurants...', centerX, centerY);
      return;
    }

    const segmentAngle = (2 * Math.PI) / wheelRestaurants.length;

    // Draw outer tech ring
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius + 15, 0, 2 * Math.PI);
    ctx.fillStyle = '#1e293b';
    ctx.fill();

    // Draw inner tech ring
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius + 10, 0, 2 * Math.PI);
    ctx.fillStyle = '#334155';
    ctx.fill();

    // Draw segments with enhanced styling
    wheelRestaurants.forEach((restaurant, index) => {
      const startAngle = index * segmentAngle + rotation;
      const endAngle = (index + 1) * segmentAngle + rotation;
      const isSelected = selectedIndex === index;

      // Draw segment with glow effect if selected
      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.arc(centerX, centerY, radius, startAngle, endAngle);
      ctx.closePath();
      
      if (isSelected) {
        ctx.shadowColor = colors[index % colors.length];
        ctx.shadowBlur = 20;
      }
      
      ctx.fillStyle = colors[index % colors.length];
      ctx.fill();
      
      ctx.shadowBlur = 0;
      
      // Draw segment borders
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 3;
      ctx.stroke();

      // Draw text with better positioning
      ctx.save();
      ctx.translate(centerX, centerY);
      ctx.rotate(startAngle + segmentAngle / 2);
      
      // Enhanced text styling
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 2;
      
      // Dynamic font sizing
      const maxTextWidth = radius * 0.65;
      let fontSize = Math.min(16, maxTextWidth / (restaurant.name.length * 0.5));
      fontSize = Math.max(10, fontSize);
      
      ctx.font = `${fontSize}px Arial, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      
      // Smart text truncation
      let text = restaurant.name;
      let textMetrics = ctx.measureText(text);
      
      while (textMetrics.width > maxTextWidth && text.length > 0) {
        text = text.slice(0, -1);
        textMetrics = ctx.measureText(text + '...');
      }
      if (text !== restaurant.name) {
        text += '...';
      }
      
      const textRadius = radius * 0.7;
      
      // Draw text with outline
      ctx.strokeText(text, textRadius, 0);
      ctx.fillText(text, textRadius, 0);
      ctx.restore();
    });

    // Draw high-tech center hub
    const hubGradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, 50);
    hubGradient.addColorStop(0, '#64748b');
    hubGradient.addColorStop(1, '#1e293b');
    
    ctx.beginPath();
    ctx.arc(centerX, centerY, 50, 0, 2 * Math.PI);
    ctx.fillStyle = hubGradient;
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4;
    ctx.stroke();

    // Draw center icon
    ctx.fillStyle = '#ffffff';
    ctx.font = '16px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(isAnimating ? '⚡' : '🎯', centerX, centerY);

    // Draw high-tech pointer (pointing upward)
    ctx.save();
    ctx.shadowColor = 'rgba(239, 68, 68, 0.5)';
    ctx.shadowBlur = 10;
    
    ctx.beginPath();
    ctx.moveTo(centerX, 15); // Point at top
    ctx.lineTo(centerX - 15, 45); // Left side
    ctx.lineTo(centerX - 6, 40); // Left inner
    ctx.lineTo(centerX, 25); // Center inner
    ctx.lineTo(centerX + 6, 40); // Right inner
    ctx.lineTo(centerX + 15, 45); // Right side
    ctx.closePath();
    
    const pointerGradient = ctx.createLinearGradient(centerX - 20, 0, centerX + 20, 0);
    pointerGradient.addColorStop(0, '#ef4444');
    pointerGradient.addColorStop(0.5, '#f87171');
    pointerGradient.addColorStop(1, '#dc2626');
    ctx.fillStyle = pointerGradient;
    ctx.fill();
    
    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();
  }, [wheelRestaurants, rotation, selectedIndex, isAnimating]);

  const spin = () => {
    if (isAnimating || wheelRestaurants.length === 0) return;

    onSpinStart();
    setIsAnimating(true);
    setSelectedIndex(-1);

    const spins = 4 + Math.random() * 3;
    const finalAngle = Math.random() * 2 * Math.PI;
    const totalRotation = spins * 2 * Math.PI + finalAngle;

    let startTime = Date.now();
    const duration = 4000;

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      const easeOut = 1 - Math.pow(1 - progress, 4);
      const currentRotation = totalRotation * easeOut;
      
      setRotation(currentRotation);

      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        setIsAnimating(false);
        
        // Fix wheel selection calculation
        const normalizedRotation = ((currentRotation % (2 * Math.PI)) + (2 * Math.PI)) % (2 * Math.PI);
        const segmentAngle = (2 * Math.PI) / wheelRestaurants.length;
        const pointerAngle = (3 * Math.PI / 2); // Pointer at top
        const adjustedAngle = (pointerAngle - normalizedRotation + (2 * Math.PI)) % (2 * Math.PI);
        const winnerIndex = Math.floor(adjustedAngle / segmentAngle) % wheelRestaurants.length;
        
        setSelectedIndex(winnerIndex);
        
        // Ensure we have a valid restaurant before calling completion
        const selectedRestaurant = wheelRestaurants[winnerIndex];
        if (selectedRestaurant) {
          setTimeout(() => {
            onSpinComplete(selectedRestaurant);
          }, 1000);
        }
      }
    };

    animate();
  };

  useEffect(() => {
    drawWheel();
  }, [drawWheel]);

  return (
    <div className="flex flex-col items-center space-y-6 sm:space-y-8 px-3 sm:px-0">
      {/* Wheel Container */}
      <TechCard variant="glass" className="p-4 sm:p-8 w-full max-w-md mx-auto">
        <div className="relative">
          <canvas
            ref={canvasRef}
            width={400}
            height={400}
            className="drop-shadow-2xl w-full h-auto max-w-[400px] touch-manipulation"
            onClick={spin}
            onTouchStart={spin}
            style={{ touchAction: 'manipulation' }}
          />
          
          {!isAnimating && (
            <div
              className="absolute inset-0 cursor-pointer flex items-center justify-center"
              onClick={spin}
            >
              <div className="w-24 h-24 rounded-full bg-transparent hover:bg-white/10 transition-colors" />
            </div>
          )}
        </div>
      </TechCard>

      {/* Controls */}
      <div className="text-center space-y-6">
        <div className="space-y-2">
          <h3 className="text-2xl font-bold text-slate-800">{title}</h3>
          {subtitle && (
            <p className="text-slate-600 max-w-md mx-auto">{subtitle}</p>
          )}
        </div>

        {wheelRestaurants.length === 0 ? (
          <TechCard variant="glass" className="px-8 py-6">
            <div className="flex items-center gap-3">
              <div className="w-6 h-6 bg-orange-500 rounded-full animate-pulse" />
              <span className="text-slate-700 font-mono text-lg">Loading restaurants...</span>
              <div className="flex gap-1">
                <div className="w-2 h-2 bg-orange-500 rounded-full animate-bounce" />
                <div className="w-2 h-2 bg-orange-500 rounded-full animate-bounce delay-75" />
                <div className="w-2 h-2 bg-orange-500 rounded-full animate-bounce delay-150" />
              </div>
            </div>
          </TechCard>
        ) : isAnimating ? (
          <TechCard variant="glass" className="px-6 py-4">
            <div className="flex items-center gap-3">
              <Zap className="w-5 h-5 text-orange-500 animate-pulse" />
              <span className="text-slate-700 font-mono">Processing...</span>
              <div className="flex gap-1">
                <div className="w-2 h-2 bg-orange-500 rounded-full animate-bounce" />
                <div className="w-2 h-2 bg-orange-500 rounded-full animate-bounce delay-75" />
                <div className="w-2 h-2 bg-orange-500 rounded-full animate-bounce delay-150" />
              </div>
            </div>
          </TechCard>
        ) : (
          <button
            onClick={spin}
            disabled={isAnimating || wheelRestaurants.length === 0}
            className="mobile-touch-target group relative overflow-hidden bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700 text-white px-6 sm:px-12 py-4 sm:py-6 responsive-text-base sm:text-xl font-bold rounded-2xl shadow-2xl transform hover:scale-105 transition-all duration-300 disabled:opacity-50 w-full max-w-sm mx-auto"
          >
            <div className="absolute inset-0 shimmer" />
            <span className="relative z-10 flex items-center justify-center gap-2 sm:gap-3">
              <Target className="w-5 h-5 sm:w-6 sm:h-6" />
              <span className="hidden xs:inline">SPIN TO DISCOVER</span>
              <span className="xs:hidden">SPIN</span>
              <Sparkles className="w-5 h-5 sm:w-6 sm:h-6 group-hover:animate-pulse" />
            </span>
          </button>
        )}

        {/* Stats */}
        <TechCard variant="minimal" className="px-6 py-3">
          <div className="flex items-center justify-center gap-6 text-sm">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              <span className="font-mono text-slate-600">{wheelRestaurants.length} options</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse" />
              <span className="font-mono text-slate-600">AI-curated</span>
            </div>
          </div>
        </TechCard>
      </div>
    </div>
  );
}