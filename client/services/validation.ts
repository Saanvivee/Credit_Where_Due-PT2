import { z } from "zod";
import type { MSMEData } from "@shared/types";

/**
 * Validation schemas for MSME data
 * Designed to handle partial and incomplete data gracefully
 */

const MSMEDataSchema = z
  .object({
    businessName: z.string().min(1, "Business name is required").optional().nullable(),
    businessType: z.string().min(1, "Business type is required").optional().nullable(),
    annualRevenue: z.number().positive("Revenue must be positive").optional().nullable(),
    yearsInBusiness: z.number().int().positive().optional().nullable(),
    employeeCount: z.number().int().positive().optional().nullable(),
    businessAddress: z.string().min(1, "Address is required").optional().nullable(),
    registrationNumber: z.string().optional().nullable(),
    gstin: z.string().optional().nullable(),
    bankAccountDetails: z.string().optional().nullable(),
    creditHistory: z.enum(["excellent", "good", "fair", "poor"]).optional().nullable(),
    existingLoans: z.number().int().nonnegative().optional().nullable(),
    repaymentHistory: z.enum(["on-time", "delayed", "default"]).optional().nullable(),
    loanAmount: z.number().positive("Loan amount must be positive").optional().nullable(),
    loanPurpose: z.string().min(10, "Loan purpose must be at least 10 characters").optional().nullable(),
    bankStatementFile: z
      .object({
        name: z.string(),
        size: z.number(),
        uploadedAt: z.string(),
      })
      .optional()
      .nullable(),
  })
  .strict();

/**
 * Validate MSME data with detailed error reporting
 */
export function validateMSMEData(data: unknown): {
  valid: boolean;
  data: Partial<MSMEData>;
  errors: Record<string, string>;
  completionPercentage: number;
} {
  const parsed = MSMEDataSchema.safeParse(data);

  if (parsed.success) {
    const cleanedData = Object.fromEntries(
      Object.entries(parsed.data).filter(([, v]) => v !== null && v !== undefined)
    ) as Partial<MSMEData>;

    return {
      valid: true,
      data: cleanedData,
      errors: {},
      completionPercentage: calculateCompletionPercentage(cleanedData),
    };
  }

  const errors: Record<string, string> = {};
  parsed.error.errors.forEach((error) => {
    const path = error.path.join(".");
    errors[path] = error.message;
  });

  return {
    valid: false,
    data: {},
    errors,
    completionPercentage: 0,
  };
}

/**
 * Calculate how complete the MSME data is (percentage)
 */
export function calculateCompletionPercentage(data: Partial<MSMEData>): number {
  const requiredFields: (keyof MSMEData)[] = [
    "businessName",
    "businessType",
    "annualRevenue",
    "yearsInBusiness",
    "employeeCount",
    "businessAddress",
  ];

  const optionalFields: (keyof MSMEData)[] = [
    "creditHistory",
    "repaymentHistory",
    "existingLoans",
    "registrationNumber",
    "gstin",
  ];

  const totalFields = requiredFields.length + optionalFields.length;
  let filledFields = 0;

  requiredFields.forEach((field) => {
    if (data[field] !== undefined && data[field] !== null && data[field] !== "") {
      filledFields += 1;
    }
  });

  optionalFields.forEach((field) => {
    if (data[field] !== undefined && data[field] !== null && data[field] !== "") {
      filledFields += 0.5; // Optional fields count as half
    }
  });

  return Math.round((filledFields / totalFields) * 100);
}

/**
 * Check if data has minimum required fields for credit assessment
 */
export function hasMinimumDataForAssessment(data: Partial<MSMEData>): boolean {
  return (
    !!data.businessName &&
    !!data.businessType &&
    typeof data.annualRevenue === "number" &&
    typeof data.yearsInBusiness === "number" &&
    typeof data.employeeCount === "number" &&
    !!data.businessAddress
  );
}

/**
 * Get friendly validation error messages
 */
export function getFriendlyValidationMessage(field: string, error: string): string {
  const friendlyMessages: Record<string, Record<string, string>> = {
    annualRevenue: {
      positive: "Annual revenue must be a positive number",
    },
    yearsInBusiness: {
      positive: "Years in business must be a positive number",
    },
    employeeCount: {
      positive: "Employee count must be a positive number",
    },
  };

  return friendlyMessages[field]?.[error] || error;
}

/**
 * Sanitize MSME data to ensure no unexpected properties
 */
export function sanitizeMSMEData(data: unknown): Partial<MSMEData> {
  const result = validateMSMEData(data);
  return result.data;
}
