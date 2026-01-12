import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Checkbox } from "@/components/ui/checkbox";
import { validateEmail, logIn, getRememberedEmail, isRememberMeEnabled } from "@/services/auth";
import { AlertCircle, CheckCircle2, Eye, EyeOff, LogIn } from "lucide-react";

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Load remembered email on mount
  useEffect(() => {
    const rememberedEmail = getRememberedEmail();
    if (rememberedEmail && isRememberMeEnabled()) {
      setEmail(rememberedEmail);
      setRememberMe(true);
    }
  }, []);

  const emailValid = !email || validateEmail(email);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    // Validation
    if (!email || !password) {
      setError("Please enter your email and password");
      return;
    }

    if (!emailValid) {
      setError("Please enter a valid email");
      return;
    }

    setLoading(true);
    try {
      const result = await logIn(email, password, rememberMe);
      if (result.success && result.user) {
        navigate(`/${result.user.role || "/"}`);
      } else {
        setError(result.error || "Login failed");
      }
    } catch (err) {
      setError("An error occurred during login");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="min-h-screen flex items-center justify-center py-12 px-4">
        <div className="w-full max-w-md">
          {/* Header */}
          <div className="text-center space-y-2 mb-8">
            <div className="flex items-center justify-center gap-2">
              <LogIn className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold">Welcome Back</h1>
            </div>
            <p className="text-muted-foreground">
              Log in to your account to continue
            </p>
          </div>

          {/* Login Card */}
          <Card>
            <CardHeader>
              <CardTitle>Sign In</CardTitle>
              <CardDescription>
                Enter your credentials to access your dashboard
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleLogin} className="space-y-4">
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
                    disabled={loading}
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
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      disabled={loading}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-2.5 text-muted-foreground hover:text-foreground"
                      disabled={loading}
                    >
                      {showPassword ? (
                        <EyeOff className="h-5 w-5" />
                      ) : (
                        <Eye className="h-5 w-5" />
                      )}
                    </button>
                  </div>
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

                {/* Login Button */}
                <Button
                  type="submit"
                  className="w-full"
                  disabled={!email || !password || !emailValid || loading}
                >
                  {loading ? "Signing in..." : "Sign In"}
                </Button>

                {/* Divider */}
                <div className="relative my-4">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t"></div>
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-card px-2 text-muted-foreground">Or</span>
                  </div>
                </div>

                {/* Demo Credentials */}
                <div className="p-3 bg-muted/50 rounded-lg space-y-2">
                  <p className="text-xs font-medium text-muted-foreground">
                    Demo Credentials:
                  </p>
                  <div className="space-y-1 text-xs">
                    <p>
                      <span className="text-muted-foreground">Email:</span>{" "}
                      <code className="bg-muted px-1 rounded">
                        demo@example.com
                      </code>
                    </p>
                    <p>
                      <span className="text-muted-foreground">Password:</span>{" "}
                      <code className="bg-muted px-1 rounded">
                        Demo@Pass123!
                      </code>
                    </p>
                  </div>
                </div>

                {/* Sign Up Link */}
                <p className="text-center text-sm text-muted-foreground">
                  Don't have an account?{" "}
                  <button
                    type="button"
                    onClick={() => navigate("/signup")}
                    className="text-primary hover:underline font-medium"
                  >
                    Sign up
                  </button>
                </p>
              </form>
            </CardContent>
          </Card>

          {/* Info Box */}
          <div className="mt-6 p-4 border border-muted rounded-lg bg-muted/30">
            <p className="text-xs text-muted-foreground">
              🔒 <strong>Security:</strong> Your credentials are securely stored
              and never shared with third parties. This is a demo application.
            </p>
          </div>
        </div>
      </div>
    </Layout>
  );
}
