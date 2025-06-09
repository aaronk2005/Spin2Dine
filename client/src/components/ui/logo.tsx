import { cn } from "@/lib/utils";

interface LogoProps {
  size?: "sm" | "md" | "lg" | "xl";
  showText?: boolean;
  className?: string;
}

export function Logo({ size = "md", showText = true, className }: LogoProps) {
  const sizeClasses = {
    sm: "w-8 h-8",
    md: "w-12 h-12", 
    lg: "w-16 h-16",
    xl: "w-24 h-24"
  };

  const textSizeClasses = {
    sm: "text-lg",
    md: "text-xl",
    lg: "text-2xl", 
    xl: "text-4xl"
  };

  return (
    <div className={cn("flex items-center gap-3", className)}>
      <div className={cn(
        "bg-gradient-to-br from-orange-500 to-red-600 rounded-2xl shadow-lg flex items-center justify-center relative",
        sizeClasses[size]
      )}>
        {/* Smiley face made of spoons */}
        <div className="absolute inset-0 flex items-center justify-center">
          {/* Eyes (spoons upside down) */}
          <div className="text-white text-sm absolute top-1 left-2 transform rotate-180">🥄</div>
          <div className="text-white text-sm absolute top-1 right-2 transform rotate-180">🥄</div>
          {/* Smile (curved spoon) */}
          <div className="text-white text-lg absolute bottom-1 transform rotate-90">🥄</div>
        </div>
      </div>
      
      {showText && (
        <span className={cn(
          "font-black text-gray-800",
          textSizeClasses[size]
        )}>
          Spin<span className="bg-gradient-to-r from-orange-500 to-red-600 bg-clip-text text-transparent">2</span>Dine
        </span>
      )}
    </div>
  );
}