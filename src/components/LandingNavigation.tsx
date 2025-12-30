"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { supabase } from "@/integrations/supabase/client";
import { Plus } from "lucide-react";

export default function LandingNavigation() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    
    const checkAuth = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);

      if (user) {
        // Fetch user profile for avatar
        const { data: profileData } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", user.id)
          .single();
        
        if (profileData) {
          setProfile(profileData);
        }
      }
    };
    
    checkAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      const currentUser = session?.user ?? null;
      setUser(currentUser);

      if (currentUser) {
        // Fetch profile when user logs in
        const { data: profileData } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", currentUser.id)
          .single();
        
        if (profileData) {
          setProfile(profileData);
        }
      } else {
        setProfile(null);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  // Prevent hydration mismatch by showing static content until mounted
  // We return the logged-out structure structure with hidden items to prevent layout shift
  if (!mounted) {
     return (
       <div className="nav-links">
         <div className="hidden md:flex gap-6">
           <span className="text-transparent bg-gray-700/20 rounded h-4 w-20">Link</span>
           <span className="text-transparent bg-gray-700/20 rounded h-4 w-20">Link</span>
         </div>
         <div className="flex items-center gap-4">
            <div className="w-20 h-10 bg-gray-800/50 rounded" />
         </div>
       </div>
     );
  }

  // LOGGED IN MENU
  if (user) {
    return (
      <div className="nav-links flex items-center gap-4">
        {/* Main Actions */}
        <Button
          onClick={() => router.push("/create")}
          className="bg-gradient-to-r from-cyan-500 to-blue-500 text-white hover:from-cyan-600 hover:to-blue-600 flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          New Project
        </Button>
        
        <Button
          variant="ghost"
          onClick={() => router.push("/projects")}
          className="text-white hover:text-cyan-400"
        >
          My Projects
        </Button>

        {/* Dashboard with Avatar */}
        <Button
          variant="ghost"
          onClick={() => router.push("/dashboard")}
          className="text-white hover:text-cyan-400 flex items-center gap-2 pl-2"
        >
          <Avatar className="w-8 h-8 border border-white/10">
            <AvatarImage src={profile?.avatar_url} />
            <AvatarFallback className="bg-cyan-500 text-white text-xs">
              {profile?.full_name?.[0]?.toUpperCase() || profile?.email?.[0]?.toUpperCase() || "U"}
            </AvatarFallback>
          </Avatar>
          <span className="hidden sm:inline">Dashboard</span>
        </Button>
      </div>
    );
  }

  // LOGGED OUT MENU
  return (
    <div className="nav-links">
      <Link href="/how-it-works">How It Works</Link>
      <Link href="/features">Features</Link>
      <Link href="/pricing">Pricing</Link>
      
      <div className="flex items-center gap-4 ml-4">
        <Link href="/auth/signin">
            <Button
                variant="ghost"
                className="text-white hover:text-cyan-400"
            >
                Sign In
            </Button>
        </Link>
        <Link href="/auth/signup">
            <Button
                className="bg-gradient-to-r from-cyan-500 to-blue-500 text-white hover:from-cyan-600 hover:to-blue-600"
            >
                Try Free
            </Button>
        </Link>
      </div>
    </div>
  );
}