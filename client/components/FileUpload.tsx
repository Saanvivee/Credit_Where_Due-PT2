import React, { useRef, useState } from "react";
import { Upload, X, FileText, Check } from "lucide-react";
import { Button } from "@/components/ui/button";

interface FileUploadProps {
  onFileSelect: (file: File | null) => void;
  acceptedFormats?: string[];
  maxSizeInMB?: number;
  uploadedFile?: {
    name: string;
    size: number;
    uploadedAt: string;
  } | null;
}

export function FileUpload({
  onFileSelect,
  acceptedFormats = [".pdf", ".jpg", ".jpeg", ".png"],
  maxSizeInMB = 5,
  uploadedFile,
}: FileUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragActive, setIsDragActive] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const acceptedFormatString = acceptedFormats.join(",");
  const acceptedFormatDisplay = acceptedFormats.join(", ").toUpperCase();
  const maxSizeBytes = maxSizeInMB * 1024 * 1024;

  const validateFile = (file: File): boolean => {
    setError(null);

    // Check file type
    const fileExtension = "." + file.name.split(".").pop()?.toLowerCase();
    if (!acceptedFormats.includes(fileExtension)) {
      setError(`Invalid file format. Accepted formats: ${acceptedFormatDisplay}`);
      return false;
    }

    // Check file size
    if (file.size > maxSizeBytes) {
      setError(`File size exceeds ${maxSizeInMB}MB limit`);
      return false;
    }

    return true;
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && validateFile(file)) {
      onFileSelect(file);
    }
  };

  const handleDrag = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragActive(true);
    } else if (e.type === "dragleave") {
      setIsDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);

    const file = e.dataTransfer.files?.[0];
    if (file && validateFile(file)) {
      onFileSelect(file);
    }
  };

  const handleRemove = () => {
    onFileSelect(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i];
  };

  return (
    <div className="space-y-3">
      {uploadedFile ? (
        // Uploaded File Display
        <div className="p-4 bg-success/5 border-2 border-success/30 rounded-lg">
          <div className="flex items-start gap-3">
            <div className="h-10 w-10 rounded-lg bg-success/20 flex items-center justify-center flex-shrink-0">
              <Check className="h-5 w-5 text-success" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-foreground truncate">{uploadedFile.name}</p>
              <p className="text-xs text-muted-foreground">
                {formatFileSize(uploadedFile.size)} • Uploaded {new Date(uploadedFile.uploadedAt).toLocaleDateString()}
              </p>
            </div>
            <button
              onClick={handleRemove}
              className="flex-shrink-0 p-1 hover:bg-destructive/20 rounded transition"
              title="Remove file"
            >
              <X className="h-4 w-4 text-destructive" />
            </button>
          </div>
        </div>
      ) : (
        // Upload Area
        <div
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          className={`relative p-8 border-2 border-dashed rounded-lg transition cursor-pointer ${
            isDragActive
              ? "border-primary bg-primary/5"
              : "border-border hover:border-primary/50 hover:bg-muted/30"
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept={acceptedFormatString}
            onChange={handleFileChange}
            className="absolute inset-0 opacity-0 cursor-pointer"
          />

          <div className="text-center space-y-2">
            <div className="flex justify-center">
              <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
                <Upload className="h-6 w-6 text-primary" />
              </div>
            </div>

            <div>
              <p className="text-sm font-semibold text-foreground">
                Drag and drop your bank statement
              </p>
              <p className="text-xs text-muted-foreground">
                or click to browse files
              </p>
            </div>

            <p className="text-xs text-muted-foreground pt-2">
              Supported formats: {acceptedFormatDisplay} • Max size: {maxSizeInMB}MB
            </p>
          </div>
        </div>
      )}

      {error && (
        <div className="p-3 bg-destructive/5 border border-destructive/30 rounded-lg">
          <p className="text-xs text-destructive font-medium">{error}</p>
        </div>
      )}
    </div>
  );
}
