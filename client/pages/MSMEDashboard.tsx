import { useState, useEffect } from "react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  AlertCircle,
  CheckCircle2,
  TrendingUp,
  Target,
  Upload,
} from "lucide-react";
import { FileUpload } from "@/components/FileUpload";
import { UserDashboard } from "@/components/UserDashboard";
import { PublishModal } from "@/components/PublishModal";
import { generateCreditAssessment } from "@/services/ai";
import {
  validateMSMEData,
  hasMinimumDataForAssessment,
} from "@/services/validation";
import type { MSMEData, CreditAssessment, PublishedMSME } from "@shared/types";

export default function MSMEDashboard() {
  const { role } = useRole();
  const navigate = useNavigate();

  // Redirect if not MSME
  useEffect(() => {
    if (role && role !== "msme") {
      navigate("/");
    }
  }, [role, navigate]);

  const [formData, setFormData] = useState<Partial<MSMEData>>(() => {
    const saved = localStorage.getItem("msmeFormData");
    return saved ? JSON.parse(saved) : {};
  });

  const [assessment, setAssessment] = useState<CreditAssessment | null>(() => {
    const saved = localStorage.getItem("msmeAssessment");
    return saved ? JSON.parse(saved) : null;
  });

  const [activeTab, setActiveTab] = useState("profile");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isPublishModalOpen, setIsPublishModalOpen] = useState(false);
  const [isPublished, setIsPublished] = useState(() => {
    const saved = localStorage.getItem("msmePublished");
    return saved ? JSON.parse(saved) : false;
  });

  // Save form data to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem("msmeFormData", JSON.stringify(formData));
  }, [formData]);

  // Save assessment to localStorage
  useEffect(() => {
    if (assessment) {
      localStorage.setItem("msmeAssessment", JSON.stringify(assessment));
    }
  }, [assessment]);

  const handleInputChange = (field: keyof MSMEData, value: string | number) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
    // Clear error for this field when user starts editing
    if (errors[field]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  const validateForm = () => {
    const validation = validateMSMEData(formData);
    if (!validation.valid) {
      setErrors(validation.errors);
      return false;
    }
    return true;
  };

  const handleGenerateAssessment = () => {
    if (!hasMinimumDataForAssessment(formData)) {
      alert(
        "Please fill in all required fields: Business Name, Type, Annual Revenue, Years in Business, Employee Count, and Address",
      );
      return;
    }

    if (!validateForm()) {
      return;
    }

    const newAssessment = generateCreditAssessment(formData);
    setAssessment(newAssessment);
    setActiveTab("assessment");
  };

  const handleReset = () => {
    if (window.confirm("Are you sure you want to reset all data?")) {
      setFormData({});
      setAssessment(null);
      localStorage.removeItem("msmeFormData");
      localStorage.removeItem("msmeAssessment");
      setErrors({});
      setActiveTab("profile");
    }
  };

  const handleBankStatementUpload = (file: File | null) => {
    if (file) {
      setFormData((prev) => ({
        ...prev,
        bankStatementFile: {
          name: file.name,
          size: file.size,
          uploadedAt: new Date().toISOString(),
        },
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        bankStatementFile: undefined,
      }));
    }
  };

  const handlePublish = (publishedMSME: PublishedMSME) => {
    // Get existing published MSMEs from localStorage
    const existingPublished = localStorage.getItem("publishedMSMEs");
    const publishedList = existingPublished
      ? JSON.parse(existingPublished)
      : [];

    // Add new published MSME
    publishedList.push(publishedMSME);

    // Save to localStorage
    localStorage.setItem("publishedMSMEs", JSON.stringify(publishedList));
    localStorage.setItem("msmePublished", JSON.stringify(true));

    setIsPublished(true);
  };

  const validation = validateMSMEData(formData);
  const completionPercentage = validation.completionPercentage;

  return (
    <Layout>
      <div className="space-y-6">
        {/* User Dashboard Profile */}
        <UserDashboard role="msme" onLogout={() => navigate("/")} />

        {/* Header */}
        <div className="space-y-2">
          <h1 className="text-3xl md:text-4xl font-bold">
            🧑‍💼 Borrower Dashboard
          </h1>
          <p className="text-muted-foreground">
            Submit your business data to get an AI-generated credit score and
            loan recommendations
          </p>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="profile">
              Business Profile
              {completionPercentage === 100 && (
                <CheckCircle2 className="ml-2 h-4 w-4 text-success" />
              )}
            </TabsTrigger>
            <TabsTrigger value="assessment" disabled={!assessment}>
              Credit Assessment
              {assessment && (
                <CheckCircle2 className="ml-2 h-4 w-4 text-success" />
              )}
            </TabsTrigger>
          </TabsList>

          {/* Profile Tab */}
          <TabsContent value="profile" className="space-y-6 mt-6">
            <div className="grid md:grid-cols-3 gap-6">
              {/* Form */}
              <div className="md:col-span-2">
                <Card>
                  <CardHeader>
                    <CardTitle>Business Information</CardTitle>
                    <CardDescription>
                      Provide details about your business for credit assessment
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {/* Basic Info */}
                    <div className="space-y-4">
                      <h3 className="font-semibold text-sm">
                        Basic Information
                      </h3>
                      <div className="space-y-3">
                        <div>
                          <Label
                            htmlFor="businessName"
                            className="text-sm font-medium"
                          >
                            Business Name *
                          </Label>
                          <Input
                            id="businessName"
                            placeholder="Enter your business name"
                            value={formData.businessName || ""}
                            onChange={(e) =>
                              handleInputChange("businessName", e.target.value)
                            }
                            className={
                              errors.businessName ? "border-destructive" : ""
                            }
                          />
                          {errors.businessName && (
                            <p className="text-xs text-destructive mt-1">
                              {errors.businessName}
                            </p>
                          )}
                        </div>

                        <div>
                          <Label
                            htmlFor="businessType"
                            className="text-sm font-medium"
                          >
                            Business Type *
                          </Label>
                          <Select
                            value={formData.businessType || ""}
                            onValueChange={(v) =>
                              handleInputChange("businessType", v)
                            }
                          >
                            <SelectTrigger
                              id="businessType"
                              className={
                                errors.businessType ? "border-destructive" : ""
                              }
                            >
                              <SelectValue placeholder="Select business type" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Manufacturing">
                                Manufacturing
                              </SelectItem>
                              <SelectItem value="Retail">
                                Retail & Trade
                              </SelectItem>
                              <SelectItem value="Services">Services</SelectItem>
                              <SelectItem value="Agriculture">
                                Agriculture-based
                              </SelectItem>
                              <SelectItem value="Technology">
                                Technology
                              </SelectItem>
                              <SelectItem value="Construction">
                                Construction
                              </SelectItem>
                              <SelectItem value="Healthcare">
                                Healthcare
                              </SelectItem>
                              <SelectItem value="Education">
                                Education
                              </SelectItem>
                              <SelectItem value="Other">Other</SelectItem>
                            </SelectContent>
                          </Select>
                          {errors.businessType && (
                            <p className="text-xs text-destructive mt-1">
                              {errors.businessType}
                            </p>
                          )}
                        </div>

                        <div>
                          <Label
                            htmlFor="businessAddress"
                            className="text-sm font-medium"
                          >
                            Business Address *
                          </Label>
                          <Input
                            id="businessAddress"
                            placeholder="City, State, Country"
                            value={formData.businessAddress || ""}
                            onChange={(e) =>
                              handleInputChange(
                                "businessAddress",
                                e.target.value,
                              )
                            }
                            className={
                              errors.businessAddress ? "border-destructive" : ""
                            }
                          />
                          {errors.businessAddress && (
                            <p className="text-xs text-destructive mt-1">
                              {errors.businessAddress}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Financial Info */}
                    <div className="space-y-4">
                      <h3 className="font-semibold text-sm">
                        Financial Information
                      </h3>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <Label
                            htmlFor="annualRevenue"
                            className="text-sm font-medium"
                          >
                            Annual Revenue (₹) *
                          </Label>
                          <Input
                            id="annualRevenue"
                            type="number"
                            placeholder="e.g., 5000000"
                            value={formData.annualRevenue || ""}
                            onChange={(e) =>
                              handleInputChange(
                                "annualRevenue",
                                e.target.value ? parseInt(e.target.value) : 0,
                              )
                            }
                            className={
                              errors.annualRevenue ? "border-destructive" : ""
                            }
                          />
                          {errors.annualRevenue && (
                            <p className="text-xs text-destructive mt-1">
                              {errors.annualRevenue}
                            </p>
                          )}
                        </div>

                        <div>
                          <Label
                            htmlFor="yearsInBusiness"
                            className="text-sm font-medium"
                          >
                            Years in Business *
                          </Label>
                          <Input
                            id="yearsInBusiness"
                            type="number"
                            placeholder="e.g., 3"
                            value={formData.yearsInBusiness || ""}
                            onChange={(e) =>
                              handleInputChange(
                                "yearsInBusiness",
                                e.target.value ? parseInt(e.target.value) : 0,
                              )
                            }
                            className={
                              errors.yearsInBusiness ? "border-destructive" : ""
                            }
                          />
                          {errors.yearsInBusiness && (
                            <p className="text-xs text-destructive mt-1">
                              {errors.yearsInBusiness}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Operational Info */}
                    <div className="space-y-4">
                      <h3 className="font-semibold text-sm">
                        Operational Information
                      </h3>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <Label
                            htmlFor="employeeCount"
                            className="text-sm font-medium"
                          >
                            Number of Employees *
                          </Label>
                          <Input
                            id="employeeCount"
                            type="number"
                            placeholder="e.g., 5"
                            value={formData.employeeCount || ""}
                            onChange={(e) =>
                              handleInputChange(
                                "employeeCount",
                                e.target.value ? parseInt(e.target.value) : 0,
                              )
                            }
                            className={
                              errors.employeeCount ? "border-destructive" : ""
                            }
                          />
                          {errors.employeeCount && (
                            <p className="text-xs text-destructive mt-1">
                              {errors.employeeCount}
                            </p>
                          )}
                        </div>

                        <div>
                          <Label
                            htmlFor="existingLoans"
                            className="text-sm font-medium"
                          >
                            Existing Loans
                          </Label>
                          <Input
                            id="existingLoans"
                            type="number"
                            placeholder="Number of active loans"
                            value={formData.existingLoans || ""}
                            onChange={(e) =>
                              handleInputChange(
                                "existingLoans",
                                e.target.value ? parseInt(e.target.value) : 0,
                              )
                            }
                          />
                        </div>
                      </div>
                    </div>

                    {/* Credit History */}
                    <div className="space-y-4">
                      <h3 className="font-semibold text-sm">Credit History</h3>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <Label
                            htmlFor="creditHistory"
                            className="text-sm font-medium"
                          >
                            Credit History
                          </Label>
                          <Select
                            value={formData.creditHistory || ""}
                            onValueChange={(v) =>
                              handleInputChange("creditHistory", v)
                            }
                          >
                            <SelectTrigger id="creditHistory">
                              <SelectValue placeholder="Select rating" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="excellent">
                                Excellent
                              </SelectItem>
                              <SelectItem value="good">Good</SelectItem>
                              <SelectItem value="fair">Fair</SelectItem>
                              <SelectItem value="poor">Poor</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <div>
                          <Label
                            htmlFor="repaymentHistory"
                            className="text-sm font-medium"
                          >
                            Repayment History
                          </Label>
                          <Select
                            value={formData.repaymentHistory || ""}
                            onValueChange={(v) =>
                              handleInputChange("repaymentHistory", v)
                            }
                          >
                            <SelectTrigger id="repaymentHistory">
                              <SelectValue placeholder="Select history" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="on-time">On-Time</SelectItem>
                              <SelectItem value="delayed">
                                Delayed Payments
                              </SelectItem>
                              <SelectItem value="default">Default</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    </div>

                    {/* Loan Requirements */}
                    <div className="space-y-4">
                      <h3 className="font-semibold text-sm">
                        Loan Requirements
                      </h3>
                      <div className="space-y-3">
                        <div>
                          <Label
                            htmlFor="loanAmount"
                            className="text-sm font-medium"
                          >
                            Loan Amount Needed (₹)
                          </Label>
                          <Input
                            id="loanAmount"
                            type="number"
                            placeholder="e.g., 500000"
                            value={formData.loanAmount || ""}
                            onChange={(e) =>
                              handleInputChange(
                                "loanAmount",
                                e.target.value ? parseInt(e.target.value) : 0,
                              )
                            }
                          />
                          <p className="text-xs text-muted-foreground mt-1">
                            Enter the amount you need to borrow for your
                            business
                          </p>
                        </div>

                        <div>
                          <Label
                            htmlFor="loanPurpose"
                            className="text-sm font-medium"
                          >
                            Purpose of Loan
                          </Label>
                          <Textarea
                            id="loanPurpose"
                            placeholder="e.g., Buy new equipment, expand operations, working capital, inventory, etc."
                            value={formData.loanPurpose || ""}
                            onChange={(e) =>
                              handleInputChange("loanPurpose", e.target.value)
                            }
                          />
                          <p className="text-xs text-muted-foreground mt-1">
                            Briefly explain why you need this loan and how it
                            will help your business grow
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Document Uploads */}
                    <div className="space-y-4">
                      <h3 className="font-semibold text-sm">
                        Document Uploads (Optional)
                      </h3>
                      <div className="space-y-3">
                        <div>
                          <Label className="text-sm font-medium mb-3 block">
                            Bank Statement
                          </Label>
                          <FileUpload
                            onFileSelect={handleBankStatementUpload}
                            uploadedFile={formData.bankStatementFile}
                            acceptedFormats={[".pdf", ".jpg", ".jpeg", ".png"]}
                            maxSizeInMB={5}
                          />
                          <p className="text-xs text-muted-foreground mt-2">
                            Upload your latest 3-6 months bank statement (PDF or
                            image). This helps verify your cash flow and
                            transaction history.
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Optional Info */}
                    <div className="space-y-4">
                      <h3 className="font-semibold text-sm">
                        Additional Information (Optional)
                      </h3>
                      <div className="space-y-3">
                        <div>
                          <Label
                            htmlFor="registrationNumber"
                            className="text-sm font-medium"
                          >
                            Registration Number
                          </Label>
                          <Input
                            id="registrationNumber"
                            placeholder="e.g., MCA registration number"
                            value={formData.registrationNumber || ""}
                            onChange={(e) =>
                              handleInputChange(
                                "registrationNumber",
                                e.target.value,
                              )
                            }
                          />
                        </div>

                        <div>
                          <Label
                            htmlFor="gstin"
                            className="text-sm font-medium"
                          >
                            GSTIN
                          </Label>
                          <Input
                            id="gstin"
                            placeholder="Enter your GSTIN"
                            value={formData.gstin || ""}
                            onChange={(e) =>
                              handleInputChange("gstin", e.target.value)
                            }
                          />
                        </div>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-3 pt-4 border-t">
                      <Button
                        onClick={handleGenerateAssessment}
                        size="lg"
                        className="flex-1"
                      >
                        <TrendingUp className="mr-2 h-4 w-4" />
                        Generate Credit Assessment
                      </Button>
                      <Button onClick={handleReset} variant="outline">
                        Reset
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Completion Card */}
              <div>
                <Card className="sticky top-8">
                  <CardHeader>
                    <CardTitle className="text-base">
                      Profile Completion
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-medium">
                          {completionPercentage}%
                        </span>
                        <span className="text-xs text-muted-foreground">
                          Complete
                        </span>
                      </div>
                      <Progress value={completionPercentage} className="h-2" />
                    </div>

                    <div className="space-y-2">
                      <p className="text-xs font-semibold text-muted-foreground">
                        REQUIRED FIELDS
                      </p>
                      {[
                        ["businessName", "Business Name"],
                        ["businessType", "Business Type"],
                        ["annualRevenue", "Annual Revenue"],
                        ["yearsInBusiness", "Years in Business"],
                        ["employeeCount", "Employee Count"],
                        ["businessAddress", "Address"],
                      ].map(([field, label]) => (
                        <div
                          key={field}
                          className="flex items-center gap-2 text-xs"
                        >
                          <div
                            className={`h-4 w-4 rounded-full flex items-center justify-center text-xs ${formData[field as keyof MSMEData] ? "bg-success text-white" : "bg-muted"}`}
                          >
                            {formData[field as keyof MSMEData] ? "✓" : "○"}
                          </div>
                          <span
                            className={
                              formData[field as keyof MSMEData]
                                ? "text-foreground"
                                : "text-muted-foreground"
                            }
                          >
                            {label}
                          </span>
                        </div>
                      ))}
                    </div>

                    <Alert className="mt-4">
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription>
                        Fill all required fields to generate your credit
                        assessment
                      </AlertDescription>
                    </Alert>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          {/* Assessment Tab */}
          <TabsContent value="assessment" className="space-y-6 mt-6">
            {assessment && (
              <MSMEAssessmentView
                assessment={assessment}
                formData={formData}
                isPublished={isPublished}
                onPublishClick={() => setIsPublishModalOpen(true)}
              />
            )}
          </TabsContent>
        </Tabs>
      </div>

      {/* Publish Modal */}
      {assessment && (
        <PublishModal
          isOpen={isPublishModalOpen}
          onOpenChange={setIsPublishModalOpen}
          assessment={assessment}
          formData={formData}
          onPublish={handlePublish}
        />
      )}
    </Layout>
  );
}

interface MSMEAssessmentViewProps {
  assessment: CreditAssessment;
  formData: Partial<MSMEData>;
  isPublished: boolean;
  onPublishClick: () => void;
}

function MSMEAssessmentView({
  assessment,
  formData,
  isPublished,
  onPublishClick,
}: MSMEAssessmentViewProps) {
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

  return (
    <div className="space-y-6">
      {/* Main Score Card */}
      <div className="grid md:grid-cols-3 gap-6">
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Your Credit Assessment</CardTitle>
            <CardDescription>
              Generated on{" "}
              {new Date(assessment.generatedAt).toLocaleDateString()}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Credit Score */}
            <div className="text-center py-6 bg-primary/5 rounded-lg border border-primary/20">
              <p className="text-sm text-muted-foreground mb-2">
                Your Credit Score
              </p>
              <div className="text-5xl font-bold text-primary">
                {assessment.creditScore}
              </div>
              <p className="text-sm text-muted-foreground mt-2">Out of 900</p>
            </div>

            {/* Risk Level */}
            <div>
              <p className="text-sm font-semibold text-muted-foreground mb-3">
                Risk Level
              </p>
              <div
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg font-medium ${getRiskColor(assessment.riskLevel)}`}
              >
                <div className="h-3 w-3 rounded-full bg-current"></div>
                {assessment.riskLevel.replace("-", " ").toUpperCase()}
              </div>
            </div>

            {/* Loan Eligibility */}
            <div className="border-t pt-4">
              <h4 className="font-semibold mb-4">Loan Eligibility</h4>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-secondary/5 rounded-lg">
                  <span className="text-sm">Eligible for Loans</span>
                  <span
                    className={`font-bold ${assessment.loanEligibility.eligible ? "text-success" : "text-destructive"}`}
                  >
                    {assessment.loanEligibility.eligible ? "Yes" : "Not Yet"}
                  </span>
                </div>

                {assessment.loanEligibility.eligible && (
                  <>
                    <div className="flex items-center justify-between p-3 bg-secondary/5 rounded-lg">
                      <span className="text-sm">Maximum Loan Amount</span>
                      <span className="font-bold text-foreground">
                        ₹{assessment.loanEligibility.maxAmount.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-primary/5 rounded-lg">
                      <span className="text-sm">Recommended Loan Amount</span>
                      <span className="font-bold text-primary">
                        ₹
                        {assessment.loanEligibility.recommendedAmount.toLocaleString()}
                      </span>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Publish Button */}
            <div className="border-t pt-4">
              {isPublished ? (
                <div className="flex items-center gap-2 p-3 bg-success/10 border border-success/30 rounded-lg">
                  <CheckCircle2 className="h-5 w-5 text-success" />
                  <div>
                    <p className="text-sm font-medium text-success">
                      Published
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Your profile is visible to banks and government
                    </p>
                  </div>
                </div>
              ) : (
                <Button
                  onClick={onPublishClick}
                  className="w-full gap-2"
                  size="lg"
                >
                  <Upload className="h-4 w-4" />
                  Publish to Banks & Government
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Quick Stats */}
        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Quick Stats</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-2">
                <p className="text-xs text-muted-foreground">Business Name</p>
                <p className="font-semibold text-sm">
                  {formData.businessName || "—"}
                </p>
              </div>
              <div className="space-y-2">
                <p className="text-xs text-muted-foreground">Business Type</p>
                <p className="font-semibold text-sm">
                  {formData.businessType || "—"}
                </p>
              </div>
              <div className="space-y-2">
                <p className="text-xs text-muted-foreground">Annual Revenue</p>
                <p className="font-semibold text-sm">
                  ₹{(formData.annualRevenue || 0).toLocaleString()}
                </p>
              </div>
              <div className="space-y-2">
                <p className="text-xs text-muted-foreground">
                  Years in Business
                </p>
                <p className="font-semibold text-sm">
                  {formData.yearsInBusiness || "—"} years
                </p>
              </div>
            </CardContent>
          </Card>

          {formData.loanAmount || formData.loanPurpose ? (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Loan Requirements</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {formData.loanAmount && (
                  <div className="space-y-2">
                    <p className="text-xs text-muted-foreground">
                      Requested Loan Amount
                    </p>
                    <p className="font-semibold text-sm">
                      ₹{formData.loanAmount.toLocaleString()}
                    </p>
                  </div>
                )}
                {formData.loanPurpose && (
                  <div className="space-y-2">
                    <p className="text-xs text-muted-foreground">
                      Purpose of Loan
                    </p>
                    <p className="font-semibold text-sm text-foreground">
                      {formData.loanPurpose}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          ) : null}

          {formData.bankStatementFile ? (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">
                  Supporting Documents
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-2">
                  <p className="text-xs text-muted-foreground">
                    Bank Statement
                  </p>
                  <div className="flex items-center gap-2 p-2 bg-success/5 border border-success/20 rounded">
                    <div className="h-6 w-6 rounded bg-success/20 flex items-center justify-center text-success text-xs flex-shrink-0">
                      ✓
                    </div>
                    <span className="text-sm font-semibold truncate">
                      {formData.bankStatementFile.name}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : null}

          <Alert className="bg-info/10 border-info/30">
            <AlertCircle className="h-4 w-4 text-info" />
            <AlertDescription className="text-xs">
              Your assessment is valid for 6 months. Update your data to get a
              fresh score.
            </AlertDescription>
          </Alert>
        </div>
      </div>

      {/* Improvement Areas */}
      {assessment.improvementAreas.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Areas for Improvement</CardTitle>
            <CardDescription>
              Focus on these areas to improve your credit score
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {assessment.improvementAreas.map((area, idx) => (
                <div
                  key={idx}
                  className="flex gap-3 p-3 bg-warning/5 border border-warning/20 rounded-lg"
                >
                  <div className="h-5 w-5 rounded-full bg-warning/20 flex items-center justify-center text-warning flex-shrink-0 mt-0.5">
                    ⚡
                  </div>
                  <span className="text-sm">{area}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Recommendations */}
      <Card>
        <CardHeader>
          <CardTitle>AI Recommendations</CardTitle>
          <CardDescription>
            Personalized advice to strengthen your credit profile
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {assessment.recommendations.map((rec, idx) => (
              <div
                key={idx}
                className="flex gap-3 p-3 bg-success/5 border border-success/20 rounded-lg"
              >
                <div className="h-5 w-5 rounded-full bg-success text-white flex items-center justify-center text-xs flex-shrink-0 mt-0.5">
                  ✓
                </div>
                <span className="text-sm">{rec}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Loan Schemes */}
      <Card>
        <CardHeader>
          <CardTitle>Recommended Loan Schemes</CardTitle>
          <CardDescription>
            Government and bank schemes you may be eligible for
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {assessment.riskLevel === "very-low" ||
            assessment.riskLevel === "low" ? (
              <>
                <div className="p-4 border rounded-lg">
                  <h4 className="font-semibold text-sm mb-1">
                    Prime Growth Scheme
                  </h4>
                  <p className="text-xs text-muted-foreground mb-2">
                    For high-credit MSMEs seeking expansion
                  </p>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-muted-foreground">
                      Interest Rate: 7.5%
                    </span>
                    <span className="font-semibold">Tenure: 7 years</span>
                  </div>
                </div>
                <div className="p-4 border rounded-lg">
                  <h4 className="font-semibold text-sm mb-1">
                    Inclusive Growth Scheme
                  </h4>
                  <p className="text-xs text-muted-foreground mb-2">
                    For emerging businesses with strong fundamentals
                  </p>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-muted-foreground">
                      Interest Rate: 9.5%
                    </span>
                    <span className="font-semibold">Tenure: 5 years</span>
                  </div>
                </div>
              </>
            ) : assessment.riskLevel === "medium" ? (
              <>
                <div className="p-4 border rounded-lg">
                  <h4 className="font-semibold text-sm mb-1">
                    Inclusive Growth Scheme
                  </h4>
                  <p className="text-xs text-muted-foreground mb-2">
                    For emerging businesses with growth potential
                  </p>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-muted-foreground">
                      Interest Rate: 9.5%
                    </span>
                    <span className="font-semibold">Tenure: 5 years</span>
                  </div>
                </div>
                <div className="p-4 border rounded-lg">
                  <h4 className="font-semibold text-sm mb-1">
                    Startup Nurture Scheme
                  </h4>
                  <p className="text-xs text-muted-foreground mb-2">
                    For new businesses with clear plans
                  </p>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-muted-foreground">
                      Interest Rate: 11.5%
                    </span>
                    <span className="font-semibold">Tenure: 4 years</span>
                  </div>
                </div>
              </>
            ) : (
              <div className="p-4 border border-warning rounded-lg bg-warning/5">
                <h4 className="font-semibold text-sm mb-1">
                  Startup Nurture Scheme
                </h4>
                <p className="text-xs text-muted-foreground mb-2">
                  Designed for emerging businesses to build credit
                </p>
                <p className="text-xs font-medium text-warning mt-2">
                  Focus on the improvement areas above to become eligible for
                  schemes with better terms
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
