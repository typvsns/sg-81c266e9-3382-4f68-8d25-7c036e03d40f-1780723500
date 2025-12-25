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
import { Coins } from "lucide-react";

interface TokenApprovalDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  sceneCount: number;
  onApprove: () => void;
  onCancel: () => void;
}

export function TokenApprovalDialog({
  open,
  onOpenChange,
  sceneCount,
  onApprove,
  onCancel,
}: TokenApprovalDialogProps) {
  const totalTokens = sceneCount * 10;

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2">
            <Coins className="h-5 w-5 text-amber-500" />
            Image Generation Token Cost
          </AlertDialogTitle>
          <AlertDialogDescription asChild>
            <div className="space-y-4">
              <p className="text-base text-gray-700">
                Your video will be broken down into <span className="font-bold text-purple-600">{sceneCount} scenes</span>.
              </p>
              <div className="bg-gradient-to-r from-purple-50 to-cyan-50 p-4 rounded-lg border border-purple-200">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-600">Cost per scene:</span>
                  <span className="font-semibold">10 tokens</span>
                </div>
                <div className="flex items-center justify-between text-lg">
                  <span className="font-bold text-gray-700">Total Cost:</span>
                  <span className="font-bold text-purple-600">{totalTokens} tokens</span>
                </div>
              </div>
              <p className="text-sm text-gray-600">
                Each scene will have a unique AI-generated image. Do you want to proceed with image generation?
              </p>
            </div>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={onCancel}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={onApprove}
            className="bg-gradient-to-r from-purple-500 to-cyan-500 text-white hover:from-purple-600 hover:to-cyan-600"
          >
            Approve & Generate Images
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}