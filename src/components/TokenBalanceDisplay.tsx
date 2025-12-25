import { useState, useEffect } from "react";
import { Coins, Video, Crown } from "lucide-react";
import { getUserBalance, getUserRole } from "@/services/tokenService";
import type { UserRole } from "@/types";
import { supabase } from "@/integrations/supabase/client";

export function TokenBalanceDisplay() {
  const [balance, setBalance] = useState({ videos: 0, tokens: 0 });
  const [userRole, setUserRole] = useState<UserRole>("FREE");
  const [loading, setLoading] = useState(true);

  const loadBalance = async () => {
    try {
      const [balanceData, role] = await Promise.all([
        getUserBalance(),
        getUserRole()
      ]);
      setBalance({ videos: balanceData.videos, tokens: balanceData.tokens });
      setUserRole(role);
    } catch (error) {
      console.error("Error loading balance:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBalance();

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
  }, []);

  if (loading) {
    return (
      <div className="flex items-center gap-4 text-sm text-gray-400">
        <div className="animate-pulse">Loading...</div>
      </div>
    );
  }

  const isUnlimited = balance.videos === -1 && balance.tokens === -1;

  return (
    <div className="flex items-center gap-4 text-sm">
      {userRole === "ADMIN" && (
        <div className="flex items-center gap-1.5 text-yellow-400 font-semibold">
          <Crown className="w-4 h-4" />
          <span>ADMIN</span>
        </div>
      )}
      <div className="flex items-center gap-1.5 text-cyan-400">
        <Video className="w-4 h-4" />
        <span className="font-medium">
          {isUnlimited ? "∞" : balance.videos}
        </span>
        <span className="text-gray-400">videos</span>
      </div>
      <div className="flex items-center gap-1.5 text-purple-400">
        <Coins className="w-4 h-4" />
        <span className="font-medium">
          {isUnlimited ? "∞" : balance.tokens}
        </span>
        <span className="text-gray-400">tokens</span>
      </div>
    </div>
  );
}