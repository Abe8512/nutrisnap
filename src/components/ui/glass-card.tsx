
import * as React from "react";
import { cn } from "@/lib/utils";

interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  className?: string;
  hover?: boolean;
  variant?: "default" | "subtle" | "transparent" | "solid";
  intensity?: "light" | "medium" | "heavy";
  children: React.ReactNode;
  as?: React.ElementType;
}

const GlassCard = React.forwardRef<HTMLDivElement, GlassCardProps>(
  ({ className, children, hover = true, variant = "default", intensity = "medium", as: Component = "div", ...props }, ref) => {
    // Define base styles based on variant and intensity
    const getBaseStyles = () => {
      const baseStyles = "rounded-xl transition-all duration-300";
      
      // Intensity levels
      const intensities = {
        light: {
          default: "bg-white/30 dark:bg-black/20 backdrop-blur-sm border border-white/30 dark:border-white/10",
          subtle: "bg-white/20 dark:bg-black/10 backdrop-blur-xs border border-white/20 dark:border-white/5",
          transparent: "bg-transparent backdrop-blur-none border border-white/10 dark:border-white/5",
          solid: "bg-white/80 dark:bg-black/80 backdrop-blur-md border border-white/40 dark:border-white/10"
        },
        medium: {
          default: "bg-white/40 dark:bg-black/30 backdrop-blur-md border border-white/40 dark:border-white/10",
          subtle: "bg-white/30 dark:bg-black/20 backdrop-blur-sm border border-white/30 dark:border-white/10",
          transparent: "bg-white/5 dark:bg-black/5 backdrop-blur-xs border border-white/10 dark:border-white/5",
          solid: "bg-white/90 dark:bg-black/90 backdrop-blur-lg border border-white/50 dark:border-white/20"
        },
        heavy: {
          default: "bg-white/60 dark:bg-black/60 backdrop-blur-lg border border-white/50 dark:border-white/20",
          subtle: "bg-white/40 dark:bg-black/40 backdrop-blur-md border border-white/40 dark:border-white/10",
          transparent: "bg-white/10 dark:bg-black/10 backdrop-blur-sm border border-white/20 dark:border-white/10",
          solid: "bg-white/95 dark:bg-black/95 backdrop-blur-xl border border-white/60 dark:border-white/30"
        }
      };
      
      // Shadow styles
      const shadows = {
        default: "shadow-glass",
        hover: hover ? "hover:shadow-glass-hover" : ""
      };
      
      return `${baseStyles} ${intensities[intensity][variant]} ${shadows.default} ${shadows.hover}`;
    };

    return (
      <Component
        ref={ref}
        className={cn(getBaseStyles(), className)}
        {...props}
      >
        {children}
      </Component>
    );
  }
);

GlassCard.displayName = "GlassCard";

export { GlassCard };
