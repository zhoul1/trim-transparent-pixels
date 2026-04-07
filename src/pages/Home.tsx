import { useState, useEffect, useCallback } from "react";
import { Dropzone } from "@/components/Dropzone";
import { ImageCard } from "@/components/ImageCard";
import type { ProcessedFile } from "@/types";
import { trimImage } from "@/utils/trimImage";
import { downloadZip } from "@/utils/zip";
import { nanoid } from "nanoid";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Trash2, PackageOpen, LayoutGrid, RotateCw } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip";

export default function Home() {
  const [files, setFiles] = useState<ProcessedFile[]>([]);
  // Removed isProcessingQueue state as it caused deadlocks
  
  // Alpha threshold: 0-255. Default 10.
  const [threshold, setThreshold] = useState([10]);
  const [debouncedThreshold, setDebouncedThreshold] = useState(10);

  // Debounce threshold change
  useEffect(() => {
    const timer = setTimeout(() => {
        if (threshold[0] !== debouncedThreshold) {
            setDebouncedThreshold(threshold[0]);
            reprocessAll();
        }
    }, 500); 
    return () => clearTimeout(timer);
  }, [threshold, debouncedThreshold]);

  const reprocessAll = useCallback(() => {
      setFiles(prev => prev.map(f => {
          if (f.result?.url) URL.revokeObjectURL(f.result.url);
          // Reset to pending so the queue effect picks them up
          return { ...f, status: "pending", result: undefined, error: undefined };
      }));
  }, []);

  const handleFilesDropped = useCallback((newFiles: File[]) => {
    const newEntries: ProcessedFile[] = newFiles.map((file) => ({
      id: nanoid(),
      file,
      status: "pending",
      originalUrl: URL.createObjectURL(file),
    }));

    setFiles((prev) => [...prev, ...newEntries]);
    toast.success(`Added ${newEntries.length} images`);
  }, []);

  const handleRemove = useCallback((id: string) => {
    setFiles((prev) => {
      const target = prev.find((f) => f.id === id);
      if (target?.originalUrl) URL.revokeObjectURL(target.originalUrl);
      if (target?.result?.url) URL.revokeObjectURL(target.result.url);
      return prev.filter((f) => f.id !== id);
    });
  }, []);

  const handleClearAll = useCallback(() => {
    files.forEach((f) => {
      if (f.originalUrl) URL.revokeObjectURL(f.originalUrl);
      if (f.result?.url) URL.revokeObjectURL(f.result.url);
    });
    setFiles([]);
    toast.success("All cleared");
  }, [files]);

  // Simplified Processing Queue Effect
  // Driven purely by file status to avoid state deadlocks
  useEffect(() => {
    const processNext = async () => {
      // 1. Check if anything is currently processing
      const isProcessing = files.some(f => f.status === "processing");
      if (isProcessing) return; // Busy, wait for it to finish

      // 2. Find next pending file
      const nextFileIndex = files.findIndex(f => f.status === "pending");
      if (nextFileIndex === -1) return; // Queue empty

      const currentFile = files[nextFileIndex];

      // 3. Mark as processing IMMEDIATELY to block other effects
      setFiles(prev => 
         prev.map((f, i) => i === nextFileIndex ? { ...f, status: "processing" } : f)
      );

      try {
        // Yield briefly to allow UI to show loading state
        await new Promise(resolve => setTimeout(resolve, 20));

        const result = await trimImage(currentFile.file, debouncedThreshold);

        // 4. Mark as done - this will trigger effect again to pick up next file
        setFiles(prev =>
          prev.map(f =>
            f.id === currentFile.id ? { ...f, status: "done", result } : f
          )
        );
      } catch (error) {
        console.error("Processing error:", error);
        setFiles(prev =>
          prev.map(f =>
            f.id === currentFile.id ? { ...f, status: "error", error: String(error) } : f
          )
        );
        toast.error(`Failed to process ${currentFile.file.name}`);
      }
    };

    processNext();
  }, [files, debouncedThreshold]); // Dependency on files ensures loop continues

  const handleDownloadAll = async () => {
    const doneFiles = files.filter((f) => f.status === "done" && f.result);
    if (doneFiles.length === 0) return;

    const toastId = toast.loading("Zipping files...");
    
    try {
      const filesToZip = doneFiles.map((f) => ({
        name: f.file.name,
        blob: f.result!.blob,
      }));
      
      await downloadZip(filesToZip, "trimmed_images.zip");
      toast.success("Download started", { id: toastId });
    } catch (e) {
      toast.error("Zip generation failed", { id: toastId });
    }
  };

  const doneCount = files.filter((f) => f.status === "done").length;
  const totalCount = files.length;
  const progress = totalCount === 0 ? 0 : (doneCount / totalCount) * 100;

  return (
    <div className="min-h-screen bg-background text-foreground font-sans">
      <div className="max-w-5xl mx-auto p-6 md:p-12 space-y-8">
        
        {/* Header */}
        <header className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight font-mono">
              Trim<span className="text-muted-foreground">Transparent</span>
            </h1>
            <p className="text-muted-foreground mt-1 text-lg">
              Auto-crop transparency from your images efficiently.
            </p>
          </div>
          
          <div className="flex flex-col items-end gap-2 w-full md:w-auto">
             {/* Threshold Control */}
             <div className="flex items-center gap-4 bg-card border border-border p-3 rounded-lg shadow-sm w-full md:w-64">
                <span className="text-xs font-semibold whitespace-nowrap">Tolerance: {threshold[0]}</span>
                <Slider 
                    value={threshold} 
                    onValueChange={setThreshold} 
                    max={100} 
                    step={1} 
                    className="flex-1"
                />
                <TooltipProvider>
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <div className="cursor-help text-muted-foreground">
                                <span className="sr-only">Info</span>
                                <div className="w-4 h-4 rounded-full border border-current text-[10px] flex items-center justify-center">?</div>
                            </div>
                        </TooltipTrigger>
                        <TooltipContent>
                            <p className="max-w-xs text-xs">
                                Adjust sensitivity (0-100). Higher values cut more "almost transparent" pixels. Useful for noisy edges.
                            </p>
                        </TooltipContent>
                    </Tooltip>
                </TooltipProvider>
             </div>
          </div>
        </header>

        {/* Upload Section */}
        <section>
          <Dropzone onFilesDropped={handleFilesDropped} />
        </section>

        {/* Toolbar */}
        {files.length > 0 && (
          <section className="bg-card border border-border rounded-lg p-4 flex flex-col sm:flex-row items-center justify-between gap-4 sticky top-4 z-30 shadow-sm backdrop-blur-md bg-opacity-90">
            <div className="flex items-center gap-4 w-full sm:w-auto">
              <div className="flex flex-col">
                <span className="text-xs text-muted-foreground font-mono uppercase">Progress</span>
                <span className="font-bold font-mono">
                  {doneCount} / {totalCount}
                </span>
              </div>
              <div className="h-8 w-px bg-border mx-2 hidden sm:block" />
              <div className="w-full sm:w-32 h-2 bg-secondary rounded-full overflow-hidden">
                <div 
                  className="h-full bg-primary transition-all duration-300 ease-out"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
              <Button 
                variant="outline"
                size="sm"
                onClick={reprocessAll}
                disabled={files.length === 0 || files.some(f => f.status === 'processing')}
                title="Reprocess all images"
              >
                <RotateCw className={cn("w-4 h-4 mr-2", files.some(f => f.status === 'processing') && "animate-spin")} />
                Reprocess
              </Button>
              <Button 
                variant="ghost" 
                size="sm"
                onClick={handleClearAll}
                className="text-muted-foreground hover:text-destructive"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Clear
              </Button>
              <Button 
                onClick={handleDownloadAll}
                disabled={doneCount === 0}
                className="bg-primary text-primary-foreground hover:bg-primary/90"
              >
                <PackageOpen className="w-4 h-4 mr-2" />
                Download ZIP
              </Button>
            </div>
          </section>
        )}

        {/* Grid List */}
        <section>
            {files.length === 0 ? (
                <div className="text-center py-20 text-muted-foreground">
                    <LayoutGrid className="w-16 h-16 mx-auto mb-4 stroke-1 opacity-50" />
                    <p>No images uploaded yet</p>
                </div>
            ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                    {files.map((file) => (
                        <ImageCard 
                            key={file.id} 
                            item={file} 
                            onRemove={handleRemove} 
                        />
                    ))}
                </div>
            )}
        </section>

      </div>
    </div>
  );
}
