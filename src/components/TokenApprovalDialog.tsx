import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Coins, AlertTriangle } from "lucide-react";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

interface TokenApprovalDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  tokenCost: number;
  actionDescription: string;
  onApprove: () => void;
  onCancel: () => void;
}

export function TokenApprovalDialog({
  open,
  onOpenChange,
  tokenCost,
  actionDescription,
  onApprove,
  onCancel,
}: TokenApprovalDialogProps) {
  const [currentBalance, setCurrentBalance] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (open) {
      loadBalance();
    }
  }, [open]);

  async function loadBalance() {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data } = await supabase
        .from("user_tokens")
        .select("image_tokens")
        .eq("user_id", user.id)
        .single();

      setCurrentBalance(data?.image_tokens || 0);
    } catch (error) {
      console.error("Error loading balance:", error);
    } finally {
      setLoading(false);
    }
  }

  const hasInsufficientBalance = currentBalance < tokenCost;
  const balanceAfter = currentBalance - tokenCost;

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2">
            {hasInsufficientBalance ? (
              <>
                <AlertTriangle className="h-5 w-5 text-red-500" />
                Insufficient Tokens
              </>
            ) : (
              <>
                <Coins className="h-5 w-5 text-amber-500" />
                Token Cost Confirmation
              </>
            )}
          </AlertDialogTitle>
          <AlertDialogDescription asChild>
            <div className="space-y-4">
              {hasInsufficientBalance ? (
                <>
                  <p className="text-base text-red-400">
                    You need <span className="font-bold">{tokenCost} tokens</span> but have{" "}
                    <span className="font-bold">{currentBalance} tokens</span>
                  </p>
                  <p className="text-sm text-gray-400">
                    Purchase more tokens to continue with this action.
                  </p>
                </>
              ) : (
                <>
                  <p className="text-base text-gray-700">
                    {actionDescription}
                  </p>
                  <div className="bg-gradient-to-r from-purple-50 to-cyan-50 p-4 rounded-lg border border-purple-200">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-gray-600">Cost:</span>
                      <span className="font-semibold">{tokenCost} tokens</span>
                    </div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-gray-600">Your balance:</span>
                      <span className="font-semibold">{currentBalance} tokens</span>
                    </div>
                    <div className="flex items-center justify-between text-lg pt-2 border-t border-purple-200/50">
                      <span className="font-bold text-gray-700">After:</span>
                      <span className="font-bold text-purple-600">{balanceAfter} tokens</span>
                    </div>
                  </div>
                </>
              )}
            </div>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={onCancel}>Cancel</AlertDialogCancel>
          {hasInsufficientBalance ? (
            <AlertDialogAction
              onClick={() => {
                window.location.href = "/profile?tab=tokens";
              }}
              className="bg-gradient-to-r from-purple-500 to-cyan-500 text-white hover:from-purple-600 hover:to-cyan-600"
            >
              Buy Tokens
            </AlertDialogAction>
          ) : (
            <AlertDialogAction
              onClick={onApprove}
              className="bg-gradient-to-r from-purple-500 to-cyan-500 text-white hover:from-purple-600 hover:to-cyan-600"
            >
              Confirm
            </AlertDialogAction>
          )}
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}