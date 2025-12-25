import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Crown, Sparkles } from "lucide-react";
import { useRouter } from "next/router";
import type { UserRole } from "@/types";

interface UpgradePromptProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  reason: "video_limit" | "token_limit" | "feature_locked";
  currentTier: UserRole;
}

export function UpgradePrompt({ open, onOpenChange, reason, currentTier }: UpgradePromptProps) {
  const router = useRouter();

  const messages = {
    video_limit: {
      title: "Video Limit Reached",
      description: `You've used all your videos for this billing period. Upgrade to ${currentTier === "FREE" ? "STARTER" : currentTier === "STARTER" ? "PRO" : "ENTERPRISE"} to create more videos!`,
    },
    token_limit: {
      title: "Token Limit Reached",
      description: `You've used all your tokens for this billing period. Upgrade to ${currentTier === "FREE" ? "STARTER" : currentTier === "STARTER" ? "PRO" : "ENTERPRISE"} to get more tokens!`,
    },
    feature_locked: {
      title: "Premium Feature",
      description: "This feature is only available on paid plans. Upgrade to unlock advanced capabilities!",
    },
  };

  const message = messages[reason];

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="max-w-md">
        <AlertDialogHeader>
          <div className="flex items-center gap-2 mb-2">
            <Crown className="h-6 w-6 text-yellow-500" />
            <AlertDialogTitle>{message.title}</AlertDialogTitle>
          </div>
          <AlertDialogDescription className="text-base">
            {message.description}
          </AlertDialogDescription>
        </AlertDialogHeader>

        <div className="bg-gradient-to-r from-purple-500/10 to-cyan-500/10 border border-purple-500/20 rounded-lg p-4 my-4">
          <div className="flex items-start gap-3">
            <Sparkles className="h-5 w-5 text-purple-400 flex-shrink-0 mt-0.5" />
            <div className="text-sm space-y-1">
              <p className="font-semibold text-purple-400">Upgrade Benefits:</p>
              <ul className="text-gray-300 space-y-1 ml-4 list-disc">
                <li>More videos per month</li>
                <li>Higher token limits</li>
                <li>Priority processing</li>
                <li>Advanced features</li>
              </ul>
            </div>
          </div>
        </div>

        <AlertDialogFooter>
          <AlertDialogCancel>Maybe Later</AlertDialogCancel>
          <AlertDialogAction asChild>
            <Button
              onClick={() => router.push("/pricing")}
              className="bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-700 hover:to-cyan-700"
            >
              <Crown className="h-4 w-4 mr-2" />
              View Plans
            </Button>
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}