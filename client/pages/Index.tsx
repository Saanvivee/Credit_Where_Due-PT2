import { useNavigate } from "react-router-dom";
import { useRole } from "@/hooks/useRole";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowRight, TrendingUp, Users, BarChart3, Zap, Shield, Target } from "lucide-react";
import { useEffect } from "react";

export default function Index() {
  const navigate = useNavigate();
  const { role, switchRole } = useRole();

  // Redirect if already logged in
  useEffect(() => {
    if (role) {
      navigate(`/${role}`);
    }
  }, [role, navigate]);

  const handleRoleSelect = (selectedRole: "msme" | "lender" | "policymaker") => {
    switchRole(selectedRole);
    navigate(`/${selectedRole}`);
  };

  return (
    <Layout>
      <div className="space-y-16 py-8">
        {/* Hero Section */}
        <section className="space-y-8 text-center">
          <div className="space-y-4">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight">
              <span className="text-primary">AI-Powered</span> Credit Assessment Platform
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto">
              Unified platform connecting MSMEs, lenders, and policymakers through intelligent credit scoring and risk assessment
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="text-base h-12" onClick={() => handleRoleSelect("msme")}>
              I'm a Borrower <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
            <Button size="lg" variant="outline" className="text-base h-12" onClick={() => handleRoleSelect("lender")}>
              I'm a Lender <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
            <Button size="lg" variant="secondary" className="text-base h-12" onClick={() => handleRoleSelect("policymaker")}>
              I'm a Policymaker <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-8">
            <div className="p-4 rounded-lg bg-accent/5 border border-accent/20">
              <div className="text-3xl font-bold text-primary">50K+</div>
              <div className="text-sm text-muted-foreground">MSMEs Assessed</div>
            </div>
            <div className="p-4 rounded-lg bg-accent/5 border border-accent/20">
              <div className="text-3xl font-bold text-primary">$2B+</div>
              <div className="text-sm text-muted-foreground">Loans Facilitated</div>
            </div>
            <div className="p-4 rounded-lg bg-accent/5 border border-accent/20">
              <div className="text-3xl font-bold text-primary">98%</div>
              <div className="text-sm text-muted-foreground">Assessment Accuracy</div>
            </div>
          </div>
        </section>

        {/* Features Overview */}
        <section className="space-y-8">
          <div className="text-center space-y-2">
            <h2 className="text-3xl md:text-4xl font-bold">Three Roles, One Platform</h2>
            <p className="text-muted-foreground">Designed for seamless collaboration and intelligent decision-making</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* MSME Borrower Card */}
            <Card className="group hover:shadow-card-lg transition-shadow cursor-pointer border-2 hover:border-primary/50">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-2xl">🧑‍💼</CardTitle>
                    <h3 className="text-xl font-bold mt-3">MSME Borrower</h3>
                  </div>
                </div>
                <CardDescription>Secure financing for your business growth</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <ul className="space-y-3">
                  <li className="flex gap-3">
                    <div className="h-5 w-5 rounded-full bg-primary/20 flex items-center justify-center text-xs text-primary flex-shrink-0 mt-0.5">
                      ✓
                    </div>
                    <span className="text-sm">Submit business & financial data</span>
                  </li>
                  <li className="flex gap-3">
                    <div className="h-5 w-5 rounded-full bg-primary/20 flex items-center justify-center text-xs text-primary flex-shrink-0 mt-0.5">
                      ✓
                    </div>
                    <span className="text-sm">Get instant AI credit score (300-900)</span>
                  </li>
                  <li className="flex gap-3">
                    <div className="h-5 w-5 rounded-full bg-primary/20 flex items-center justify-center text-xs text-primary flex-shrink-0 mt-0.5">
                      ✓
                    </div>
                    <span className="text-sm">View personalized improvement advice</span>
                  </li>
                  <li className="flex gap-3">
                    <div className="h-5 w-5 rounded-full bg-primary/20 flex items-center justify-center text-xs text-primary flex-shrink-0 mt-0.5">
                      ✓
                    </div>
                    <span className="text-sm">Discover loan eligibility & schemes</span>
                  </li>
                </ul>
              </CardContent>
            </Card>

            {/* Lender Card */}
            <Card className="group hover:shadow-card-lg transition-shadow cursor-pointer border-2 hover:border-primary/50">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-2xl">🏦</CardTitle>
                    <h3 className="text-xl font-bold mt-3">Bank / NBFC</h3>
                  </div>
                </div>
                <CardDescription>Make data-driven lending decisions</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <ul className="space-y-3">
                  <li className="flex gap-3">
                    <div className="h-5 w-5 rounded-full bg-primary/20 flex items-center justify-center text-xs text-primary flex-shrink-0 mt-0.5">
                      ✓
                    </div>
                    <span className="text-sm">Browse MSME applications as cards</span>
                  </li>
                  <li className="flex gap-3">
                    <div className="h-5 w-5 rounded-full bg-primary/20 flex items-center justify-center text-xs text-primary flex-shrink-0 mt-0.5">
                      ✓
                    </div>
                    <span className="text-sm">AI-powered risk assessment reports</span>
                  </li>
                  <li className="flex gap-3">
                    <div className="h-5 w-5 rounded-full bg-primary/20 flex items-center justify-center text-xs text-primary flex-shrink-0 mt-0.5">
                      ✓
                    </div>
                    <span className="text-sm">Compare multiple MSMEs metrics</span>
                  </li>
                  <li className="flex gap-3">
                    <div className="h-5 w-5 rounded-full bg-primary/20 flex items-center justify-center text-xs text-primary flex-shrink-0 mt-0.5">
                      ✓
                    </div>
                    <span className="text-sm">Make informed lending decisions</span>
                  </li>
                </ul>
              </CardContent>
            </Card>

            {/* Policymaker Card */}
            <Card className="group hover:shadow-card-lg transition-shadow cursor-pointer border-2 hover:border-primary/50">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-2xl">🏛️</CardTitle>
                    <h3 className="text-xl font-bold mt-3">Government</h3>
                  </div>
                </div>
                <CardDescription>Shape policies with aggregated insights</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <ul className="space-y-3">
                  <li className="flex gap-3">
                    <div className="h-5 w-5 rounded-full bg-primary/20 flex items-center justify-center text-xs text-primary flex-shrink-0 mt-0.5">
                      ✓
                    </div>
                    <span className="text-sm">Aggregated, anonymized MSME insights</span>
                  </li>
                  <li className="flex gap-3">
                    <div className="h-5 w-5 rounded-full bg-primary/20 flex items-center justify-center text-xs text-primary flex-shrink-0 mt-0.5">
                      ✓
                    </div>
                    <span className="text-sm">Track MSME health & credit gaps</span>
                  </li>
                  <li className="flex gap-3">
                    <div className="h-5 w-5 rounded-full bg-primary/20 flex items-center justify-center text-xs text-primary flex-shrink-0 mt-0.5">
                      ✓
                    </div>
                    <span className="text-sm">District & sector-wise risk analysis</span>
                  </li>
                  <li className="flex gap-3">
                    <div className="h-5 w-5 rounded-full bg-primary/20 flex items-center justify-center text-xs text-primary flex-shrink-0 mt-0.5">
                      ✓
                    </div>
                    <span className="text-sm">Design targeted schemes & subsidies</span>
                  </li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Key Features */}
        <section className="space-y-8 py-8">
          <div className="text-center space-y-2">
            <h2 className="text-3xl md:text-4xl font-bold">Core Principles</h2>
            <p className="text-muted-foreground">Built on trust, intelligence, and accessibility</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="flex gap-4 p-6 rounded-lg border border-border hover:border-primary/50 transition">
              <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary flex-shrink-0">
                <Zap className="h-6 w-6" />
              </div>
              <div>
                <h4 className="font-semibold mb-1">Instant Assessments</h4>
                <p className="text-sm text-muted-foreground">Real-time AI credit scoring with transparent methodology</p>
              </div>
            </div>

            <div className="flex gap-4 p-6 rounded-lg border border-border hover:border-primary/50 transition">
              <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary flex-shrink-0">
                <Shield className="h-6 w-6" />
              </div>
              <div>
                <h4 className="font-semibold mb-1">Data Privacy First</h4>
                <p className="text-sm text-muted-foreground">Enterprise-grade security with role-based access control</p>
              </div>
            </div>

            <div className="flex gap-4 p-6 rounded-lg border border-border hover:border-primary/50 transition">
              <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary flex-shrink-0">
                <Target className="h-6 w-6" />
              </div>
              <div>
                <h4 className="font-semibold mb-1">Actionable Insights</h4>
                <p className="text-sm text-muted-foreground">Personalized recommendations for improvement</p>
              </div>
            </div>

            <div className="flex gap-4 p-6 rounded-lg border border-border hover:border-primary/50 transition">
              <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary flex-shrink-0">
                <TrendingUp className="h-6 w-6" />
              </div>
              <div>
                <h4 className="font-semibold mb-1">Growth Focused</h4>
                <p className="text-sm text-muted-foreground">Designed to unlock credit for productive MSMEs</p>
              </div>
            </div>

            <div className="flex gap-4 p-6 rounded-lg border border-border hover:border-primary/50 transition">
              <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary flex-shrink-0">
                <Users className="h-6 w-6" />
              </div>
              <div>
                <h4 className="font-semibold mb-1">Collaborative</h4>
                <p className="text-sm text-muted-foreground">Seamless integration between all ecosystem players</p>
              </div>
            </div>

            <div className="flex gap-4 p-6 rounded-lg border border-border hover:border-primary/50 transition">
              <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary flex-shrink-0">
                <BarChart3 className="h-6 w-6" />
              </div>
              <div>
                <h4 className="font-semibold mb-1">Data-Driven</h4>
                <p className="text-sm text-muted-foreground">Comprehensive analytics for policy interventions</p>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="relative isolate overflow-hidden rounded-2xl border border-primary/20 bg-primary/5 px-6 py-16 md:px-12 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Ready to Transform Your Credit Journey?</h2>
          <p className="text-muted-foreground text-lg mb-8 max-w-2xl mx-auto">
            Choose your role and start leveraging AI-powered credit assessment today
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="text-base h-12" onClick={() => handleRoleSelect("msme")}>
              Get Your Credit Score
            </Button>
            <Button size="lg" variant="outline" className="text-base h-12" onClick={() => handleRoleSelect("lender")}>
              Explore MSMEs
            </Button>
          </div>
        </section>
      </div>
    </Layout>
  );
}
