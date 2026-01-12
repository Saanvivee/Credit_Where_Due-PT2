import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { validateEmail, validatePasswordStrength, signUp } from "@/services/auth";
import { AlertCircle, CheckCircle2, Eye, EyeOff, Zap } from "lucide-react";

export default function SignUp() {
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [selectedRole, setSelectedRole] = useState<"msme" | "lender" | "policymaker" | "">("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Pre-select role if coming from homepage
  useEffect(() => {
    const state = location.state as { role?: string } | null;
    if (state?.role && ["msme", "lender", "policymaker"].includes(state.role)) {
      setSelectedRole(state.role as "msme" | "lender" | "policymaker");
    }
  }, [location]);

  const passwordStrength = validatePasswordStrength(password);
  const emailValid = !email || validateEmail(email);
  const passwordsMatch = password && confirmPassword && password === confirmPassword;

  const getStrengthColor = (strength: string) => {
    switch (strength) {
      case "weak":
        return "bg-destructive";
      case "fair":
        return "bg-orange-500";
      case "good":
        return "bg-yellow-500";
      case "strong":
        return "bg-blue-500";
      case "very-strong":
        return "bg-success";
      default:
        return "bg-muted";
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    // Validation
    if (!email || !password || !confirmPassword || !selectedRole) {
      setError("Please fill in all fields");
      return;
    }

    if (!emailValid) {
      setError("Please enter a valid email");
      return;
    }

    if (!passwordsMatch) {
      setError("Passwords do not match");
      return;
    }

    if (!passwordStrength.isStrong) {
      setError(
        `Password is too weak. ${passwordStrength.feedback.join(", ")}`,
      );
      return;
    }

    setLoading(true);
    try {
      const result = await signUp(email, password, selectedRole, rememberMe);
      if (result.success) {
        navigate(`/${selectedRole}`);
      } else {
        setError(result.error || "Sign up failed");
      }
    } catch (err) {
      setError("An error occurred during sign up");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="min-h-screen flex items-center justify-center py-12 px-4">
        <div className="w-full max-w-2xl space-y-6">
          {/* Header */}
          <div className="text-center space-y-2 mb-8">
            <div className="flex items-center justify-center gap-2">
              <Zap className="h-8 w-8 text-primary" />
              <h1 className="text-4xl font-bold">Create Account</h1>
            </div>
            <p className="text-muted-foreground">
              Join our AI-powered credit assessment platform
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {/* Form */}
            <Card>
              <CardHeader>
                <CardTitle>Account Details</CardTitle>
                <CardDescription>
                  Create a secure account to get started
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSignUp} className="space-y-4">
                  {/* Email */}
                  <div className="space-y-2">
                    <Label htmlFor="email">Email Address</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="your@email.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className={emailValid ? "" : "border-destructive"}
                    />
                    {email && !emailValid && (
                      <p className="text-xs text-destructive flex items-center gap-1">
                        <AlertCircle className="h-3 w-3" />
                        Invalid email format
                      </p>
                    )}
                    {email && emailValid && (
                      <p className="text-xs text-success flex items-center gap-1">
                        <CheckCircle2 className="h-3 w-3" />
                        Email looks good
                      </p>
                    )}
                  </div>

                  {/* Password */}
                  <div className="space-y-2">
                    <Label htmlFor="password">Password</Label>
                    <div className="relative">
                      <Input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        placeholder="Enter a strong password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-2.5 text-muted-foreground hover:text-foreground"
                      >
                        {showPassword ? (
                          <EyeOff className="h-5 w-5" />
                        ) : (
                          <Eye className="h-5 w-5" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Confirm Password */}
                  <div className="space-y-2">
                    <Label htmlFor="confirm">Confirm Password</Label>
                    <div className="relative">
                      <Input
                        id="confirm"
                        type={showConfirm ? "text" : "password"}
                        placeholder="Confirm your password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className={
                          confirmPassword && !passwordsMatch
                            ? "border-destructive"
                            : ""
                        }
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirm(!showConfirm)}
                        className="absolute right-3 top-2.5 text-muted-foreground hover:text-foreground"
                      >
                        {showConfirm ? (
                          <EyeOff className="h-5 w-5" />
                        ) : (
                          <Eye className="h-5 w-5" />
                        )}
                      </button>
                    </div>
                    {confirmPassword && !passwordsMatch && (
                      <p className="text-xs text-destructive flex items-center gap-1">
                        <AlertCircle className="h-3 w-3" />
                        Passwords do not match
                      </p>
                    )}
                    {confirmPassword && passwordsMatch && (
                      <p className="text-xs text-success flex items-center gap-1">
                        <CheckCircle2 className="h-3 w-3" />
                        Passwords match
                      </p>
                    )}
                  </div>

                  {/* Error Alert */}
                  {error && (
                    <Alert variant="destructive">
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription>{error}</AlertDescription>
                    </Alert>
                  )}

                  {/* Remember Me Checkbox */}
                  <div className="flex items-center gap-2">
                    <Checkbox
                      id="remember"
                      checked={rememberMe}
                      onCheckedChange={(checked) => setRememberMe(checked as boolean)}
                      disabled={loading}
                    />
                    <Label htmlFor="remember" className="text-sm font-medium cursor-pointer">
                      Remember me
                    </Label>
                  </div>

                  {/* Sign Up Button */}
                  <Button
                    type="submit"
                    className="w-full"
                    disabled={
                      !email ||
                      !password ||
                      !confirmPassword ||
                      !selectedRole ||
                      !emailValid ||
                      !passwordsMatch ||
                      !passwordStrength.isStrong ||
                      loading
                    }
                  >
                    {loading ? "Creating Account..." : "Create Account"}
                  </Button>

                  {/* Login Link */}
                  <p className="text-center text-sm text-muted-foreground">
                    Already have an account?{" "}
                    <button
                      type="button"
                      onClick={() => navigate("/login")}
                      className="text-primary hover:underline font-medium"
                    >
                      Log in
                    </button>
                  </p>
                </form>
              </CardContent>
            </Card>

            {/* Right Column */}
            <div className="space-y-6">
              {/* Role Selection */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Select Your Role</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <button
                    onClick={() => setSelectedRole("msme")}
                    className={`w-full p-3 rounded-lg border-2 transition text-left ${
                      selectedRole === "msme"
                        ? "border-primary bg-primary/5"
                        : "border-muted hover:border-primary/50"
                    }`}
                  >
                    <div className="font-semibold">🧑‍💼 MSME Borrower</div>
                    <div className="text-sm text-muted-foreground">
                      Secure business financing
                    </div>
                  </button>

                  <button
                    onClick={() => setSelectedRole("lender")}
                    className={`w-full p-3 rounded-lg border-2 transition text-left ${
                      selectedRole === "lender"
                        ? "border-primary bg-primary/5"
                        : "border-muted hover:border-primary/50"
                    }`}
                  >
                    <div className="font-semibold">🏦 Lender</div>
                    <div className="text-sm text-muted-foreground">
                      Evaluate loan applications
                    </div>
                  </button>

                  <button
                    onClick={() => setSelectedRole("policymaker")}
                    className={`w-full p-3 rounded-lg border-2 transition text-left ${
                      selectedRole === "policymaker"
                        ? "border-primary bg-primary/5"
                        : "border-muted hover:border-primary/50"
                    }`}
                  >
                    <div className="font-semibold">📊 Policymaker</div>
                    <div className="text-sm text-muted-foreground">
                      View market insights
                    </div>
                  </button>
                </CardContent>
              </Card>

              {/* Password Strength Indicator */}
              {password && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Password Strength</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">
                          {passwordStrength.strength.replace("-", " ")}
                        </span>
                        <Badge
                          variant={
                            passwordStrength.isStrong ? "default" : "secondary"
                          }
                        >
                          {passwordStrength.score}/5
                        </Badge>
                      </div>
                      <div className="flex gap-1">
                        {[...Array(5)].map((_, i) => (
                          <div
                            key={i}
                            className={`h-1.5 flex-1 rounded-full ${
                              i < passwordStrength.score
                                ? getStrengthColor(passwordStrength.strength)
                                : "bg-muted"
                            }`}
                          />
                        ))}
                      </div>
                    </div>

                    {passwordStrength.feedback.length > 0 && (
                      <div className="space-y-1">
                        <p className="text-xs font-medium text-muted-foreground">
                          Suggestions:
                        </p>
                        <ul className="text-xs text-muted-foreground space-y-1">
                          {passwordStrength.feedback.map((item, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <span className="text-destructive mt-1">•</span>
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {passwordStrength.isStrong && (
                      <div className="flex items-center gap-2 text-xs text-success font-medium">
                        <CheckCircle2 className="h-4 w-4" />
                        Strong password
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
