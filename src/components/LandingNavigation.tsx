"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

export default function LandingNavigation() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    
    const checkAuth = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
    };
    
    checkAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Prevent hydration mismatch by showing static content until mounted
  if (!mounted) {
    return (
      <div className="flex items-center gap-4">
        <div className="w-20 h-10 bg-gray-800/50 rounded animate-pulse" />
        <div className="w-20 h-10 bg-gray-800/50 rounded animate-pulse" />
      </div>
    );
  }

  return (
    <div className="flex items-center gap-4">
      {user ? (
        <>
          <Button
            variant="ghost"
            onClick={() => router.push("/projects")}
            className="text-white hover:text-cyan-400"
          >
            Projects
          </Button>
          <Button
            onClick={() => router.push("/create")}
            className="bg-gradient-to-r from-cyan-500 to-blue-500 text-white hover:from-cyan-600 hover:to-blue-600"
          >
            Create Video
          </Button>
        </>
      ) : (
        <>
          <Button
            variant="ghost"
            onClick={() => router.push("/auth/signin")}
            className="text-white hover:text-cyan-400"
          >
            Sign In
          </Button>
          <Button
            onClick={() => router.push("/auth/signup")}
            className="bg-gradient-to-r from-cyan-500 to-blue-500 text-white hover:from-cyan-600 hover:to-blue-600"
          >
            Get Started
          </Button>
        </>
      )}
    </div>
  );
}