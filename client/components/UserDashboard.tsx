import React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Settings, LogOut } from "lucide-react";
import type { UserRole } from "@shared/types";

interface UserDashboardProps {
  role: UserRole;
  onLogout?: () => void;
}

const ROLE_PROFILES: Record<
  UserRole,
  {
    icon: string;
    label: string;
    title: string;
    description: string;
    metrics: Array<{
      label: string;
      value: string | number;
      sublabel?: string;
    }>;
    color: string;
  }
> = {
  msme: {
    icon: "🧑‍💼",
    label: "MSME Borrower",
    title: "Your Business Credit Profile",
    description: "Manage your credit score and loan applications",
    metrics: [
      { label: "Credit Score", value: "—", sublabel: "Not generated yet" },
      { label: "Loan Requests", value: "0", sublabel: "Active" },
      { label: "Documents", value: "0", sublabel: "Uploaded" },
    ],
    color: "bg-blue-50 border-blue-200 dark:bg-blue-950 dark:border-blue-800",
  },
  lender: {
    icon: "🏦",
    label: "Bank / NBFC",
    title: "Your Lending Dashboard",
    description: "Review applications and make lending decisions",
    metrics: [
      { label: "Applications", value: "5", sublabel: "Under review" },
      { label: "Approvals", value: "3", sublabel: "This month" },
      { label: "Portfolio Value", value: "$2.1M", sublabel: "Active loans" },
    ],
    color: "bg-green-50 border-green-200 dark:bg-green-950 dark:border-green-800",
  },
  policymaker: {
    icon: "🏛️",
    label: "Government / Policy Maker",
    title: "Policy & Insights Dashboard",
    description: "Monitor MSME ecosystem and design interventions",
    metrics: [
      { label: "MSMEs Tracked", value: "50+", sublabel: "Active" },
      { label: "Avg Credit Score", value: "580", sublabel: "Ecosystem" },
      { label: "Credit Gap", value: "20", sublabel: "Points below target" },
    ],
    color: "bg-purple-50 border-purple-200 dark:bg-purple-950 dark:border-purple-800",
  },
};

export function UserDashboard({ role, onLogout }: UserDashboardProps) {
  const profile = ROLE_PROFILES[role];

  return (
    <Card className={`border-2 ${profile.color}`}>
      <CardHeader>
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-start gap-4">
            <div className="text-4xl">{profile.icon}</div>
            <div>
              <CardTitle className="text-2xl">{profile.title}</CardTitle>
              <CardDescription className="mt-1">{profile.description}</CardDescription>
            </div>
          </div>
          <Badge variant="secondary" className="whitespace-nowrap">
            {profile.label}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {profile.metrics.map((metric, idx) => (
            <div key={idx} className="p-4 rounded-lg bg-background/50 border border-border">
              <p className="text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wide">
                {metric.label}
              </p>
              <p className="text-2xl font-bold text-foreground mb-1">{metric.value}</p>
              {metric.sublabel && <p className="text-xs text-muted-foreground">{metric.sublabel}</p>}
            </div>
          ))}
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 pt-4 border-t">
          <Button variant="outline" size="sm" className="flex-1 gap-2">
            <Settings className="h-4 w-4" />
            Settings
          </Button>
          {onLogout && (
            <Button variant="outline" size="sm" className="flex-1 gap-2" onClick={onLogout}>
              <LogOut className="h-4 w-4" />
              Logout
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
