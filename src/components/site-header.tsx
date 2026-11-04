import { Link } from "@tanstack/react-router";
import { User, Sun, Moon, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/components/theme-provider";
import { useState, useEffect } from "react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { LkLogo } from "@/components/lk-logo";

export function SiteHeader() {
  const { theme, setTheme } = useTheme();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userName, setUserName] = useState("");

  useEffect(() => {
    const checkAuth = () => {
      const token = localStorage.getItem("lk-auth-token");
      const profileStr = localStorage.getItem("lk-printer-profile");
      if (token && profileStr) {
        setIsLoggedIn(true);
        try {
          const profile = JSON.parse(profileStr);
          const rawName = (profile.name !== "Customer" ? profile.name : null) || profile.username || profile.yourName || profile.businessName || profile.company || "";
          let finalName = rawName.trim();
          if (!finalName || finalName.toLowerCase() === "loading..." || finalName.toLowerCase() === "not selected" || finalName.toLowerCase() === "guest customer" || finalName.toLowerCase() === "customer") {
            finalName = "Account";
          }
          setUserName(finalName);
        } catch {
          setUserName("Account");
        }
      } else {
        setIsLoggedIn(false);
        setUserName("");
      }
    };
    checkAuth();
    window.addEventListener("storage", checkAuth);
    window.addEventListener("lk-auth-changed", checkAuth);
    return () => {
      window.removeEventListener("storage", checkAuth);
      window.removeEventListener("lk-auth-changed", checkAuth);
    };
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur-md">
      <div className="container mx-auto px-6 py-4 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 group transition-opacity hover:opacity-90" aria-label="LK Printers Home">
          <LkLogo size="md" />
        </Link>

        <nav className="hidden md:flex items-center gap-8 text-sm font-medium">
          <Link to="/" activeOptions={{ exact: true }} activeProps={{ className: "text-primary" }} className="text-foreground/80 hover:text-primary transition-colors">
            Home
          </Link>
          <Link to="/rate-list" activeProps={{ className: "text-primary font-bold" }} className="text-foreground/80 hover:text-primary transition-colors font-medium">
            Rate List
          </Link>
          <a href="/#categories" className="text-foreground/80 hover:text-primary transition-colors">Categories</a>
          <a href="/#about" className="text-foreground/80 hover:text-primary transition-colors">About</a>
          <a href="/#contact" className="text-foreground/80 hover:text-primary transition-colors">Contact</a>
          <Link to="/account/orders" activeProps={{ className: "text-primary" }} className="text-foreground/80 hover:text-primary transition-colors">My Orders</Link>
          <Link to="/admin" activeProps={{ className: "text-primary" }} className="text-foreground/80 hover:text-primary transition-colors font-bold text-red-600 dark:text-red-400">Admin Panel</Link>
        </nav>

        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(theme === "light" ? "dark" : "light")}
            aria-label="Toggle theme"
          >
            {theme === "light" ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
          </Button>

          {/* Desktop Login */}
          {isLoggedIn ? (
            <Button variant="outline" size="sm" asChild className="hidden sm:inline-flex gap-2">
              <Link to="/account/orders">
                <User className="w-4 h-4 text-primary" /> {userName}
              </Link>
            </Button>
          ) : (
            <Button variant="outline" size="sm" asChild className="hidden sm:inline-flex gap-2">
              <Link to="/login">
                <User className="w-4 h-4" /> Login
              </Link>
            </Button>
          )}

          {/* Mobile Menu */}
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden">
                <Menu className="w-5 h-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[300px] sm:w-[400px]">
              <SheetHeader>
                <SheetTitle className="text-left pt-2 pb-1">
                  <Link to="/" className="inline-flex items-center">
                    <LkLogo size="sm" />
                  </Link>
                </SheetTitle>
              </SheetHeader>
              <div className="flex flex-col gap-6 mt-10">
                <Link to="/" className="text-lg font-medium hover:text-primary transition-colors">Home</Link>
                <Link to="/rate-list" className="text-lg font-medium hover:text-primary transition-colors">Rate List</Link>
                <a href="/#categories" className="text-lg font-medium hover:text-primary transition-colors">Categories</a>
                <a href="/#about" className="text-lg font-medium hover:text-primary transition-colors">About Us</a>
                <a href="/#contact" className="text-lg font-medium hover:text-primary transition-colors">Contact</a>
                <Link to="/account/orders" className="text-lg font-medium hover:text-primary transition-colors text-blue-600">My Orders</Link>
                <Link to="/admin" className="text-lg font-bold hover:text-primary transition-colors text-red-600 dark:text-red-400">Admin Panel</Link>
                <hr className="border-muted" />
                {isLoggedIn ? (
                  <Button asChild className="w-full justify-start gap-2" variant="outline">
                    <Link to="/account/orders">
                      <User className="w-4 h-4 text-primary" /> {userName}
                    </Link>
                  </Button>
                ) : (
                  <Button asChild className="w-full justify-start gap-2" variant="outline">
                    <Link to="/login">
                      <User className="w-4 h-4" /> Login / Register
                    </Link>
                  </Button>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
