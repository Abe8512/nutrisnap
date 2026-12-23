
import React, { useState, useEffect } from "react";
import { cn } from "@/lib/utils";

interface AnimationWrapperProps {
  children: React.ReactNode;
  animation?: "fade" | "slide-up" | "slide-down" | "scale" | "none";
  delay?: number;
  duration?: number;
  className?: string;
  once?: boolean;
}

export const AnimationWrapper: React.FC<AnimationWrapperProps> = ({
  children,
  animation = "fade",
  delay = 0,
  duration = 400,
  className,
  once = true,
}) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(true);
    }, delay);

    return () => clearTimeout(timer);
  }, [delay]);

  // Define animation classes
  const getAnimationClass = () => {
    if (!isVisible) {
      switch (animation) {
        case "fade":
          return "opacity-0";
        case "slide-up":
          return "opacity-0 translate-y-8";
        case "slide-down":
          return "opacity-0 -translate-y-8";
        case "scale":
          return "opacity-0 scale-95";
        case "none":
          return "";
        default:
          return "opacity-0";
      }
    }
    return "";
  };

  // Define transition classes
  const getTransitionClass = () => {
    if (animation !== "none") {
      return `transition-all ease-out duration-${duration}`;
    }
    return "";
  };

  return (
    <div
      className={cn(
        getAnimationClass(),
        getTransitionClass(),
        className
      )}
      style={{
        transitionDelay: `${delay}ms`,
        transitionDuration: `${duration}ms`,
      }}
    >
      {children}
    </div>
  );
};

export default AnimationWrapper;
