import { createFileRoute, Outlet, Link, useLocation } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Loader2, ShieldAlert, Lock, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/admin")({
  component: AdminLayoutGuard,
});

type AuthState = "loading" | "authorized" | "unauthorized";

function AdminLayoutGuard() {
  const location = useLocation();
  const [authState, setAuthState] = useState<AuthState>("loading");

  useEffect(() => {
    // Login route does not require prior authentication
    if (location.pathname.startsWith("/admin/login")) {
      setAuthState("authorized");
      return;
    }

    const verifyAdmin = () => {
      try {
        const adminToken = localStorage.getItem("lk-admin-token");
        const adminProfileRaw = localStorage.getItem("lk-admin-profile");

        if (!adminToken) {
          setAuthState("unauthorized");
          return;
        }

        if (adminProfileRaw) {
          const profile = JSON.parse(adminProfileRaw);
          if (profile && profile.role !== "admin") {
            setAuthState("unauthorized");
            return;
          }
        }

        setAuthState("authorized");
      } catch (err) {
        console.error("Admin verification error:", err);
        setAuthState("unauthorized");
      }
    };

    verifyAdmin();
  }, [location.pathname]);

  // Fallback Loading Indicator while auth state is resolving
  if (authState === "loading") {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background px-4">
        <div className="flex flex-col items-center space-y-4 text-center">
          <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center">
            <Loader2 className="w-7 h-7 text-primary animate-spin" />
          </div>
          <div className="space-y-1">
            <h2 className="text-xl font-bold tracking-tight text-foreground">Verifying Authorization</h2>
            <p className="text-sm text-muted-foreground">Checking admin privileges, please wait...</p>
          </div>
        </div>
      </div>
    );
  }

  // Access Denied / Fallback View if not authenticated or lacks admin role
  if (authState === "unauthorized") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-muted/20 px-4 py-12">
        <div className="w-full max-w-md p-8 bg-card rounded-3xl border shadow-xl text-center space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-destructive/10 text-destructive flex items-center justify-center mx-auto">
            <ShieldAlert className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <h1 className="text-2xl font-serif font-bold text-foreground">Access Restricted</h1>
            <p className="text-sm text-muted-foreground leading-relaxed">
              You must be logged in with an administrator account to access the LK Printers management console.
            </p>
          </div>

          <div className="space-y-3 pt-2">
            <Button asChild className="w-full h-11 rounded-xl gap-2 font-medium">
              <Link to="/admin/login">
                <Lock className="w-4 h-4" />
                Go to Admin Login
                <ArrowRight className="w-4 h-4 ml-auto" />
              </Link>
            </Button>
            <Button asChild variant="outline" className="w-full h-11 rounded-xl">
              <Link to="/login">User Account Login</Link>
            </Button>
          </div>

          <div className="pt-2 border-t">
            <Link to="/" className="text-xs text-muted-foreground hover:text-foreground transition-colors">
              &larr; Return to Homepage
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <Outlet />;
}
