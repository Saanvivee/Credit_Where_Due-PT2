import { useState, useMemo, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useRole } from "@/hooks/useRole";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Search,
  TrendingUp,
  Filter,
  CheckCircle2,
  AlertCircle,
  XCircle,
  Sparkles,
  Settings,
} from "lucide-react";
import { UserDashboard } from "@/components/UserDashboard";
import { generateCreditAssessment } from "@/services/ai";
import type { CreditAssessment, MSMEData, PublishedMSME } from "@shared/types";

// Mock MSME data for demo purposes
const MOCK_MSMES: Array<{
  data: Partial<MSMEData>;
  assessment: CreditAssessment;
}> = [
  {
    data: {
      businessName: "TechStart Solutions",
      businessType: "Technology",
      annualRevenue: 8000000,
      yearsInBusiness: 4,
      employeeCount: 12,
      businessAddress: "Bangalore, Karnataka",
      creditHistory: "excellent",
      repaymentHistory: "on-time",
      existingLoans: 1,
    },
    assessment: {} as CreditAssessment,
  },
  {
    data: {
      businessName: "Green Manufacturing Ltd",
      businessType: "Manufacturing",
      annualRevenue: 15000000,
      yearsInBusiness: 8,
      employeeCount: 45,
      businessAddress: "Pune, Maharashtra",
      creditHistory: "good",
      repaymentHistory: "on-time",
      existingLoans: 2,
    },
    assessment: {} as CreditAssessment,
  },
  {
    data: {
      businessName: "Retail Hub Co",
      businessType: "Retail",
      annualRevenue: 5000000,
      yearsInBusiness: 3,
      employeeCount: 8,
      businessAddress: "Delhi, Delhi",
      creditHistory: "fair",
      repaymentHistory: "delayed",
      existingLoans: 1,
    },
    assessment: {} as CreditAssessment,
  },
  {
    data: {
      businessName: "Agricultural Exports Inc",
      businessType: "Agriculture",
      annualRevenue: 12000000,
      yearsInBusiness: 6,
      employeeCount: 25,
      businessAddress: "Ludhiana, Punjab",
      creditHistory: "good",
      repaymentHistory: "on-time",
      existingLoans: 0,
    },
    assessment: {} as CreditAssessment,
  },
  {
    data: {
      businessName: "Service Providers Ltd",
      businessType: "Services",
      annualRevenue: 3500000,
      yearsInBusiness: 2,
      employeeCount: 5,
      businessAddress: "Mumbai, Maharashtra",
      creditHistory: "fair",
      repaymentHistory: "on-time",
      existingLoans: 0,
    },
    assessment: {} as CreditAssessment,
  },
];

// Generate assessments for mock data
const MOCK_MSMES_WITH_ASSESSMENTS = MOCK_MSMES.map((item) => ({
  ...item,
  assessment: generateCreditAssessment(item.data),
}));

export default function LenderDashboard() {
  const { role } = useRole();
  const navigate = useNavigate();

  // Redirect if not lender
  if (role && role !== "lender") {
    navigate("/");
  }

  const [searchTerm, setSearchTerm] = useState("");
  const [riskFilter, setRiskFilter] = useState<string>("all");
  const [selectedMSME, setSelectedMSME] = useState<{
    data: Partial<MSMEData>;
    assessment: CreditAssessment;
  } | null>(null);
  const [msmesList, setMsmesList] = useState<
    { data: Partial<MSMEData>; assessment: CreditAssessment }[]
  >([]);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [lenderActions, setLenderActions] = useState<any[]>([]);

  // Load published MSMEs and actions from localStorage
  useEffect(() => {
    const publishedMSMEs = localStorage.getItem("publishedMSMEs");
    const published = publishedMSMEs ? JSON.parse(publishedMSMEs) : [];

    // Convert published MSMEs to the format expected by this component
    const publishedFormatted = published.map((p: PublishedMSME) => ({
      data: p.msmeData,
      assessment: p.assessment,
      publishedId: p.id,
      publishedAt: p.publishedAt,
    }));

    // Combine mock data with published MSMEs
    setMsmesList([...publishedFormatted, ...MOCK_MSMES_WITH_ASSESSMENTS]);

    // Load lender actions
    const actions = localStorage.getItem("lenderActions");
    setLenderActions(actions ? JSON.parse(actions) : []);
  }, []);

  const filteredMSMEs = useMemo(() => {
    return msmesList.filter((msme) => {
      const matchesSearch =
        msme.data.businessName
          ?.toLowerCase()
          .includes(searchTerm.toLowerCase()) ||
        msme.data.businessType
          ?.toLowerCase()
          .includes(searchTerm.toLowerCase()) ||
        msme.data.businessAddress
          ?.toLowerCase()
          .includes(searchTerm.toLowerCase());

      const matchesRisk =
        riskFilter === "all" || msme.assessment.riskLevel === riskFilter;

      return matchesSearch && matchesRisk;
    });
  }, [searchTerm, riskFilter, msmesList]);

  const stats = useMemo(
    () => ({
      total: msmesList.length,
      approveRecommended: msmesList.filter(
        (m) =>
          m.assessment.riskLevel === "very-low" ||
          m.assessment.riskLevel === "low",
      ).length,
      reviewRequired: msmesList.filter(
        (m) => m.assessment.riskLevel === "medium",
      ).length,
      rejectRecommended: msmesList.filter(
        (m) =>
          m.assessment.riskLevel === "high" ||
          m.assessment.riskLevel === "very-high",
      ).length,
    }),
    [msmesList],
  );

  const actionStats = useMemo(
    () => ({
      approved: lenderActions.filter((a) => a.action === "approve").length,
      reviewed: lenderActions.filter((a) => a.action === "review").length,
      declined: lenderActions.filter((a) => a.action === "decline").length,
    }),
    [lenderActions],
  );

  const handleActionTaken = () => {
    // Reload actions from localStorage
    const actions = localStorage.getItem("lenderActions");
    setLenderActions(actions ? JSON.parse(actions) : []);
  };

  const getRiskColor = (risk: string) => {
    const colors: Record<string, string> = {
      "very-low": "bg-success text-success-foreground",
      low: "bg-accent text-accent-foreground",
      medium: "bg-warning text-warning-foreground",
      high: "bg-orange-500 text-white",
      "very-high": "bg-destructive text-destructive-foreground",
    };
    return colors[risk] || "bg-muted text-muted-foreground";
  };

  const getActionIcon = (action: string) => {
    if (action === "approve")
      return <CheckCircle2 className="h-5 w-5 text-success" />;
    if (action === "review")
      return <AlertCircle className="h-5 w-5 text-warning" />;
    return <XCircle className="h-5 w-5 text-destructive" />;
  };

  return (
    <Layout>
      <div className="space-y-6">
        {/* User Dashboard Profile */}
        <UserDashboard role="lender" onLogout={() => navigate("/")} />

        {/* Header */}
        <div className="space-y-2">
          <h1 className="text-3xl md:text-4xl font-bold">
            🏦 Lender Dashboard
          </h1>
          <p className="text-muted-foreground">
            Browse MSME applications and make AI-assisted lending decisions
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total Applications
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.total}</div>
            </CardContent>
          </Card>

          <Card className="border-success/50 bg-success/5">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-success">
                Approve
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-success">
                {stats.approveRecommended}
              </div>
            </CardContent>
          </Card>

          <Card className="border-warning/50 bg-warning/5">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-warning">
                Review
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-warning">
                {stats.reviewRequired}
              </div>
            </CardContent>
          </Card>

          <Card className="border-destructive/50 bg-destructive/5">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-destructive">
                Decline
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-destructive">
                {stats.rejectRecommended}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Action Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="border-success/50 bg-success/5">
            <CardHeader className="pb-3 flex flex-row items-center justify-between space-y-0">
              <CardTitle className="text-sm font-medium text-success">
                Approved
              </CardTitle>
              <CheckCircle2 className="h-5 w-5 text-success" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-success">
                {actionStats.approved}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Applications approved
              </p>
            </CardContent>
          </Card>

          <Card className="border-warning/50 bg-warning/5">
            <CardHeader className="pb-3 flex flex-row items-center justify-between space-y-0">
              <CardTitle className="text-sm font-medium text-warning">
                Under Review
              </CardTitle>
              <AlertCircle className="h-5 w-5 text-warning" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-warning">
                {actionStats.reviewed}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Applications in review
              </p>
            </CardContent>
          </Card>

          <Card className="border-destructive/50 bg-destructive/5">
            <CardHeader className="pb-3 flex flex-row items-center justify-between space-y-0">
              <CardTitle className="text-sm font-medium text-destructive">
                Declined
              </CardTitle>
              <XCircle className="h-5 w-5 text-destructive" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-destructive">
                {actionStats.declined}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Applications declined
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Header with Settings */}
        <div className="flex items-center justify-between">
          <div className="space-y-0">
            <h2 className="text-xl font-semibold">Browse Applications</h2>
            <p className="text-sm text-muted-foreground">
              View and evaluate MSME loan applications
            </p>
          </div>
          <Button
            variant="outline"
            size="icon"
            onClick={() => setIsSettingsOpen(true)}
            title="Lender Settings"
          >
            <Settings className="h-4 w-4" />
          </Button>
        </div>

        {/* Main Content */}
        <Tabs defaultValue="browse" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="browse">Browse Applications</TabsTrigger>
            <TabsTrigger value="analysis" disabled={!selectedMSME}>
              Detailed Analysis
            </TabsTrigger>
          </TabsList>

          {/* Browse Tab */}
          <TabsContent value="browse" className="space-y-4 mt-6">
            {/* Search and Filter */}
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by business name, type, or location..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>

              <Select value={riskFilter} onValueChange={setRiskFilter}>
                <SelectTrigger className="w-full md:w-40">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Filter by risk" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Risk Levels</SelectItem>
                  <SelectItem value="very-low">Very Low</SelectItem>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="very-high">Very High</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* MSME Cards Grid */}
            <div className="grid gap-4">
              {filteredMSMEs.length === 0 ? (
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    No MSMEs match your search criteria
                  </AlertDescription>
                </Alert>
              ) : (
                filteredMSMEs.map((msme, idx) => (
                  <Card
                    key={idx}
                    className={`cursor-pointer hover:shadow-card-lg transition-all ${selectedMSME === msme ? "ring-2 ring-primary" : ""}`}
                    onClick={() => {
                      setSelectedMSME(msme);
                      const browse = document.querySelector(
                        '[value="browse"]',
                      ) as HTMLElement;
                      browse?.click();
                      setTimeout(() => {
                        const analysis = document.querySelector(
                          '[value="analysis"]',
                        ) as HTMLElement;
                        analysis?.click();
                      }, 100);
                    }}
                  >
                    <CardContent className="pt-6">
                      <div className="grid md:grid-cols-12 gap-4 items-start">
                        {/* Business Info */}
                        <div className="md:col-span-4">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-bold text-lg">
                              {msme.data.businessName}
                            </h3>
                            {(msme as any).publishedAt && (
                              <Badge
                                variant="secondary"
                                className="gap-1 text-xs"
                              >
                                <Sparkles className="h-3 w-3" />
                                New
                              </Badge>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground mb-2">
                            {msme.data.businessType}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {msme.data.businessAddress}
                          </p>
                        </div>

                        {/* Credit Score */}
                        <div className="md:col-span-2">
                          <p className="text-xs text-muted-foreground mb-1">
                            Credit Score
                          </p>
                          <div className="text-2xl font-bold text-primary">
                            {msme.assessment.creditScore}
                          </div>
                          <p className="text-xs text-muted-foreground">
                            Out of 900
                          </p>
                        </div>

                        {/* Risk Badge */}
                        <div className="md:col-span-2">
                          <p className="text-xs text-muted-foreground mb-2">
                            Risk Level
                          </p>
                          <Badge
                            className={getRiskColor(msme.assessment.riskLevel)}
                          >
                            {msme.assessment.riskLevel.replace("-", " ")}
                          </Badge>
                        </div>

                        {/* Action */}
                        <div className="md:col-span-2 flex items-center justify-center">
                          <div className="flex flex-col items-center gap-2">
                            {getActionIcon(
                              msme.assessment.loanEligibility.eligible
                                ? "approve"
                                : "review",
                            )}
                            <span className="text-xs font-semibold">
                              {msme.assessment.loanEligibility.eligible
                                ? "Eligible"
                                : "Review"}
                            </span>
                          </div>
                        </div>

                        {/* View Button */}
                        <div className="md:col-span-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedMSME(msme);
                              const analysis = document.querySelector(
                                '[value="analysis"]',
                              ) as HTMLElement;
                              setTimeout(() => {
                                analysis?.click();
                              }, 0);
                            }}
                            className="w-full"
                          >
                            View Details
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>

          {/* Analysis Tab */}
          <TabsContent value="analysis" className="space-y-6 mt-6">
            {selectedMSME && (
              <LenderAnalysisView
                msme={selectedMSME}
                allMSMEs={msmesList}
                onActionTaken={handleActionTaken}
              />
            )}
          </TabsContent>
        </Tabs>
      </div>

      {/* Settings Modal */}
      <Dialog open={isSettingsOpen} onOpenChange={setIsSettingsOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Lender Settings</DialogTitle>
            <DialogDescription>
              Configure your lending preferences and rules
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            {/* Risk Tolerance */}
            <div className="space-y-3">
              <Label className="text-sm font-semibold">
                Risk Tolerance Level
              </Label>
              <Select defaultValue="medium">
                <SelectTrigger>
                  <SelectValue placeholder="Select risk level" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">
                    Low Risk (Only Approve Very Low)
                  </SelectItem>
                  <SelectItem value="medium">
                    Medium Risk (Approve Low + Medium)
                  </SelectItem>
                  <SelectItem value="high">High Risk (Approve All)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Minimum Credit Score */}
            <div className="space-y-3">
              <Label className="text-sm font-semibold">
                Minimum Credit Score
              </Label>
              <div className="flex items-center gap-4">
                <Input
                  type="number"
                  placeholder="e.g., 600"
                  min="300"
                  max="900"
                  defaultValue="600"
                />
                <span className="text-sm text-muted-foreground">
                  out of 900
                </span>
              </div>
            </div>

            {/* Auto-Actions */}
            <div className="space-y-3">
              <Label className="text-sm font-semibold">Automatic Actions</Label>
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <span className="text-sm">
                  Auto-approve very low risk applications
                </span>
                <input type="checkbox" className="h-4 w-4" defaultChecked />
              </div>
            </div>

            {/* Loan Amount Limits */}
            <div className="space-y-3">
              <Label className="text-sm font-semibold">
                Maximum Loan Per Application
              </Label>
              <Input
                type="number"
                placeholder="e.g., 5000000"
                defaultValue="5000000"
              />
              <p className="text-xs text-muted-foreground">
                Recommended loan amounts above this will be flagged
              </p>
            </div>
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setIsSettingsOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                setIsSettingsOpen(false);
                // TODO: Save settings to localStorage
              }}
            >
              Save Settings
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Layout>
  );
}

interface LenderAnalysisViewProps {
  msme: (typeof MSMES_WITH_ASSESSMENTS)[0];
  allMSMEs: (typeof MSMES_WITH_ASSESSMENTS)[];
  onActionTaken?: (
    msmeId: string,
    action: "approve" | "review" | "decline",
  ) => void;
}

function LenderAnalysisView({
  msme,
  allMSMEs,
  onActionTaken,
}: LenderAnalysisViewProps) {
  const handleApproveAction = (action: "approve" | "review" | "decline") => {
    // Save action to localStorage
    const actions = localStorage.getItem("lenderActions");
    const actionsList = actions ? JSON.parse(actions) : [];

    // Remove any previous action for this MSME
    const filtered = actionsList.filter(
      (a: any) =>
        a.msmeId !== (msme as any).publishedId &&
        a.msmeName !== msme.data.businessName,
    );

    // Add new action
    filtered.push({
      msmeId: (msme as any).publishedId || msme.data.businessName,
      msmeName: msme.data.businessName,
      action,
      timestamp: new Date().toISOString(),
    });

    localStorage.setItem("lenderActions", JSON.stringify(filtered));

    if (onActionTaken) {
      onActionTaken(
        (msme as any).publishedId || msme.data.businessName,
        action,
      );
    }

    // Show success message
    alert(`Application marked as "${action.toUpperCase()}"`);
  };
  const scorePercentile = Math.round(
    (allMSMEs.filter(
      (m) => m.assessment.creditScore >= msme.assessment.creditScore,
    ).length /
      allMSMEs.length) *
      100,
  );

  const getRiskColor = (risk: string) => {
    const colors: Record<string, string> = {
      "very-low": "bg-success text-success-foreground",
      low: "bg-accent text-accent-foreground",
      medium: "bg-warning text-warning-foreground",
      high: "bg-orange-500 text-white",
      "very-high": "bg-destructive text-destructive-foreground",
    };
    return colors[risk] || "bg-muted text-muted-foreground";
  };

  const getRecommendedAction = (riskLevel: string) => {
    if (riskLevel === "very-low" || riskLevel === "low") return "approve";
    if (riskLevel === "medium") return "review";
    return "reject";
  };

  const actionMap = {
    approve: {
      label: "APPROVE",
      color: "bg-success text-success-foreground",
      icon: "✓",
    },
    review: {
      label: "REVIEW",
      color: "bg-warning text-warning-foreground",
      icon: "⚠",
    },
    reject: {
      label: "DECLINE",
      color: "bg-destructive text-destructive-foreground",
      icon: "✕",
    },
  };

  const action = getRecommendedAction(msme.assessment.riskLevel);
  const actionInfo = actionMap[action as keyof typeof actionMap];

  return (
    <div className="space-y-6">
      {/* Main Analysis Card */}
      <div className="grid md:grid-cols-3 gap-6">
        <div className="md:col-span-2">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-start mb-4">
                <div>
                  <CardTitle className="text-2xl mb-1">
                    {msme.data.businessName}
                  </CardTitle>
                  <CardDescription>
                    {msme.data.businessType} • {msme.data.businessAddress}
                  </CardDescription>
                </div>
                <div
                  className={`px-4 py-2 rounded-lg font-bold text-white ${actionInfo.color}`}
                >
                  {actionInfo.icon} {actionInfo.label}
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Risk Assessment */}
              <div>
                <h3 className="font-semibold mb-3">Risk Assessment</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-secondary/5 rounded-lg">
                    <span className="text-sm">Risk Level</span>
                    <Badge className={getRiskColor(msme.assessment.riskLevel)}>
                      {msme.assessment.riskLevel
                        .replace("-", " ")
                        .toUpperCase()}
                    </Badge>
                  </div>

                  <div className="flex items-center justify-between p-3 bg-secondary/5 rounded-lg">
                    <span className="text-sm">Credit Score Percentile</span>
                    <span className="font-bold text-primary">
                      {scorePercentile}th
                    </span>
                  </div>

                  <div className="flex items-center justify-between p-3 bg-secondary/5 rounded-lg">
                    <span className="text-sm">Loan Eligible</span>
                    <span
                      className={`font-bold ${msme.assessment.loanEligibility.eligible ? "text-success" : "text-destructive"}`}
                    >
                      {msme.assessment.loanEligibility.eligible ? "Yes" : "No"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Financial Overview */}
              <div>
                <h3 className="font-semibold mb-3">Financial Overview</h3>
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 bg-primary/5 rounded-lg">
                    <p className="text-xs text-muted-foreground mb-1">
                      Annual Revenue
                    </p>
                    <p className="font-bold text-primary">
                      ₹{(msme.data.annualRevenue || 0).toLocaleString()}
                    </p>
                  </div>

                  <div className="p-3 bg-primary/5 rounded-lg">
                    <p className="text-xs text-muted-foreground mb-1">
                      Years in Business
                    </p>
                    <p className="font-bold text-primary">
                      {msme.data.yearsInBusiness} years
                    </p>
                  </div>

                  <div className="p-3 bg-primary/5 rounded-lg">
                    <p className="text-xs text-muted-foreground mb-1">
                      Employees
                    </p>
                    <p className="font-bold text-primary">
                      {msme.data.employeeCount}
                    </p>
                  </div>

                  <div className="p-3 bg-primary/5 rounded-lg">
                    <p className="text-xs text-muted-foreground mb-1">
                      Existing Loans
                    </p>
                    <p className="font-bold text-primary">
                      {msme.data.existingLoans || 0}
                    </p>
                  </div>
                </div>
              </div>

              {/* Loan Recommendation */}
              {msme.assessment.loanEligibility.eligible && (
                <div>
                  <h3 className="font-semibold mb-3">
                    Recommended Loan Amount
                  </h3>
                  <div className="p-4 border-2 border-primary/30 bg-primary/5 rounded-lg">
                    <p className="text-xs text-muted-foreground mb-2">
                      Maximum Amount
                    </p>
                    <p className="text-3xl font-bold text-primary mb-3">
                      ₹
                      {msme.assessment.loanEligibility.maxAmount.toLocaleString()}
                    </p>
                    <p className="text-xs text-muted-foreground mb-2">
                      Suggested Amount
                    </p>
                    <p className="text-2xl font-bold text-primary">
                      ₹
                      {msme.assessment.loanEligibility.recommendedAmount.toLocaleString()}
                    </p>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="border-t pt-6">
                <h3 className="font-semibold mb-3">Your Decision</h3>
                <div className="grid grid-cols-3 gap-3">
                  <Button
                    onClick={() => handleApproveAction("approve")}
                    className="bg-success hover:bg-success/90 text-white gap-2"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    Approve
                  </Button>
                  <Button
                    onClick={() => handleApproveAction("review")}
                    variant="outline"
                    className="border-warning text-warning hover:bg-warning/5 gap-2"
                  >
                    <AlertCircle className="h-4 w-4" />
                    Review
                  </Button>
                  <Button
                    onClick={() => handleApproveAction("decline")}
                    variant="destructive"
                    className="gap-2"
                  >
                    <XCircle className="h-4 w-4" />
                    Decline
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Stats Sidebar */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Credit Score</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-center">
                <div className="text-5xl font-bold text-primary mb-2">
                  {msme.assessment.creditScore}
                </div>
                <p className="text-sm text-muted-foreground mb-4">Out of 900</p>
                <div className="w-full bg-secondary/20 rounded-full h-2">
                  <div
                    className="bg-primary h-2 rounded-full transition-all"
                    style={{
                      width: `${(msme.assessment.creditScore / 900) * 100}%`,
                    }}
                  ></div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Business Profile</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div>
                <p className="text-xs text-muted-foreground mb-1">
                  Credit History
                </p>
                <p className="font-semibold text-capitalize">
                  {msme.data.creditHistory || "Not provided"}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">
                  Repayment History
                </p>
                <p className="font-semibold">
                  {msme.data.repaymentHistory || "Not provided"}
                </p>
              </div>
            </CardContent>
          </Card>

          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription className="text-xs">
              This analysis is AI-generated. Always conduct independent due
              diligence before lending decisions.
            </AlertDescription>
          </Alert>
        </div>
      </div>
    </div>
  );
}
