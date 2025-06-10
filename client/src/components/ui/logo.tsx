import { cn } from "@/lib/utils";

interface LogoProps {
  size?: "xs" | "sm" | "md" | "lg" | "xl" | "2xl";
  showText?: boolean;
  variant?: "default" | "glow" | "minimal";
  className?: string;
}

export function Logo({ size = "md", showText = true, variant = "default", className }: LogoProps) {
  const sizeClasses = {
    xs: "w-6 h-6",
    sm: "w-8 h-8",
    md: "w-12 h-12", 
    lg: "w-16 h-16",
    xl: "w-20 h-20",
    "2xl": "w-28 h-28"
  };

  const spoonSizes = {
    xs: { eye: "text-xs", smile: "text-sm", pos: { top: "top-0.5", left: "left-1", right: "right-1", bottom: "bottom-0" } },
    sm: { eye: "text-sm", smile: "text-base", pos: { top: "top-0.5", left: "left-1.5", right: "right-1.5", bottom: "bottom-0.5" } },
    md: { eye: "text-sm", smile: "text-lg", pos: { top: "top-1", left: "left-2", right: "right-2", bottom: "bottom-1" } },
    lg: { eye: "text-base", smile: "text-xl", pos: { top: "top-1.5", left: "left-2.5", right: "right-2.5", bottom: "bottom-1.5" } },
    xl: { eye: "text-lg", smile: "text-2xl", pos: { top: "top-2", left: "left-3", right: "right-3", bottom: "bottom-2" } },
    "2xl": { eye: "text-xl", smile: "text-3xl", pos: { top: "top-3", left: "left-4", right: "right-4", bottom: "bottom-3" } }
  };

  const textSizeClasses = {
    xs: "text-sm",
    sm: "text-base",
    md: "text-xl",
    lg: "text-2xl", 
    xl: "text-3xl",
    "2xl": "text-5xl"
  };

  const currentSpoon = spoonSizes[size];

  const logoClasses = cn(
    "rounded-2xl flex items-center justify-center relative transition-all duration-300",
    sizeClasses[size],
    {
      "bg-gradient-to-br from-orange-500 to-red-600 shadow-lg hover:shadow-xl": variant === "default",
      "bg-gradient-to-br from-orange-500 to-red-600 shadow-2xl animate-glow": variant === "glow",
      "bg-gradient-to-br from-slate-600 to-slate-800 shadow-md": variant === "minimal"
    }
  );

  return (
    <div className={cn("flex items-center gap-3 group", className)}>
      <div className={logoClasses}>
        {/* High-tech subtle grid overlay */}
        <div className="absolute inset-0 tech-grid opacity-20 rounded-2xl" />
        
        {/* Smiley face made of spoons with precise positioning */}
        <div className="absolute inset-0 flex items-center justify-center">
          {/* Eyes (spoons upside down) */}
          <div className={cn(
            "text-white absolute transform rotate-180 transition-transform group-hover:scale-110",
            currentSpoon.eye,
            currentSpoon.pos.top,
            currentSpoon.pos.left
          )}>🥄</div>
          <div className={cn(
            "text-white absolute transform rotate-180 transition-transform group-hover:scale-110",
            currentSpoon.eye,
            currentSpoon.pos.top,
            currentSpoon.pos.right
          )}>🥄</div>
          {/* Smile (curved spoon) */}
          <div className={cn(
            "text-white absolute transform rotate-90 transition-transform group-hover:scale-110",
            currentSpoon.smile,
            currentSpoon.pos.bottom
          )}>🥄</div>
        </div>

        {/* Shimmer effect overlay */}
        {variant === "glow" && (
          <div className="absolute inset-0 shimmer rounded-2xl" />
        )}
      </div>
      
      {showText && (
        <span className={cn(
          "font-black transition-all duration-300 group-hover:scale-105",
          textSizeClasses[size],
          variant === "minimal" ? "text-slate-700" : "text-slate-800"
        )}>
          Spin<span className={cn(
            "bg-gradient-to-r bg-clip-text text-transparent transition-all duration-300",
            variant === "minimal" 
              ? "from-slate-500 to-slate-700" 
              : "from-orange-500 to-red-600"
          )}>2</span>Dine
        </span>
      )}
    </div>
  );
}