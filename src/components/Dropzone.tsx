import { useState, useRef } from "react";
import { Upload, Image as ImageIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface DropzoneProps {
  onFilesDropped: (files: File[]) => void;
  className?: string;
  isProcessing?: boolean;
}

export function Dropzone({ onFilesDropped, className, isProcessing }: DropzoneProps) {
  const [isDragActive, setIsDragActive] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isProcessing) {
      setIsDragActive(true);
    }
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);

    if (isProcessing) return;

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const files = Array.from(e.dataTransfer.files).filter((file) =>
        file.type.startsWith("image/")
      );
      if (files.length > 0) {
        onFilesDropped(files);
      }
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const files = Array.from(e.target.files).filter((file) =>
        file.type.startsWith("image/")
      );
      if (files.length > 0) {
        onFilesDropped(files);
      }
    }
    // Reset input value to allow selecting the same file again
    if (inputRef.current) {
      inputRef.current.value = "";
    }
  };

  const handleClick = () => {
    if (!isProcessing && inputRef.current) {
      inputRef.current.click();
    }
  };

  return (
    <div
      onClick={handleClick}
      onDragOver={handleDragOver}
      onDragEnter={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={cn(
        "relative group cursor-pointer flex flex-col items-center justify-center w-full h-64 rounded-xl border-2 border-dashed transition-all duration-300 ease-in-out overflow-hidden",
        isDragActive
          ? "border-primary bg-primary/5 scale-[1.01]"
          : "border-border bg-card hover:bg-muted/50 hover:border-primary/50",
        isProcessing && "opacity-50 cursor-not-allowed",
        className
      )}
    >
      <input
        ref={inputRef}
        type="file"
        multiple
        accept="image/png,image/jpeg,image/webp"
        className="hidden"
        disabled={isProcessing}
        onChange={handleChange}
      />

      <div className="flex flex-col items-center gap-4 text-center p-6 z-10 transition-transform duration-300 group-hover:scale-105">
        <div className="relative">
          <div className={cn(
            "absolute inset-0 bg-primary/20 blur-xl rounded-full transition-opacity duration-500",
            isDragActive ? "opacity-100" : "opacity-0 group-hover:opacity-50"
          )} />
          <div className="relative bg-background p-4 rounded-full shadow-sm border border-border">
            {isDragActive ? (
              <Upload className="w-8 h-8 text-primary animate-bounce" />
            ) : (
              <ImageIcon className="w-8 h-8 text-muted-foreground group-hover:text-primary transition-colors" />
            )}
          </div>
        </div>
        
        <div className="space-y-1">
          <h3 className="text-lg font-semibold text-foreground">
            {isDragActive ? "Drop files here" : "Upload Images"}
          </h3>
          <p className="text-sm text-muted-foreground max-w-xs">
            Drag & drop PNG, JPG, WEBP files here, or click to select
          </p>
        </div>
      </div>

      {/* Grid pattern overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#8882_1px,transparent_1px),linear-gradient(to_bottom,#8882_1px,transparent_1px)] bg-[size:14px_24px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none" />
    </div>
  );
}
