import { useEffect } from "react";
import { useRouter } from "next/router";
import { supabase } from "@/integrations/supabase/client";

export default function AuthCallback() {
  const router = useRouter();

  useEffect(() => {
    const handleCallback = async () => {
      try {
        // Get the session from the URL
        const { data: { session }, error } = await supabase.auth.getSession();

        if (error) {
          console.error("Error during auth callback:", error);
          router.push("/auth/signin?error=authentication_failed");
          return;
        }

        if (session?.user) {
          // Check if profile exists, create if not
          const { data: existingProfile } = await supabase
            .from("profiles")
            .select("id")
            .eq("id", session.user.id)
            .single();

          if (!existingProfile) {
            // Create profile for new user
            const { error: profileError } = await supabase
              .from("profiles")
              .insert({
                id: session.user.id,
                email: session.user.email,
                full_name: session.user.user_metadata?.full_name || session.user.user_metadata?.name || null,
                avatar_url: session.user.user_metadata?.avatar_url || session.user.user_metadata?.picture || null,
              });

            if (profileError) {
              console.error("Error creating profile:", profileError);
              // Continue anyway - profile might have been created by database trigger
            }
          }

          // Successfully authenticated, redirect to projects
          router.push("/projects");
        } else {
          // No session, redirect to sign in
          router.push("/auth/signin");
        }
      } catch (error) {
        console.error("Unexpected error during auth callback:", error);
        router.push("/auth/signin?error=unexpected_error");
      }
    };

    handleCallback();
  }, [router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-neutral-900 via-neutral-800 to-neutral-900">
      <div className="text-center space-y-4">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500 mx-auto" />
        <p className="text-white">Completing sign in...</p>
      </div>
    </div>
  );
}