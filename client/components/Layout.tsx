import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useRole } from "@/hooks/useRole";
import type { UserRole } from "@shared/types";
import { Button } from "@/components/ui/button";
import { LogOut, Home } from "lucide-react";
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
            <div className="flex items-center gap-6">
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
