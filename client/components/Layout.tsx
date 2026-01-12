import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useRole } from "@/hooks/useRole";
import { useTheme } from "@/hooks/useTheme";
import { useAccessibility } from "@/hooks/useAccessibility";
import type { UserRole } from "@shared/types";
import { Button } from "@/components/ui/button";
import {
  LogOut,
  Home,
  Moon,
  Sun,
  Type,
  Contrast,
  Accessibility,
  MoreVertical,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Chatbot } from "@/components/Chatbot";

const ROLE_INFO: Record<UserRole, { label: string; icon: string }> = {
  msme: { label: "Borrower", icon: "🧑‍💼" },
  lender: { label: "Lender", icon: "🏦" },
  policymaker: { label: "Policy Maker", icon: "🏛️" },
};

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const { role, clearRole } = useRole();
  const { theme, toggleTheme, mounted } = useTheme();
  const { settings, toggleFontSize, toggleHighContrast, toggleReducedMotion, mounted: a11yMounted } = useAccessibility();
  const navigate = useNavigate();

  const handleLogout = () => {
    clearRole();
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-border bg-card shadow-sm">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            {/* Logo and Title */}
            <Link to={role ? `/${role}` : "/"} className="flex items-center gap-2">
              <div className="text-2xl font-bold text-primary">⚖️</div>
              <div>
                <div className="text-lg font-bold text-foreground">CREDIT WHERE DUE</div>
                <div className="text-xs text-muted-foreground">Fair Credit Assessment for All</div>
              </div>
            </Link>

            {/* Nav Links and User Info */}
            <div className="flex items-center gap-2">
              {/* Theme Toggle */}
              {mounted && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={toggleTheme}
                  title={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
                  className="relative"
                >
                  {theme === "light" ? (
                    <Moon className="h-5 w-5 text-muted-foreground hover:text-foreground" />
                  ) : (
                    <Sun className="h-5 w-5 text-muted-foreground hover:text-foreground" />
                  )}
                </Button>
              )}

              {/* Accessibility Menu */}
              {a11yMounted && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      title="Accessibility options"
                      className="relative"
                    >
                      <Accessibility className="h-5 w-5 text-muted-foreground hover:text-foreground" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56">
                    <DropdownMenuLabel className="flex items-center gap-2">
                      <Accessibility className="h-4 w-4" />
                      Accessibility
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />

                    {/* Font Size */}
                    <DropdownMenuItem onClick={toggleFontSize} className="flex items-center gap-2">
                      <Type className="h-4 w-4" />
                      <div className="flex-1">
                        <p className="text-sm font-medium">Text Size</p>
                        <p className="text-xs text-muted-foreground">
                          {settings.fontSize === "normal"
                            ? "Normal"
                            : settings.fontSize === "large"
                              ? "Large"
                              : "Extra Large"}
                        </p>
                      </div>
                    </DropdownMenuItem>

                    {/* High Contrast */}
                    <DropdownMenuItem
                      onClick={toggleHighContrast}
                      className="flex items-center gap-2"
                    >
                      <Contrast className="h-4 w-4" />
                      <div className="flex-1">
                        <p className="text-sm font-medium">High Contrast</p>
                        <p className="text-xs text-muted-foreground">
                          {settings.highContrast ? "Enabled" : "Disabled"}
                        </p>
                      </div>
                    </DropdownMenuItem>

                    {/* Reduced Motion */}
                    <DropdownMenuItem
                      onClick={toggleReducedMotion}
                      className="flex items-center gap-2"
                    >
                      <svg
                        className="h-4 w-4"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <path d="M13 2H3v18h10M17 2v18M21 2h-4v18h4" />
                      </svg>
                      <div className="flex-1">
                        <p className="text-sm font-medium">Reduced Motion</p>
                        <p className="text-xs text-muted-foreground">
                          {settings.reducedMotion ? "Enabled" : "Disabled"}
                        </p>
                      </div>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}

              {role && (
                <div className="hidden sm:flex items-center gap-2 px-3 py-1 rounded-lg bg-accent/10 text-accent-foreground">
                  <span className="text-sm font-medium">
                    {ROLE_INFO[role].icon} {ROLE_INFO[role].label}
                  </span>
                </div>
              )}

              {role && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => navigate(`/${role}`)}
                  className="hidden sm:inline-flex"
                >
                  <Home className="mr-2 h-4 w-4" />
                  Dashboard
                </Button>
              )}

              {role ? (
                <Button variant="outline" size="sm" onClick={handleLogout} className="gap-2">
                  <LogOut className="h-4 w-4" />
                  <span className="hidden sm:inline">Switch Role</span>
                </Button>
              ) : (
                <Button onClick={() => navigate("/")} className="gap-2">
                  Get Started
                </Button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-card mt-auto">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col md:flex-row justify-between items-center text-sm text-muted-foreground gap-4">
            <div>
              <p>© 2024 LoanAI. AI-Powered Credit Assessment Platform.</p>
            </div>
            <div className="flex gap-6">
              <a href="#" className="hover:text-foreground transition">
                Privacy Policy
              </a>
              <a href="#" className="hover:text-foreground transition">
                Terms of Service
              </a>
              <a href="#" className="hover:text-foreground transition">
                Contact Support
              </a>
            </div>
          </div>
        </div>
      </footer>

      {/* Chatbot */}
      <Chatbot />
    </div>
  );
}
