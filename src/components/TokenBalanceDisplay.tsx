import { useState, useEffect } from "react";
import { Coins, Video, Crown } from "lucide-react";
import { getUserBalance, getUserRole } from "@/services/tokenService";
import type { UserRole } from "@/types";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";

interface TokenBalanceDisplayProps {
  videos?: number;
  tokens?: number;
  compact?: boolean;
  className?: string;
}

export function TokenBalanceDisplay({ 
  videos: propVideos, 
  tokens: propTokens, 
  compact = false,
  className 
}: TokenBalanceDisplayProps) {
  const [balance, setBalance] = useState({ videos: 0, tokens: 0 });
  const [userRole, setUserRole] = useState<UserRole>("FREE");
  const [loading, setLoading] = useState(true);

  const isControlled = propVideos !== undefined && propTokens !== undefined;

  const loadBalance = async () => {
    try {
      const role = await getUserRole();
      setUserRole(role);

      if (!isControlled) {
        const balanceData = await getUserBalance();
        setBalance({ videos: balanceData.videos, tokens: balanceData.tokens });
      }
    } catch (error) {
      console.error("Error loading balance:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBalance();

    // Only subscribe to changes if not controlled externally
    if (!isControlled) {
      const channel = supabase
        .channel("token-balance-changes")
        .on(
          "postgres_changes",
          { event: "*", schema: "public", table: "user_tokens" },
          () => {
            loadBalance();
          }
        )
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    }
  }, [isControlled]);

  const displayVideos = isControlled ? propVideos : balance.videos;
  const displayTokens = isControlled ? propTokens : balance.tokens;
  const isUnlimited = displayVideos === -1 && displayTokens === -1;

  if (loading && !isControlled) {
    return (
      <div className={cn("flex items-center gap-4 text-sm text-gray-400", className)}>
        <div className="animate-pulse">Loading...</div>
      </div>
    );
  }

  return (
    <div className={cn("flex items-center", compact ? "gap-3 text-xs" : "gap-4 text-sm", className)}>
      {userRole === "ADMIN" && (
        <div className={cn("flex items-center gap-1.5 text-yellow-400 font-semibold", compact && "hidden md:flex")}>
          <Crown className={cn(compact ? "w-3 h-3" : "w-4 h-4")} />
          <span>ADMIN</span>
        </div>
      )}
      
      <div className="flex items-center gap-1.5 text-cyan-400">
        <Video className={cn(compact ? "w-3 h-3" : "w-4 h-4")} />
        <span className="font-medium">
          {isUnlimited ? "∞" : displayVideos}
        </span>
        <span className="text-gray-400 hidden sm:inline">{compact ? "vids" : "videos"}</span>
      </div>
      
      <div className="flex items-center gap-1.5 text-purple-400">
        <Coins className={cn(compact ? "w-3 h-3" : "w-4 h-4")} />
        <span className="font-medium">
          {isUnlimited ? "∞" : displayTokens}
        </span>
        <span className="text-gray-400 hidden sm:inline">tokens</span>
      </div>
    </div>
  );
}