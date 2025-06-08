import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { soundEffects } from "@/lib/sound-effects";
import type { Restaurant } from "@/types/restaurant";

interface AdvancedSpinningWheelProps {
  restaurants: Restaurant[];
  onSpinComplete: (restaurant: Restaurant) => void;
  isSpinning: boolean;
  onSpinStart: () => void;
}

export function AdvancedSpinningWheel({
  restaurants,
  onSpinComplete,
  isSpinning,
  onSpinStart,
}: AdvancedSpinningWheelProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [angle, setAngle] = useState(0);
  const [spinSpeed, setSpinSpeed] = useState(0);
  const [animationId, setAnimationId] = useState<number | null>(null);

  // Use up to 12 segments for more variety, with intelligent grouping
  const maxSegments = restaurants.length >= 12 ? 12 : Math.max(6, restaurants.length);
  const segments = restaurants.slice(0, maxSegments);
  const segmentAngle = (2 * Math.PI) / segments.length;

  // Enhanced color palette for wheel segments (supports up to 12 segments)
  const segmentColors = [
    "#F4A261", // Saffron Gold
    "#E76F51", // Paprika Red
    "#2A9D8F", // Basil Green
    "#E63946", // Chili Red
    "#FFB347", // Honey Amber
    "#8B4513", // Cocoa Brown
    "#A8DADC", // Mint Green
    "#264653", // Eggplant Purple
    "#F72585", // Hot Pink
    "#4361EE", // Royal Blue
    "#F77F00", // Orange
    "#06FFA5", // Aqua Green
  ];

  useEffect(() => {
    if (segments.length > 0) {
      drawWheel();
    }
  }, [segments, angle]);

  const drawWheel = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = 200;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw segments
    segments.forEach((segment, index) => {
      const startAngle = angle + (index * segmentAngle);
      const endAngle = startAngle + segmentAngle;
      const color = segmentColors[index % segmentColors.length];

      // Create gradient for each segment
      const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius);
      gradient.addColorStop(0, color);
      gradient.addColorStop(1, darkenColor(color, 0.3));

      // Draw segment
      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.arc(centerX, centerY, radius, startAngle, endAngle);
      ctx.closePath();
      ctx.fillStyle = gradient;
      ctx.fill();

      // Draw segment border
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 3;
      ctx.stroke();

      // Draw restaurant name with improved alignment
      ctx.save();
      ctx.translate(centerX, centerY);
      
      // Calculate text position angle
      const textAngle = startAngle + segmentAngle / 2;
      
      // Determine if text should be upside down and adjust
      let displayAngle = textAngle;
      let textRadius = radius * 0.7;
      let isUpsideDown = false;
      
      // Check if text would be upside down (between π/2 and 3π/2)
      const normalizedAngle = textAngle % (2 * Math.PI);
      if (normalizedAngle > Math.PI / 2 && normalizedAngle < 3 * Math.PI / 2) {
        displayAngle = textAngle + Math.PI;
        isUpsideDown = true;
      }
      
      ctx.rotate(displayAngle);
      
      // Text styling
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 12px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      
      // Add text shadow for better readability
      ctx.shadowColor = 'rgba(0, 0, 0, 0.7)';
      ctx.shadowBlur = 2;
      ctx.shadowOffsetX = 1;
      ctx.shadowOffsetY = 1;
      
      // Smart text truncation based on segment width
      const maxLength = segments.length > 6 ? 12 : 16;
      const displayName = segment.name.length > maxLength 
        ? segment.name.substring(0, maxLength - 3) + '...'
        : segment.name;
      
      ctx.fillText(displayName, textRadius, 0);
      ctx.restore();

      // Draw rating indicator dot instead of emoji
      ctx.save();
      ctx.translate(centerX, centerY);
      ctx.rotate(startAngle + segmentAngle / 2);
      
      // Draw a small rating dot
      if (segment.rating) {
        ctx.beginPath();
        ctx.arc(radius * 0.3, 0, 6, 0, 2 * Math.PI);
        const ratingColor = segment.rating >= 4.5 ? '#10B981' : 
                           segment.rating >= 4.0 ? '#F59E0B' : '#EF4444';
        ctx.fillStyle = ratingColor;
        ctx.fill();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      
      ctx.restore();
    });

    // Draw center circle with gradient
    const centerGradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, 35);
    centerGradient.addColorStop(0, '#264653');
    centerGradient.addColorStop(1, '#1a3238');
    
    ctx.beginPath();
    ctx.arc(centerX, centerY, 35, 0, 2 * Math.PI);
    ctx.fillStyle = centerGradient;
    ctx.fill();
    ctx.strokeStyle = '#F4A261';
    ctx.lineWidth = 4;
    ctx.stroke();

    // Draw pointer with enhanced styling
    drawPointer(ctx, centerX, centerY);
  };

  const drawPointer = (ctx: CanvasRenderingContext2D, centerX: number, centerY: number) => {
    ctx.save();
    
    // Pointer shadow
    ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
    ctx.shadowBlur = 5;
    ctx.shadowOffsetX = 2;
    ctx.shadowOffsetY = 2;
    
    // Main pointer
    ctx.beginPath();
    ctx.moveTo(centerX, centerY - 220);
    ctx.lineTo(centerX - 20, centerY - 180);
    ctx.lineTo(centerX + 20, centerY - 180);
    ctx.closePath();
    
    const pointerGradient = ctx.createLinearGradient(centerX, centerY - 220, centerX, centerY - 180);
    pointerGradient.addColorStop(0, '#E63946');
    pointerGradient.addColorStop(1, '#c62d39');
    
    ctx.fillStyle = pointerGradient;
    ctx.fill();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 3;
    ctx.stroke();
    
    ctx.restore();
  };

  const darkenColor = (color: string, factor: number): string => {
    const hex = color.replace('#', '');
    const r = Math.max(0, parseInt(hex.substr(0, 2), 16) * (1 - factor));
    const g = Math.max(0, parseInt(hex.substr(2, 2), 16) * (1 - factor));
    const b = Math.max(0, parseInt(hex.substr(4, 2), 16) * (1 - factor));
    return `rgb(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)})`;
  };

  const getCuisineEmoji = (type: string): string => {
    const emojiMap: Record<string, string> = {
      restaurant: '🍽️',
      food: '🍴',
      meal_takeaway: '🥡',
      cafe: '☕',
      bakery: '🥐',
      bar: '🍺',
      night_club: '🍸',
      pizza: '🍕',
      chinese: '🥡',
      italian: '🍝',
      mexican: '🌮',
      indian: '🍛',
      japanese: '🍣',
      thai: '🍜',
      american: '🍔',
      mediterranean: '🫒',
    };
    
    for (const [key, emoji] of Object.entries(emojiMap)) {
      if (type.toLowerCase().includes(key)) {
        return emoji;
      }
    }
    return '🍽️';
  };

  const spinWheel = async () => {
    if (isSpinning || segments.length === 0) return;

    onSpinStart();
    
    // Enable audio context on user interaction
    soundEffects.enableAudio();
    await soundEffects.playSpinSound();

    // Add visual feedback
    if (containerRef.current) {
      containerRef.current.classList.add('spinning');
    }

    // Calculate spin parameters with more realistic physics
    const baseSpins = 8 + Math.random() * 4; // 8-12 full rotations
    const selectedIndex = Math.floor(Math.random() * segments.length);
    const targetAngle = (2 * Math.PI) - (selectedIndex * segmentAngle + segmentAngle / 2);
    const totalRotation = baseSpins * (2 * Math.PI) + targetAngle;

    // Set initial spin speed for smooth deceleration
    setSpinSpeed(0.8 + Math.random() * 0.4);
    
    // Start animation
    animateWheel(totalRotation, selectedIndex);
  };

  const animateWheel = (targetRotation: number, selectedIndex: number) => {
    const friction = 0.996; // Smoother deceleration
    let currentSpeed = spinSpeed;
    let currentAngle = angle;
    
    const animate = () => {
      if (currentSpeed > 0.005) {
        currentAngle += currentSpeed;
        currentSpeed *= friction;
        setAngle(currentAngle);
        const id = requestAnimationFrame(animate);
        setAnimationId(id);
      } else {
        // Animation complete
        setSpinSpeed(0);
        if (containerRef.current) {
          containerRef.current.classList.remove('spinning');
        }
        
        // Play success sound and trigger completion
        soundEffects.playSuccessSound();
        showCelebration();
        onSpinComplete(segments[selectedIndex]);
      }
    };
    
    animate();
  };

  const showCelebration = () => {
    // Create confetti effect
    const colors = ['#F4A261', '#E76F51', '#2A9D8F', '#E63946'];
    for (let i = 0; i < 30; i++) {
      createConfetti(colors[Math.floor(Math.random() * colors.length)]);
    }
  };

  const createConfetti = (color: string) => {
    const confetti = document.createElement('div');
    confetti.style.position = 'absolute';
    confetti.style.width = '10px';
    confetti.style.height = '10px';
    confetti.style.backgroundColor = color;
    confetti.style.left = Math.random() * 100 + '%';
    confetti.style.top = '0%';
    confetti.style.borderRadius = '50%';
    confetti.style.pointerEvents = 'none';
    confetti.style.zIndex = '1000';
    confetti.classList.add('animate-confetti');
    
    document.body.appendChild(confetti);
    
    setTimeout(() => {
      document.body.removeChild(confetti);
    }, 3000);
  };

  // Cleanup animation on unmount
  useEffect(() => {
    return () => {
      if (animationId) {
        cancelAnimationFrame(animationId);
      }
    };
  }, [animationId]);

  if (segments.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-center">
        <div className="text-6xl mb-4">😔</div>
        <h3 className="text-xl font-bold text-gray-800 mb-2">No Restaurants Found</h3>
        <p className="text-gray-600 mb-6">We couldn't find any restaurants matching your preferences.</p>
        <Button 
          onClick={() => window.location.reload()} 
          className="bg-chili text-white"
        >
          Try Different Preferences
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center space-y-8">
      <div 
        ref={containerRef}
        className="spinning-wheel-container"
      >
        <canvas
          ref={canvasRef}
          width={450}
          height={450}
          className="rounded-full shadow-2xl"
          style={{
            filter: 'drop-shadow(0 10px 30px rgba(0, 0, 0, 0.2))',
          }}
        />
        
        <Button
          onClick={spinWheel}
          disabled={isSpinning}
          className="spin-button absolute bottom-4 left-1/2 transform -translate-x-1/2"
        >
          {isSpinning ? (
            <>
              <i className="fas fa-spinner fa-spin mr-2"></i>
              Spinning...
            </>
          ) : (
            <>
              <i className="fas fa-play mr-2"></i>
              SPIN
            </>
          )}
        </Button>
      </div>

      {/* Instructions */}
      <div className="text-center max-w-md">
        <p className="text-white text-lg mb-2 font-medium">
          {isSpinning
            ? "🎯 Destiny is choosing your perfect meal..."
            : "🎲 Ready to discover your next culinary adventure?"}
        </p>
        <p className="text-white/80 text-sm">
          🌟 {segments.length} amazing restaurants are waiting for you
        </p>
      </div>
    </div>
  );
}