import { Crown, Zap, Star, Sparkles, Shield } from "lucide-react";
import type { UserRole } from "@/types";
import { cn } from "@/lib/utils";

interface TierBadgeProps {
  tier: UserRole;
  size?: "sm" | "md" | "lg";
  showIcon?: boolean;
  className?: string;
}

export function TierBadge({ tier, size = "md", showIcon = true, className }: TierBadgeProps) {
  const config = {
    FREE: {
      label: "Free",
      icon: Sparkles,
      colors: "bg-gray-500/10 text-gray-400 border-gray-500/20",
    },
    STARTER: {
      label: "Starter",
      icon: Zap,
      colors: "bg-blue-500/10 text-blue-400 border-blue-500/20",
    },
    PRO: {
      label: "Pro",
      icon: Star,
      colors: "bg-purple-500/10 text-purple-400 border-purple-500/20",
    },
    ENTERPRISE: {
      label: "Enterprise",
      icon: Shield,
      colors: "bg-cyan-500/10 text-cyan-400 border-cyan-500/20",
    },
    ADMIN: {
      label: "Admin",
      icon: Crown,
      colors: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
    },
  };

  const tierConfig = config[tier];
  const Icon = tierConfig.icon;

  const sizeClasses = {
    sm: "text-xs px-2 py-0.5",
    md: "text-sm px-3 py-1",
    lg: "text-base px-4 py-1.5",
  };

  return (
    <div
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border font-semibold",
        tierConfig.colors,
        sizeClasses[size],
        className
      )}
    >
      {showIcon && <Icon className="h-3 w-3" />}
      <span>{tierConfig.label}</span>
    </div>
  );
}