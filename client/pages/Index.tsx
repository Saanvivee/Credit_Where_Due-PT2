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
    // Redirect to signup to create account or login first
    navigate("/signup", { state: { role: selectedRole } });
  };

  return (
    <Layout>
      <div className="space-y-16 py-8">
        {/* Hero Section */}
        <section className="space-y-8 text-center">
          <div className="space-y-4">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight">
              <span className="text-primary">Credit Where Due</span>
              <br />
              AI Powered Platform
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto">
              Fair credit decisions for all MSMEs
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              size="lg" 
              className="text-base h-12 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-semibold shadow-lg" 
              onClick={() => handleRoleSelect("msme")}
            >
              🧑‍💼 I'm a Borrower <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
            <Button 
              size="lg" 
              className="text-base h-12 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white font-semibold shadow-lg" 
              onClick={() => handleRoleSelect("lender")}
            >
              🏦 I'm a Lender <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
            <Button 
              size="lg" 
              className="text-base h-12 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-semibold shadow-lg" 
              onClick={() => handleRoleSelect("policymaker")}
            >
              📊 I'm a Policymaker <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </div>

          <div className="flex flex-col sm:flex-row gap-2 justify-center pt-4 border-t">
            <Button 
              variant="outline" 
              size="lg"
              className="text-base font-semibold border-2 border-primary text-primary hover:bg-primary hover:text-white"
              onClick={() => navigate("/login")}
            >
              Already have an account? Log In
            </Button>
            <Button 
              size="lg"
              className="text-base font-semibold bg-accent hover:bg-accent/90 text-accent-foreground shadow-md"
              onClick={() => navigate("/signup")}
            >
              Create an Account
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
            <Button 
              size="lg" 
              className="text-base h-12 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-semibold shadow-lg"
              onClick={() => handleRoleSelect("msme")}
            >
              Get Your Credit Score
            </Button>
            <Button 
              size="lg" 
              className="text-base h-12 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white font-semibold shadow-lg"
              onClick={() => handleRoleSelect("lender")}
            >
              Explore MSMEs
            </Button>
          </div>
        </section>

        {/* About the Founder Section */}
        <section className="space-y-8">
          <div className="text-center space-y-2">
            <h2 className="text-3xl md:text-4xl font-bold">About the Founder</h2>
            <p className="text-muted-foreground">Meet the vision behind Credit Where Due</p>
          </div>

          <Card className="overflow-hidden border-2 border-primary/20">
            <CardContent className="p-0">
              <div className="grid md:grid-cols-3 gap-8 p-8 items-center">
                {/* Profile Image Section */}
                <div className="md:col-span-1 flex justify-center">
                  <div className="w-48 h-48 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 border-2 border-primary/20 flex items-center justify-center overflow-hidden">
                    <img
                      src="/saanvi-profile.jpg"
                      alt="Saanvi Vasdev"
                      className="w-full h-full object-cover"
                      style={{ objectPosition: "center 15%", scale: "1.3" }}
                    />
                  </div>
                </div>

                {/* Bio Section */}
                <div className="md:col-span-2 space-y-4">
                  <div>
                    <h3 className="text-2xl font-bold text-foreground">Saanvi Vasdev</h3>
                    <p className="text-sm text-primary font-medium">Founder & CEO</p>
                  </div>

                  <p className="text-muted-foreground leading-relaxed">
                    A multidisciplinary innovator currently studying at IGDTUW, Saanvi is passionate about democratizing financial access and leveraging technology to solve real-world problems. As a national basketball player with an athlete's mindset, she brings discipline and strategic thinking to the fintech space.
                  </p>

                  <p className="text-muted-foreground leading-relaxed">
                    Saanvi's achievements include being a WGYP and CSIR semi-finalist, serving as Economics Society Head at Amity Noida, and acting as a Student Ambassador for Delhi AI Grind. With a keen interest in machine learning and deep learning, she is actively exploring quantitative finance and building innovative solutions to bridge the credit gap for MSMEs.
                  </p>

                  <p className="text-muted-foreground leading-relaxed">
                    Beyond Credit Where Due, she is developing <span className="font-semibold text-foreground">Kreed</span>, a mental wellness and well-being application designed by and for young people, demonstrating her commitment to solving problems that matter.
                  </p>

                  {/* Contact Details */}
                  <div className="space-y-2 pt-4 border-t">
                    <p className="text-sm">
                      <span className="font-semibold text-foreground">Education:</span>{" "}
                      <span className="text-muted-foreground">IGDTUW</span>
                    </p>
                    <p className="text-sm">
                      <span className="font-semibold text-foreground">Email:</span>{" "}
                      <a
                        href="mailto:saanvivasdev@gmail.com"
                        className="text-primary hover:underline"
                      >
                        saanvivasdev@gmail.com
                      </a>
                    </p>
                    <p className="text-sm">
                      <span className="font-semibold text-foreground">LinkedIn:</span>{" "}
                      <a
                        href="https://www.linkedin.com/in/saanvivasdev/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary hover:underline"
                      >
                        View Profile
                      </a>
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>
      </div>
    </Layout>
  );
}
