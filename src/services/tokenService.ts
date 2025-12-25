import { supabase } from "@/integrations/supabase/client";
import type { UserBalance, TokenTransaction } from "@/types";
import type { Json } from "@/integrations/supabase/database.types";

export async function getUserBalance(): Promise<UserBalance | null> {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;

    const { data, error } = await supabase
      .from("user_tokens")
      .select("video_tokens, image_tokens")
      .eq("user_id", user.id)
      .maybeSingle();

    if (error) {
      console.error("Error fetching user balance:", error);
      return null;
    }

    if (!data) {
      const { data: newData, error: insertError } = await supabase
        .from("user_tokens")
        .insert({
          user_id: user.id,
          video_tokens: 0,
          image_tokens: 0,
        })
        .select()
        .single();

      if (insertError) {
        console.error("Error creating user tokens:", insertError);
        return null;
      }

      return {
        videos: newData.video_tokens || 0,
        tokens: newData.image_tokens || 0,
        videosRollover: 0,
        tokensRollover: 0,
      };
    }

    return {
      videos: data.video_tokens || 0,
      tokens: data.image_tokens || 0,
      videosRollover: 0,
      tokensRollover: 0,
    };
  } catch (error) {
    console.error("Error fetching user balance:", error);
    return null;
  }
}

export async function deductTokens(
  action: string,
  cost: number,
  type: "video" | "token",
  metadata?: Record<string, unknown>
): Promise<{ success: boolean; newBalance: number; error?: string }> {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return { success: false, newBalance: 0, error: "User not authenticated" };
    }

    const balance = await getUserBalance();
    if (!balance) {
      return { success: false, newBalance: 0, error: "Failed to fetch balance" };
    }

    const currentBalance = type === "video" ? balance.videos : balance.tokens;
    
    if (currentBalance < cost) {
      return {
        success: false,
        newBalance: currentBalance,
        error: `Insufficient ${type === "video" ? "videos" : "tokens"}. Need ${cost}, have ${currentBalance}`,
      };
    }

    const newBalance = currentBalance - cost;
    const columnToUpdate = type === "video" ? "video_tokens" : "image_tokens";

    const { error: updateError } = await supabase
      .from("user_tokens")
      .update({ [columnToUpdate]: newBalance })
      .eq("user_id", user.id);

    if (updateError) {
      console.error("Error updating balance:", updateError);
      return { success: false, newBalance: currentBalance, error: "Failed to update balance" };
    }

    const { error: logError } = await supabase.from("token_usage").insert({
      user_id: user.id,
      operation_type: action,
      tokens_used: cost,
      metadata: (metadata || {}) as unknown as Json,
    });

    if (logError) {
      console.error("Error logging token usage:", logError);
    }

    return { success: true, newBalance };
  } catch (error) {
    console.error("Error deducting tokens:", error);
    return { success: false, newBalance: 0, error: "Unexpected error occurred" };
  }
}

export async function getTokenTransactions(limit = 10): Promise<TokenTransaction[]> {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return [];

    const { data } = await supabase
      .from("token_usage")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(limit);

    return (data || []).map(row => ({
      id: row.id,
      userId: row.user_id,
      action: row.operation_type,
      cost: row.tokens_used,
      type: row.operation_type.includes("video") ? "video" : "token",
      balanceBefore: 0,
      balanceAfter: 0,
      metadata: (row.metadata as Record<string, unknown>) || {},
      createdAt: row.created_at || new Date().toISOString(),
    }));
  } catch (error) {
    console.error("Error fetching token transactions:", error);
    return [];
  }
}