import { useMemo, useState, useEffect } from "react";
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
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import {
  BarChart3,
  TrendingDown,
  MapPin,
  Target,
  AlertTriangle,
  Download,
  Sparkles,
  TrendingUp,
  Users,
  PieChart as PieChartIcon,
  Activity,
} from "lucide-react";
import { UserDashboard } from "@/components/UserDashboard";
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ScatterChart,
  Scatter,
} from "recharts";
import {
  generateCreditAssessment,
  generateAggregatedInsights,
} from "@/services/ai";
import type {
  CreditAssessment,
  MSMEData,
  AggregatedInsight,
  PublishedMSME,
} from "@shared/types";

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
  {
    data: {
      businessName: "Healthcare Solutions",
      businessType: "Healthcare",
      annualRevenue: 9000000,
      yearsInBusiness: 5,
      employeeCount: 18,
      businessAddress: "Hyderabad, Telangana",
      creditHistory: "excellent",
      repaymentHistory: "on-time",
      existingLoans: 1,
    },
    assessment: {} as CreditAssessment,
  },
];

// Generate assessments for mock data
const MOCK_MSMES_WITH_ASSESSMENTS = MOCK_MSMES.map((item) => ({
  ...item,
  assessment: generateCreditAssessment(item.data),
}));

export default function PolicyMakerDashboard() {
  const { role } = useRole();
  const navigate = useNavigate();

  // Redirect if not policymaker
  if (role && role !== "policymaker") {
    navigate("/");
  }

  const [aggregatedInsights, setAggregatedInsights] =
    useState<AggregatedInsight | null>(null);
  const [hasPublishedMSMEs, setHasPublishedMSMEs] = useState(false);

  // Load published MSMEs and recalculate insights
  useEffect(() => {
    const publishedMSMEs = localStorage.getItem("publishedMSMEs");
    const published: PublishedMSME[] = publishedMSMEs
      ? JSON.parse(publishedMSMEs)
      : [];

    // Convert published MSMEs to the expected format
    const publishedFormatted = published.map((p) => ({
      data: p.msmeData,
      assessment: p.assessment,
    }));

    // Combine mock data with published MSMEs
    const allMSMEs = [...publishedFormatted, ...MOCK_MSMES_WITH_ASSESSMENTS];

    // Recalculate aggregated insights
    const insights = generateAggregatedInsights(
      allMSMEs.map((m) => m.assessment),
      allMSMEs.map((m) => m.data),
    );

    setAggregatedInsights(insights);
    setHasPublishedMSMEs(published.length > 0);
  }, []);

  return (
    <Layout>
      <div className="space-y-6">
        {/* User Dashboard Profile */}
        <UserDashboard role="policymaker" onLogout={() => navigate("/")} />

        {/* Header */}
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <h1 className="text-3xl md:text-4xl font-bold">
              🏛️ Government Policy Dashboard
            </h1>
            {hasPublishedMSMEs && (
              <Badge variant="secondary" className="gap-1">
                <Sparkles className="h-3 w-3" />
                Live Data
              </Badge>
            )}
          </div>
          <p className="text-muted-foreground">
            Aggregated, anonymized insights for MSME health, credit gaps, and
            policy interventions
          </p>
        </div>

        {/* Privacy Alert */}
        <Alert className="bg-info/10 border-info/30">
          <AlertTriangle className="h-4 w-4 text-info" />
          <AlertDescription className="text-sm">
            All data shown is aggregated and anonymized. Individual MSME data is
            not visible to maintain privacy and confidentiality.
          </AlertDescription>
        </Alert>

        {/* High-Level Stats */}
        {aggregatedInsights && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Total MSMEs Assessed
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">
                  {aggregatedInsights.totalMSMEs}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Average Credit Score
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-primary">
                  {aggregatedInsights.averageCreditScore}
                </div>
                <p className="text-xs text-muted-foreground mt-1">Out of 900</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Credit Gaps
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-warning">
                  {aggregatedInsights.creditGaps.length}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Sectors with gaps
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Recommended Schemes
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-accent">
                  {aggregatedInsights.recommendedSchemes.length}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Active schemes
                </p>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Main Content Tabs */}
        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="gaps">Credit Gaps</TabsTrigger>
            <TabsTrigger value="schemes">Schemes</TabsTrigger>
            <TabsTrigger value="insights">Insights</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6 mt-6">
            {aggregatedInsights && (
              <OverviewSection insights={aggregatedInsights} />
            )}
          </TabsContent>

          {/* Credit Gaps Tab */}
          <TabsContent value="gaps" className="space-y-6 mt-6">
            {aggregatedInsights && (
              <CreditGapsSection insights={aggregatedInsights} />
            )}
          </TabsContent>

          {/* Schemes Tab */}
          <TabsContent value="schemes" className="space-y-6 mt-6">
            {aggregatedInsights && (
              <SchemesSection insights={aggregatedInsights} />
            )}
          </TabsContent>

          {/* Insights Tab */}
          <TabsContent value="insights" className="space-y-6 mt-6">
            {aggregatedInsights && (
              <InsightsSection insights={aggregatedInsights} />
            )}
          </TabsContent>
        </Tabs>

        {/* Export Section */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Download className="h-4 w-4" />
              Report Generation
            </CardTitle>
            <CardDescription>
              Download aggregated reports for policy planning
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row gap-3">
              <Button variant="outline" className="flex-1">
                Download Executive Summary
              </Button>
              <Button variant="outline" className="flex-1">
                Download Detailed Analytics
              </Button>
              <Button variant="outline" className="flex-1">
                Download Scheme Recommendations
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}

interface OverviewSectionProps {
  insights: AggregatedInsight;
}

function OverviewSection({ insights }: OverviewSectionProps) {
  return (
    <div className="space-y-6">
      {/* Risk Distribution */}
      <Card>
        <CardHeader>
          <CardTitle>Risk Distribution</CardTitle>
          <CardDescription>
            Breakdown of MSMEs by credit risk level
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[
              {
                label: "Very Low Risk",
                value: insights.distributionByRisk["very-low"],
                color: "bg-success",
              },
              {
                label: "Low Risk",
                value: insights.distributionByRisk["low"],
                color: "bg-accent",
              },
              {
                label: "Medium Risk",
                value: insights.distributionByRisk["medium"],
                color: "bg-warning",
              },
              {
                label: "High Risk",
                value: insights.distributionByRisk["high"],
                color: "bg-orange-500",
              },
              {
                label: "Very High Risk",
                value: insights.distributionByRisk["very-high"],
                color: "bg-destructive",
              },
            ].map((item) => (
              <div key={item.label}>
                <div className="flex justify-between mb-1">
                  <span className="text-sm font-medium">{item.label}</span>
                  <span className="text-sm font-bold">{item.value}</span>
                </div>
                <div className="w-full bg-secondary/20 rounded-full h-2">
                  <div
                    className={`${item.color} h-2 rounded-full transition-all`}
                    style={{
                      width: `${(item.value / insights.totalMSMEs) * 100}%`,
                    }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Sector Distribution */}
      <Card>
        <CardHeader>
          <CardTitle>Sector Distribution</CardTitle>
          <CardDescription>MSMEs by industry sector</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {Object.entries(insights.distributionBySector)
              .sort((a, b) => b[1] - a[1])
              .map(([sector, count]) => (
                <div key={sector}>
                  <div className="flex justify-between mb-1">
                    <span className="text-sm font-medium">{sector}</span>
                    <span className="text-sm font-bold">{count} MSMEs</span>
                  </div>
                  <div className="w-full bg-secondary/20 rounded-full h-2">
                    <div
                      className="bg-primary h-2 rounded-full transition-all"
                      style={{
                        width: `${(count / insights.totalMSMEs) * 100}%`,
                      }}
                    ></div>
                  </div>
                </div>
              ))}
          </div>
        </CardContent>
      </Card>

      {/* District Distribution */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="h-4 w-4" />
            Geographic Distribution
          </CardTitle>
          <CardDescription>MSMEs by district/region</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {Object.entries(insights.distributionByDistrict)
              .sort((a, b) => b[1] - a[1])
              .map(([district, count]) => (
                <div key={district}>
                  <div className="flex justify-between mb-1">
                    <span className="text-sm font-medium">{district}</span>
                    <span className="text-sm font-bold">{count} MSMEs</span>
                  </div>
                  <div className="w-full bg-secondary/20 rounded-full h-2">
                    <div
                      className="bg-accent h-2 rounded-full transition-all"
                      style={{
                        width: `${(count / insights.totalMSMEs) * 100}%`,
                      }}
                    ></div>
                  </div>
                </div>
              ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

interface CreditGapsSectionProps {
  insights: AggregatedInsight;
}

function CreditGapsSection({ insights }: CreditGapsSectionProps) {
  return (
    <div className="space-y-6">
      <Alert>
        <TrendingDown className="h-4 w-4" />
        <AlertDescription>
          Credit gaps represent sectors where the average credit score is
          significantly below the target (600). These sectors require targeted
          policy interventions and support schemes.
        </AlertDescription>
      </Alert>

      <div className="space-y-4">
        {insights.creditGaps.map((gap) => (
          <Card key={gap.sector}>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-semibold text-lg">{gap.sector}</h3>
                  <p className="text-sm text-muted-foreground">
                    Estimated credit gap
                  </p>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-warning">
                    {gap.gap.toFixed(0)}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    points below target
                  </p>
                </div>
              </div>

              <div className="w-full bg-secondary/20 rounded-full h-3">
                <div
                  className="bg-warning h-3 rounded-full transition-all"
                  style={{ width: `${Math.min((gap.gap / 200) * 100, 100)}%` }}
                ></div>
              </div>

              <div className="mt-4 p-3 bg-warning/5 border border-warning/20 rounded-lg">
                <p className="text-sm font-medium mb-2">Recommended Actions:</p>
                <ul className="text-xs text-muted-foreground space-y-1">
                  <li>
                    • Develop targeted training programs for{" "}
                    {gap.sector.toLowerCase()} MSMEs
                  </li>
                  <li>• Increase subsidy eligibility for this sector</li>
                  <li>
                    • Partner with lenders to offer sector-specific schemes
                  </li>
                </ul>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

interface SchemesSectionProps {
  insights: AggregatedInsight;
}

function SchemesSection({ insights }: SchemesSectionProps) {
  return (
    <div className="space-y-6">
      <Alert>
        <Target className="h-4 w-4" />
        <AlertDescription>
          These schemes are AI-recommended based on current MSME profile and
          credit analysis across all sectors.
        </AlertDescription>
      </Alert>

      <div className="space-y-4">
        {insights.recommendedSchemes.map((scheme) => (
          <Card key={scheme.id}>
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="text-lg">{scheme.name}</CardTitle>
                  <CardDescription>{scheme.description}</CardDescription>
                </div>
                <Badge variant="secondary">
                  {scheme.interestRate}% interest
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Loan Details */}
              <div className="grid grid-cols-3 gap-3">
                <div className="p-3 bg-primary/5 rounded-lg">
                  <p className="text-xs text-muted-foreground mb-1">
                    Max Loan Amount
                  </p>
                  <p className="font-bold text-primary">
                    ₹{(scheme.maxLoanAmount / 1000000).toFixed(1)}M
                  </p>
                </div>
                <div className="p-3 bg-primary/5 rounded-lg">
                  <p className="text-xs text-muted-foreground mb-1">Tenure</p>
                  <p className="font-bold text-primary">
                    {scheme.tenure} months
                  </p>
                </div>
                <div className="p-3 bg-primary/5 rounded-lg">
                  <p className="text-xs text-muted-foreground mb-1">
                    Interest Rate
                  </p>
                  <p className="font-bold text-primary">
                    {scheme.interestRate}% p.a.
                  </p>
                </div>
              </div>

              {/* Eligibility */}
              <div>
                <p className="text-sm font-semibold mb-2">
                  Eligibility Criteria:
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {scheme.eligibilityCriteria.map((criterion, idx) => (
                    <div key={idx} className="flex gap-2 text-sm">
                      <span className="text-primary">✓</span>
                      <span>{criterion}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Target MSMEs */}
              <div>
                <p className="text-sm font-semibold mb-2">Target Sectors:</p>
                <div className="flex flex-wrap gap-2">
                  {scheme.targetMSMETypes.map((type, idx) => (
                    <Badge key={idx} variant="outline">
                      {type}
                    </Badge>
                  ))}
                </div>
              </div>

              {/* Action Button */}
              <Button className="w-full mt-2">View Scheme Details</Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

interface InsightsSectionProps {
  insights: AggregatedInsight;
}

function InsightsSection({ insights }: InsightsSectionProps) {
  const allMSMEs = MSMES_WITH_ASSESSMENTS;

  const highRiskCount =
    insights.distributionByRisk["high"] +
    insights.distributionByRisk["very-high"];
  const lowRiskCount =
    insights.distributionByRisk["very-low"] +
    insights.distributionByRisk["low"];

  // Prepare data for charts
  const riskDistributionData = [
    {
      name: "Very Low",
      value: insights.distributionByRisk["very-low"],
      fill: "#22c55e",
    },
    { name: "Low", value: insights.distributionByRisk["low"], fill: "#06b6d4" },
    {
      name: "Medium",
      value: insights.distributionByRisk["medium"],
      fill: "#eab308",
    },
    { name: "High", value: insights.distributionByRisk["high"], fill: "#f97316" },
    {
      name: "Very High",
      value: insights.distributionByRisk["very-high"],
      fill: "#ef4444",
    },
  ];

  const sectorData = Object.entries(insights.distributionBySector).map(
    ([name, value]) => ({
      name: name.charAt(0).toUpperCase() + name.slice(1),
      value: value,
    }),
  );

  const districtData = Object.entries(insights.distributionByDistrict)
    .slice(0, 8)
    .map(([name, value]) => ({
      name: name.length > 10 ? name.substring(0, 10) + "..." : name,
      value: value,
    }));

  const creditGapData = insights.creditGaps
    .sort((a, b) => b.gap - a.gap)
    .slice(0, 5)
    .map((gap) => ({
      sector: gap.sector,
      gap: gap.gap,
      fill: "#f97316",
    }));

  return (
    <div className="space-y-6">
      <Alert>
        <BarChart3 className="h-4 w-4" />
        <AlertDescription>
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4" />
            AI-Generated insights derived from aggregated MSME assessment data
            for strategic policy making
          </div>
        </AlertDescription>
      </Alert>

      {/* Key Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Users className="h-4 w-4" />
              Strong Performers
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-success">{lowRiskCount}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {((lowRiskCount / insights.totalMSMEs) * 100).toFixed(1)}% of
              ecosystem
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <AlertTriangle className="h-4 w-4" />
              At-Risk MSMEs
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-destructive">
              {highRiskCount}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {((highRiskCount / insights.totalMSMEs) * 100).toFixed(1)}% of
              ecosystem
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              Avg Credit Score
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary">
              {insights.averageCreditScore}
            </div>
            <p className="text-xs text-muted-foreground mt-1">out of 900</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Target className="h-4 w-4" />
              Credit Gaps
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-warning">
              {insights.creditGaps.length}
            </div>
            <p className="text-xs text-muted-foreground mt-1">sectors affected</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Risk Distribution Pie Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PieChartIcon className="h-5 w-5" />
              Risk Distribution
            </CardTitle>
            <CardDescription>
              Breakdown of MSMEs by credit risk level
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={riskDistributionData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) =>
                    `${name}: ${value} (${((value / insights.totalMSMEs) * 100).toFixed(1)}%)`
                  }
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {riskDistributionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) => [
                    value,
                    `${((value / insights.totalMSMEs) * 100).toFixed(1)}%`,
                  ]}
                />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Sector Distribution Bar Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              MSMEs by Sector
            </CardTitle>
            <CardDescription>Distribution across business sectors</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart
                data={sectorData}
                margin={{ top: 20, right: 30, left: 0, bottom: 60 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  dataKey="name"
                  angle={-45}
                  textAnchor="end"
                  height={100}
                  interval={0}
                  tick={{ fontSize: 12 }}
                />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Credit Gaps Bar Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingDown className="h-5 w-5" />
              Top Credit Gaps
            </CardTitle>
            <CardDescription>
              Sectors requiring policy intervention
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart
                data={creditGapData}
                layout="vertical"
                margin={{ top: 5, right: 30, left: 150, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis dataKey="sector" type="category" tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="gap" fill="#f97316" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Geographic Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="h-5 w-5" />
              Top Districts
            </CardTitle>
            <CardDescription>MSME concentration by location</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart
                data={districtData}
                margin={{ top: 20, right: 30, left: 0, bottom: 60 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  dataKey="name"
                  angle={-45}
                  textAnchor="end"
                  height={100}
                  interval={0}
                  tick={{ fontSize: 12 }}
                />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="#06b6d4" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Key Findings Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5" />
            AI-Generated Key Findings
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex gap-3 p-3 bg-success/5 border border-success/20 rounded-lg">
            <span className="text-success text-xl flex-shrink-0">✓</span>
            <div className="text-sm">
              <p className="font-semibold">Healthy Ecosystem Base</p>
              <p className="text-muted-foreground">
                {lowRiskCount} MSMEs are performing well with low credit risk,
                indicating a stable foundation for economic growth.
              </p>
            </div>
          </div>

          <div className="flex gap-3 p-3 bg-warning/5 border border-warning/20 rounded-lg">
            <span className="text-warning text-xl flex-shrink-0">⚠</span>
            <div className="text-sm">
              <p className="font-semibold">
                Intervention Required: {highRiskCount} At-Risk MSMEs
              </p>
              <p className="text-muted-foreground">
                Implement targeted support programs to strengthen credit profiles
                and prevent business failures.
              </p>
            </div>
          </div>

          <div className="flex gap-3 p-3 bg-info/5 border border-info/20 rounded-lg">
            <span className="text-info text-xl flex-shrink-0">ℹ</span>
            <div className="text-sm">
              <p className="font-semibold">
                Top Priority Sectors: {insights.creditGaps.slice(0, 2).map((g) => g.sector).join(", ")}
              </p>
              <p className="text-muted-foreground">
                Focus government schemes on these sectors to maximize impact and
                economic development.
              </p>
            </div>
          </div>

          <div className="flex gap-3 p-3 bg-primary/5 border border-primary/20 rounded-lg">
            <span className="text-primary text-xl flex-shrink-0">→</span>
            <div className="text-sm">
              <p className="font-semibold">Ecosystem Health: Good</p>
              <p className="text-muted-foreground">
                Average credit score of {insights.averageCreditScore}/900 shows
                positive momentum. Maintain current policies while targeting
                improvement areas.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Policy Recommendations */}
      <Card>
        <CardHeader>
          <CardTitle>Recommended Policy Actions</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="space-y-2">
            <div className="flex gap-3 p-3 bg-primary/5 rounded-lg">
              <span className="text-primary font-bold flex-shrink-0">1.</span>
              <div className="text-sm">
                <p className="font-semibold">Subsidy Programs for At-Risk MSMEs</p>
                <p className="text-muted-foreground">
                  Allocate funds to strengthen credit profiles of the{" "}
                  {highRiskCount} high-risk businesses.
                </p>
              </div>
            </div>

            <div className="flex gap-3 p-3 bg-primary/5 rounded-lg">
              <span className="text-primary font-bold flex-shrink-0">2.</span>
              <div className="text-sm">
                <p className="font-semibold">
                  Sector-Specific Training Initiatives
                </p>
                <p className="text-muted-foreground">
                  Launch capacity-building programs for{" "}
                  {insights.creditGaps[0]?.sector} and
                  {insights.creditGaps[1]?.sector}.
                </p>
              </div>
            </div>

            <div className="flex gap-3 p-3 bg-primary/5 rounded-lg">
              <span className="text-primary font-bold flex-shrink-0">3.</span>
              <div className="text-sm">
                <p className="font-semibold">Lender Partnership Schemes</p>
                <p className="text-muted-foreground">
                  Incentivize banks to target medium-risk MSMEs with special
                  rates and terms.
                </p>
              </div>
            </div>

            <div className="flex gap-3 p-3 bg-primary/5 rounded-lg">
              <span className="text-primary font-bold flex-shrink-0">4.</span>
              <div className="text-sm">
                <p className="font-semibold">Regional Development Focus</p>
                <p className="text-muted-foreground">
                  Strengthen MSME ecosystems in underperforming districts.
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
