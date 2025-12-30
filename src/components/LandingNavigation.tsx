"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { supabase } from "@/integrations/supabase/client";
import { Plus, X, Coins } from "lucide-react";
import { getUserBalance } from "@/services/tokenService";

export default function LandingNavigation() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [mounted, setMounted] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [tokenBalance, setTokenBalance] = useState<number>(0);
  const [loadingTokens, setLoadingTokens] = useState(false);

  // Load token balance
  const loadTokenBalance = async (userId: string) => {
    try {
      setLoadingTokens(true);
      const balance = await getUserBalance(userId);
      setTokenBalance(balance.tokens);
    } catch (error) {
      console.error("Error loading token balance:", error);
    } finally {
      setLoadingTokens(false);
    }
  };

  useEffect(() => {
    setMounted(true);
    
    const checkAuth = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);

      if (user) {
        const { data: profileData } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", user.id)
          .single();
        
        if (profileData) {
          setProfile(profileData);
        }

        // Load token balance
        await loadTokenBalance(user.id);

        // Subscribe to token balance changes
        const channel = supabase
          .channel("token-balance-changes")
          .on(
            "postgres_changes",
            {
              event: "*",
              schema: "public",
              table: "user_tokens",
              filter: `user_id=eq.${user.id}`,
            },
            async () => {
              // Reload balance when tokens change
              await loadTokenBalance(user.id);
            }
          )
          .subscribe();

        return () => {
          supabase.removeChannel(channel);
        };
      }
    };
    
    checkAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      const currentUser = session?.user ?? null;
      setUser(currentUser);

      if (currentUser) {
        const { data: profileData } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", currentUser.id)
          .single();
        
        if (profileData) {
          setProfile(profileData);
        }

        // Load token balance
        await loadTokenBalance(currentUser.id);
      } else {
        setProfile(null);
        setTokenBalance(0);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  // Close mobile menu when route changes
  useEffect(() => {
    const handleRouteChange = () => setMobileMenuOpen(false);
    router.events?.on("routeChangeComplete", handleRouteChange);
    return () => {
      router.events?.off("routeChangeComplete", handleRouteChange);
    };
  }, [router]);

  // Prevent body scroll when mobile menu is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [mobileMenuOpen]);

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
      <>
        {/* Desktop Navigation */}
        <div className="nav-links hidden md:flex items-center gap-4">
          {/* Token Balance - Golden Yellow */}
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
            <Coins className="w-4 h-4 text-yellow-500" />
            <span className="text-yellow-500 font-semibold">
              {loadingTokens ? "..." : profile?.user_role === "ADMIN" ? "∞" : tokenBalance.toLocaleString()}
            </span>
          </div>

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
            <span className="hidden lg:inline">Dashboard</span>
          </Button>
        </div>

        {/* Mobile Menu Button */}
        <button
          className="mobile-menu-btn md:hidden"
          onClick={() => setMobileMenuOpen(true)}
          aria-label="Open menu"
        >
          <span></span>
          <span></span>
          <span></span>
        </button>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <>
            {/* Backdrop */}
            <div 
              className="mobile-menu-backdrop"
              onClick={() => setMobileMenuOpen(false)}
            />
            
            {/* Drawer */}
            <div className="mobile-menu-drawer">
              {/* Close Button */}
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="absolute top-4 right-4 text-white hover:text-cyan-400 transition-colors"
                aria-label="Close menu"
              >
                <X className="w-6 h-6" />
              </button>

              {/* User Info */}
              <div className="flex items-center gap-3 p-6 border-b border-white/10">
                <Avatar className="w-12 h-12 border-2 border-cyan-500">
                  <AvatarImage src={profile?.avatar_url} />
                  <AvatarFallback className="bg-cyan-500 text-white">
                    {profile?.full_name?.[0]?.toUpperCase() || profile?.email?.[0]?.toUpperCase() || "U"}
                  </AvatarFallback>
                </Avatar>
                <div className="flex flex-col flex-1">
                  <span className="text-white font-semibold">{profile?.full_name || "User"}</span>
                  <span className="text-white/60 text-sm">{profile?.email}</span>
                  {/* Token Balance */}
                  <div className="flex items-center gap-2 mt-2 px-2 py-1 rounded bg-yellow-500/10 border border-yellow-500/20 w-fit">
                    <Coins className="w-3 h-3 text-yellow-500" />
                    <span className="text-yellow-500 font-semibold text-sm">
                      {loadingTokens ? "..." : profile?.user_role === "ADMIN" ? "∞" : tokenBalance.toLocaleString()} tokens
                    </span>
                  </div>
                </div>
              </div>

              {/* Navigation Links */}
              <nav className="flex flex-col gap-2 p-6">
                <Button
                  onClick={() => router.push("/create")}
                  className="w-full justify-start bg-gradient-to-r from-cyan-500 to-blue-500 text-white hover:from-cyan-600 hover:to-blue-600 flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  New Project
                </Button>
                
                <Button
                  variant="ghost"
                  onClick={() => router.push("/projects")}
                  className="w-full justify-start text-white hover:text-cyan-400 hover:bg-white/5"
                >
                  My Projects
                </Button>

                <Button
                  variant="ghost"
                  onClick={() => router.push("/dashboard")}
                  className="w-full justify-start text-white hover:text-cyan-400 hover:bg-white/5"
                >
                  Dashboard
                </Button>
              </nav>
            </div>
          </>
        )}
      </>
    );
  }

  // LOGGED OUT MENU
  return (
    <>
      {/* Desktop Navigation */}
      <div className="nav-links hidden md:flex items-center gap-6">
        <Link href="/how-it-works" className="text-white/80 hover:text-cyan-400 transition-colors">
          How It Works
        </Link>
        <Link href="/features" className="text-white/80 hover:text-cyan-400 transition-colors">
          Features
        </Link>
        <Link href="/pricing" className="text-white/80 hover:text-cyan-400 transition-colors">
          Pricing
        </Link>
        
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

      {/* Mobile Menu Button */}
      <button
        className="mobile-menu-btn md:hidden"
        onClick={() => setMobileMenuOpen(true)}
        aria-label="Open menu"
      >
        <span></span>
        <span></span>
        <span></span>
      </button>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <>
          {/* Backdrop */}
          <div 
            className="mobile-menu-backdrop"
            onClick={() => setMobileMenuOpen(false)}
          />
          
          {/* Drawer */}
          <div className="mobile-menu-drawer">
            {/* Close Button */}
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="absolute top-4 right-4 text-white hover:text-cyan-400 transition-colors"
              aria-label="Close menu"
            >
              <X className="w-6 h-6" />
            </button>

            {/* Brand */}
            <div className="p-6 border-b border-white/10">
              <span className="text-2xl font-bold bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
                Revidify
              </span>
            </div>

            {/* Navigation Links */}
            <nav className="flex flex-col gap-2 p-6">
              <Link href="/how-it-works">
                <Button
                  variant="ghost"
                  className="w-full justify-start text-white hover:text-cyan-400 hover:bg-white/5"
                >
                  How It Works
                </Button>
              </Link>
              <Link href="/features">
                <Button
                  variant="ghost"
                  className="w-full justify-start text-white hover:text-cyan-400 hover:bg-white/5"
                >
                  Features
                </Button>
              </Link>
              <Link href="/pricing">
                <Button
                  variant="ghost"
                  className="w-full justify-start text-white hover:text-cyan-400 hover:bg-white/5"
                >
                  Pricing
                </Button>
              </Link>
              
              <div className="flex flex-col gap-2 mt-4 pt-4 border-t border-white/10">
                <Link href="/auth/signin">
                  <Button
                    variant="ghost"
                    className="w-full text-white hover:text-cyan-400 hover:bg-white/5"
                  >
                    Sign In
                  </Button>
                </Link>
                <Link href="/auth/signup">
                  <Button
                    className="w-full bg-gradient-to-r from-cyan-500 to-blue-500 text-white hover:from-cyan-600 hover:to-blue-600"
                  >
                    Try Free
                  </Button>
                </Link>
              </div>
            </nav>
          </div>
        </>
      )}
    </>
  );
}