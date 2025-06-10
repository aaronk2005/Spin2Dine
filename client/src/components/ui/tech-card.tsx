import { cn } from "@/lib/utils";
import { ReactNode } from "react";

interface TechCardProps {
  children: ReactNode;
  variant?: "glass" | "solid" | "gradient" | "minimal";
  glow?: boolean;
  hover?: boolean;
  className?: string;
}

export function TechCard({ 
  children, 
  variant = "glass", 
  glow = false, 
  hover = true, 
  className 
}: TechCardProps) {
  const baseClasses = "relative overflow-hidden rounded-2xl transition-all duration-300";
  
  const variantClasses = {
    glass: "glass border border-white/20 shadow-xl",
    solid: "bg-white shadow-lg border border-orange-100",
    gradient: "bg-gradient-to-br from-orange-50 to-red-50 shadow-lg border border-orange-200",
    minimal: "bg-slate-50 border border-slate-200 shadow-sm"
  };

  const cardClasses = cn(
    baseClasses,
    variantClasses[variant],
    {
      "hover:shadow-2xl hover:scale-105 hover:-translate-y-1": hover,
      "animate-glow": glow
    },
    className
  );

  return (
    <div className={cardClasses}>
      {/* Subtle tech grid overlay */}
      <div className="absolute inset-0 tech-grid opacity-10" />
      
      {/* Content */}
      <div className="relative z-10">
        {children}
      </div>
      
      {/* Shimmer effect for gradient variant */}
      {variant === "gradient" && (
        <div className="absolute inset-0 shimmer opacity-30" />
      )}
    </div>
  );
}