import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { uploadVideoFile } from "@/services/storageService";
import { Loader2 } from "lucide-react";

interface VideoUploadProps {
    onUploaded: (videoUrl: string) => void;
}

const MAX_MB = 150;
const MAX_BYTES = MAX_MB * 1024 * 1024;

export function VideoUpload({ onUploaded }: VideoUploadProps) {
    const { toast } = useToast();
    const inputRef = useRef < HTMLInputElement > (null);

    const [file, setFile] = useState < File | null > (null);
    const [busy, setBusy] = useState(false);

    function openPicker() {
        inputRef.current?.click();
    }

    function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
        const f = e.target.files?.[0];
        if (!f) return;

        if (f.size > MAX_BYTES) {
            toast({
                title: "File too large",
                description: `Max file size is ${MAX_MB}MB.`,
                variant: "destructive",
            });
            return;
        }

        setFile(f);
    }

    async function uploadOnly() {
        if (!file) return;

        try {
            setBusy(true);

            const {
                data: { user },
            } = await supabase.auth.getUser();

            if (!user) {
                toast({
                    title: "Sign in required",
                    description: "Please sign in first.",
                    variant: "destructive",
                });
                return;
            }

            const { url, error } = await uploadVideoFile(file, user.id);
            if (error || !url) throw new Error("Upload failed");

            toast({
                title: "Upload complete",
                description: "Ready to analyze.",
            });

            onUploaded(url);
            setFile(null);
        } catch (err) {
            const msg = err instanceof Error ? err.message : "Upload failed";
            console.error(err);
            toast({
                title: "Upload failed",
                description: msg,
                variant: "destructive",
            });
        } finally {
            setBusy(false);
        }
    }

    return (
        <div className="relative w-full mt-3">
            <div className="flex items-center justify-between gap-4 px-1">
                <div className="text-sm text-white/70">
                    Or upload a video instead. (Max. {MAX_MB}mb)
                    {file ? <span className="ml-2 text-white/60">{file.name}</span> : null}
                </div>

                <input
                    ref={inputRef}
                    type="file"
                    accept="video/*"
                    className="hidden"
                    onChange={onFileChange}
                    disabled={busy}
                />

                <Button
                    type="button"
                    onClick={file ? uploadOnly : openPicker}
                    disabled={busy}
                    className="bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-700 hover:to-cyan-700"
                >
                    {busy ? (
                        <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Uploading
                        </>
                    ) : file ? (
                        "Upload"
                    ) : (
                        "Choose file"
                    )}
                </Button>
            </div>
        </div>
    );
}

export default VideoUpload;