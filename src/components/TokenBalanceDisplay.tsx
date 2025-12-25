import { useState, useEffect } from "react";
import { Coins, Video } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import type { UserBalance } from "@/types";

export function TokenBalanceDisplay() {
  const [balance, setBalance] = useState<UserBalance | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadBalance();

    const subscription = supabase
      .channel("token_balance_changes")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "user_tokens",
        },
        () => {
          loadBalance();
        }
      )
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  async function loadBalance() {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data } = await supabase
        .from("user_tokens")
        .select("video_tokens, image_tokens")
        .eq("user_id", user.id)
        .single();

      if (data) {
        setBalance({
          videos: data.video_tokens || 0,
          tokens: data.image_tokens || 0,
          videosRollover: 0,
          tokensRollover: 0,
        });
      }
    } catch (error) {
      console.error("Error loading balance:", error);
    } finally {
      setLoading(false);
    }
  }

  if (loading || !balance) {
    return (
      <div className="flex items-center gap-4 text-sm text-gray-400">
        <div className="animate-pulse flex gap-2">
          <div className="h-4 w-16 bg-white/10 rounded" />
          <div className="h-4 w-16 bg-white/10 rounded" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-4 text-sm font-medium">
      <div className="flex items-center gap-2 px-3 py-1.5 bg-purple-500/10 border border-purple-500/20 rounded-lg">
        <Video className="h-4 w-4 text-purple-400" />
        <span className="text-white">{balance.videos}</span>
      </div>
      <div className="flex items-center gap-2 px-3 py-1.5 bg-cyan-500/10 border border-cyan-500/20 rounded-lg">
        <Coins className="h-4 w-4 text-cyan-400" />
        <span className="text-white">{balance.tokens}</span>
      </div>
    </div>
  );
}