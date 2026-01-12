import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { CheckCircle2, AlertCircle, Send } from "lucide-react";
import type { PublishedMSME, MSMEData, CreditAssessment } from "@shared/types";

interface PublishModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  assessment: CreditAssessment;
  formData: Partial<MSMEData>;
  onPublish: (publishedMSME: PublishedMSME) => void;
}

export function PublishModal({
  isOpen,
  onOpenChange,
  assessment,
  formData,
  onPublish,
}: PublishModalProps) {
  const [isPublishing, setIsPublishing] = useState(false);
  const [isPublished, setIsPublished] = useState(false);

  const handlePublish = () => {
    setIsPublishing(true);

    // Simulate publishing delay
    setTimeout(() => {
      const publishedMSME: PublishedMSME = {
        id: `msme-${Date.now()}`,
        msmeData: formData,
        assessment,
        publishedAt: new Date(),
        status: "active",
      };

      onPublish(publishedMSME);
      setIsPublishing(false);
      setIsPublished(true);

      // Reset after 2 seconds
      setTimeout(() => {
        setIsPublished(false);
        onOpenChange(false);
      }, 2000);
    }, 500);
  };

  if (isPublished) {
    return (
      <Dialog open={isOpen} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-md">
          <div className="flex flex-col items-center justify-center py-8 text-center space-y-4">
            <div className="h-16 w-16 rounded-full bg-success/10 flex items-center justify-center">
              <CheckCircle2 className="h-8 w-8 text-success" />
            </div>
            <div className="space-y-2">
              <h2 className="text-lg font-semibold">
                Published Successfully! 🎉
              </h2>
              <p className="text-sm text-muted-foreground">
                Your credit profile is now visible to banks and lenders
              </p>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Publish Your Credit Profile</DialogTitle>
          <DialogDescription>
            Make your credit assessment visible to banks and government
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Summary */}
          <div className="space-y-4">
            <h4 className="font-semibold text-sm">What will be published</h4>
            <div className="grid grid-cols-2 gap-4 p-4 bg-secondary/5 rounded-lg border">
              <div>
                <p className="text-xs text-muted-foreground mb-1">
                  Business Name
                </p>
                <p className="font-semibold text-sm">
                  {formData.businessName || "Not provided"}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">
                  Business Type
                </p>
                <p className="font-semibold text-sm">
                  {formData.businessType || "Not provided"}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">
                  Credit Score
                </p>
                <p className="font-semibold text-sm text-primary">
                  {assessment.creditScore}/900
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">Risk Level</p>
                <p className="font-semibold text-sm capitalize">
                  {assessment.riskLevel.replace("-", " ")}
                </p>
              </div>
              {formData.loanAmount && (
                <div>
                  <p className="text-xs text-muted-foreground mb-1">
                    Loan Amount Requested
                  </p>
                  <p className="font-semibold text-sm">
                    ₹{formData.loanAmount.toLocaleString()}
                  </p>
                </div>
              )}
              {formData.annualRevenue && (
                <div>
                  <p className="text-xs text-muted-foreground mb-1">
                    Annual Revenue
                  </p>
                  <p className="font-semibold text-sm">
                    ₹{formData.annualRevenue.toLocaleString()}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* What gets shared */}
          <div className="space-y-4">
            <h4 className="font-semibold text-sm">Who will see this</h4>
            <div className="space-y-2">
              <div className="flex gap-3 p-3 bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                <div className="h-5 w-5 rounded-full bg-blue-500 flex items-center justify-center text-white text-xs flex-shrink-0 mt-0.5">
                  🏦
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium">Banks & Lenders (NBFC)</p>
                  <p className="text-xs text-muted-foreground">
                    Can review your score, loan amount needed, and AI
                    recommendations
                  </p>
                </div>
              </div>
              <div className="flex gap-3 p-3 bg-purple-50 dark:bg-purple-950/20 border border-purple-200 dark:border-purple-800 rounded-lg">
                <div className="h-5 w-5 rounded-full bg-purple-500 flex items-center justify-center text-white text-xs flex-shrink-0 mt-0.5">
                  🏛️
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium">
                    Government (Policy Makers)
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Use aggregate data to design better schemes and policies
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Privacy note */}
          <Alert className="bg-info/10 border-info/30">
            <AlertCircle className="h-4 w-4 text-info" />
            <AlertDescription className="text-xs">
              Your personal contact details and bank statements are NOT shared.
              Only the credit assessment and business metrics are visible.
            </AlertDescription>
          </Alert>
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isPublishing}
          >
            Cancel
          </Button>
          <Button
            onClick={handlePublish}
            disabled={isPublishing}
            className="gap-2"
          >
            <Send className="h-4 w-4" />
            {isPublishing ? "Publishing..." : "Publish Now"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
