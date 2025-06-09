import { Logo } from "@/components/ui/logo";
import { cn } from "@/lib/utils";

interface PageHeaderProps {
  title?: string;
  subtitle?: string;
  showLogo?: boolean;
  className?: string;
}

export function PageHeader({ title, subtitle, showLogo = true, className }: PageHeaderProps) {
  return (
    <div className={cn("text-center mb-8", className)}>
      {showLogo && (
        <div className="flex justify-center mb-6">
          <Logo size="lg" showText={false} />
        </div>
      )}
      
      {title && (
        <h1 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">
          {title}
        </h1>
      )}
      
      {subtitle && (
        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
          {subtitle}
        </p>
      )}
    </div>
  );
}