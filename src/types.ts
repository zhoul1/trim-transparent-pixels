import type { TrimResult } from "@/utils/trimImage";

export interface ProcessedFile {
  id: string;
  file: File;
  status: "pending" | "processing" | "done" | "error";
  result?: TrimResult;
  error?: string;
  originalUrl: string;
}
