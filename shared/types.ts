export type UserRole = "msme" | "lender" | "policymaker";

export interface MSMEData {
  businessName: string;
  businessType: string;
  annualRevenue: number;
  yearsInBusiness: number;
  employeeCount: number;
  businessAddress: string;
  registrationNumber?: string;
  gstin?: string;
  bankAccountDetails?: string;
  creditHistory?: "excellent" | "good" | "fair" | "poor";
  existingLoans?: number;
  repaymentHistory?: "on-time" | "delayed" | "default";
  loanAmount?: number;
  loanPurpose?: string;
  bankStatementFile?: {
    name: string;
    size: number;
    uploadedAt: string;
  };
}

export interface CreditAssessment {
  creditScore: number; // 300-900
  riskLevel: "very-low" | "low" | "medium" | "high" | "very-high";
  loanEligibility: {
    eligible: boolean;
    maxAmount: number;
    recommendedAmount: number;
  };
  improvementAreas: string[];
  recommendations: string[];
  generatedAt: Date;
}

export interface LoanScheme {
  id: string;
  name: string;
  description: string;
  eligibilityCriteria: string[];
  interestRate: number;
  maxLoanAmount: number;
  tenure: number; // in months
  targetMSMETypes: string[];
}

export interface AggregatedInsight {
  totalMSMEs: number;
  averageCreditScore: number;
  distributionByRisk: Record<string, number>;
  distributionByDistrict: Record<string, number>;
  distributionBySector: Record<string, number>;
  creditGaps: {
    sector: string;
    gap: number;
  }[];
  recommendedSchemes: LoanScheme[];
  timestamp: Date;
}

export interface LenderAnalysis {
  msmeId: string;
  msmeName: string;
  creditScore: number;
  riskAssessment: string;
  recommendedAction: "approve" | "review" | "reject";
  comparisonMetrics: {
    scorePercentile: number;
    riskPercentile: number;
  };
}

export interface PublishedMSME {
  id: string;
  msmeData: Partial<MSMEData>;
  assessment: CreditAssessment;
  publishedAt: Date;
  updatedAt?: Date;
  status: "active" | "withdrawn";
}
