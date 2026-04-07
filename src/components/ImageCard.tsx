import type { ProcessedFile } from "@/types";
import { Download, X, Loader2, ArrowRight, Eye, MousePointerClick } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { downloadSingleFile } from "@/utils/zip";
import { cn } from "@/lib/utils";
import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

interface ImageCardProps {
  item: ProcessedFile;
  onRemove: (id: string) => void;
}

export function ImageCard({ item, onRemove }: ImageCardProps) {
  const [isHovering, setIsHovering] = useState(false);
  const [showComparison, setShowComparison] = useState(false);

  const handleDownload = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (item.status === "done" && item.result) {
      downloadSingleFile(item.result.blob, item.file.name);
    }
  };

  const isDone = item.status === "done" && item.result;
  
  const cropStyle = isDone && item.result ? {
    left: `${(item.result.x / item.result.originalWidth) * 100}%`,
    top: `${(item.result.y / item.result.originalHeight) * 100}%`,
    width: `${(item.result.width / item.result.originalWidth) * 100}%`,
    height: `${(item.result.height / item.result.originalHeight) * 100}%`,
  } : {};

  // Calculate aspect ratio for the wrapper
  const wrapperStyle = isDone && item.result ? {
      aspectRatio: `${item.result.originalWidth} / ${item.result.originalHeight}`
  } : {};

  return (
    <>
      <Card 
        className="group relative overflow-hidden border border-border bg-card transition-all hover:shadow-md hover:border-primary/50"
        onMouseEnter={() => setIsHovering(true)}
        onMouseLeave={() => setIsHovering(false)}
      >
        <button
          onClick={(e) => { e.stopPropagation(); onRemove(item.id); }}
          className="absolute top-2 right-2 z-20 p-1 rounded-full bg-background/80 hover:bg-destructive hover:text-destructive-foreground transition-colors opacity-0 group-hover:opacity-100 shadow-sm"
        >
          <X className="w-4 h-4" />
        </button>

        <Dialog open={showComparison} onOpenChange={setShowComparison}>
          <DialogTrigger asChild>
            <div 
              className="relative aspect-square w-full bg-checkerboard overflow-hidden border-b border-border cursor-pointer"
            >
              {item.status === "processing" && (
                <div className="absolute inset-0 z-10 flex items-center justify-center bg-background/50 backdrop-blur-sm">
                  <Loader2 className="w-8 h-8 animate-spin text-primary" />
                </div>
              )}
              
              {item.status === "error" && (
                <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-destructive/10 text-destructive p-4 text-center">
                  <span className="font-semibold text-sm">Processing Failed</span>
                </div>
              )}

              <div className="absolute inset-0 flex items-center justify-center p-4">
                  {/* Result Image (Default View) */}
                  <img
                    src={isDone ? item.result!.url : item.originalUrl}
                    alt={item.file.name}
                    className={cn(
                      "max-w-full max-h-full w-auto h-auto shadow-sm transition-opacity duration-200 block",
                      isDone && isHovering ? "opacity-0" : "opacity-100"
                    )}
                  />

                  {/* Original Image Overlay (for Hover Comparison) */}
                  {isDone && (
                    <div 
                      className={cn(
                        "absolute inset-0 flex items-center justify-center pointer-events-none transition-opacity duration-200",
                         isHovering ? "opacity-100" : "opacity-0"
                      )}
                    >
                      {/* 
                          Wrapper div that strictly follows aspect ratio.
                          max-width/height: 100% ensures it fits within the parent (inset-0 p-4).
                          aspect-ratio ensures strict proportions.
                          w-full / h-full is NOT used to avoid stretching.
                      */}
                      <div 
                        className="relative max-w-full max-h-full w-auto h-auto shadow-sm"
                        style={wrapperStyle}
                      >
                        <img 
                          src={item.originalUrl} 
                          className="w-full h-full object-fill opacity-50 grayscale block"
                          alt="Original"
                        />
                        {/* Red Crop Box */}
                        <div 
                           className="absolute border-2 border-red-500 bg-red-500/10 shadow-[0_0_0_9999px_rgba(0,0,0,0.5)]"
                           style={cropStyle}
                        />
                      </div>
                      
                      <div className="absolute bottom-2 left-1/2 -translate-x-1/2 bg-black/70 text-white text-[10px] px-2 py-1 rounded-full whitespace-nowrap z-20">
                         Comparison View
                      </div>
                    </div>
                  )}
              </div>
              
              <div className="absolute bottom-2 left-2 px-2 py-0.5 rounded text-xs font-mono bg-background/90 border border-border shadow-sm flex items-center gap-1 z-10">
                  {isDone ? (
                    <>
                      <Eye className="w-3 h-3 text-primary" />
                      <span>TRIMMED</span>
                    </>
                  ) : (
                    <span>{item.status.toUpperCase()}</span>
                  )}
              </div>
              
              {isDone && (
                 <div className="absolute top-2 left-2 px-2 py-1 bg-black/50 text-white text-[10px] rounded opacity-0 group-hover:opacity-100 transition-opacity">
                    Click to enlarge
                 </div>
              )}
            </div>
          </DialogTrigger>
          
          <DialogContent className="max-w-4xl w-[90vw] h-[80vh] flex flex-col">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                 <span>{item.file.name}</span>
                 {isDone && (
                    <span className="text-sm font-normal text-muted-foreground font-mono">
                       ({item.result!.width}x{item.result!.height})
                    </span>
                 )}
              </DialogTitle>
            </DialogHeader>
            <div className="flex-1 min-h-0 bg-checkerboard rounded-lg border border-border relative overflow-hidden flex items-center justify-center p-8">
               {isDone ? (
                  <div className="relative w-full h-full flex items-center justify-center">
                     <ComparisonView item={item} />
                  </div>
               ) : (
                  <img 
                    src={item.originalUrl} 
                    className="max-w-full max-h-full w-auto h-auto block"
                  />
               )}
            </div>
          </DialogContent>
        </Dialog>

        <div className="p-3 space-y-2">
          <div className="truncate font-medium text-sm text-foreground" title={item.file.name}>
            {item.file.name}
          </div>

          <div className="flex items-center justify-between text-xs font-mono text-muted-foreground bg-secondary/50 p-2 rounded">
              {isDone ? (
                  <>
                      <span className="line-through opacity-70">{item.result!.originalWidth}x{item.result!.originalHeight}</span>
                      <ArrowRight className="w-3 h-3 mx-1 text-muted-foreground" />
                      <span className="text-primary font-bold">{item.result!.width}x{item.result!.height}</span>
                  </>
              ) : (
                 <span>Waiting...</span> 
              )}
          </div>

          <Button 
              variant={isDone ? "default" : "secondary"}
              size="sm" 
              className="w-full h-8 text-xs gap-2"
              disabled={!isDone}
              onClick={handleDownload}
          >
              <Download className="w-3 h-3" />
              Download
          </Button>
        </div>
      </Card>
    </>
  );
}

function ComparisonView({ item }: { item: ProcessedFile }) {
   const [mode, setMode] = useState<"result" | "original" | "overlay">("overlay");

   if (!item.result) return null;

   const cropStyle = {
    left: `${(item.result.x / item.result.originalWidth) * 100}%`,
    top: `${(item.result.y / item.result.originalHeight) * 100}%`,
    width: `${(item.result.width / item.result.originalWidth) * 100}%`,
    height: `${(item.result.height / item.result.originalHeight) * 100}%`,
  };
  
  const wrapperStyle = {
      aspectRatio: `${item.result.originalWidth} / ${item.result.originalHeight}`
  };

   return (
      <div className="w-full h-full flex flex-col gap-4">
         <div className="flex justify-center gap-2 z-10">
            <Button 
               size="sm" 
               variant={mode === "result" ? "default" : "outline"} 
               onClick={() => setMode("result")}
            >
               Result
            </Button>
            <Button 
               size="sm" 
               variant={mode === "original" ? "default" : "outline"} 
               onClick={() => setMode("original")}
            >
               Original
            </Button>
            <Button 
               size="sm" 
               variant={mode === "overlay" ? "default" : "outline"} 
               onClick={() => setMode("overlay")}
            >
               Overlay
            </Button>
         </div>
         
         <div className="flex-1 relative flex items-center justify-center min-h-0">
            {mode === "result" && (
               <img src={item.result.url} className="max-w-full max-h-full w-auto h-auto object-contain" />
            )}
            
            {mode === "original" && (
               <img src={item.originalUrl} className="max-w-full max-h-full w-auto h-auto object-contain" />
            )}
            
            {mode === "overlay" && (
               <div className="relative w-full h-full flex items-center justify-center">
                  <div 
                    className="relative max-w-full max-h-full w-auto h-auto"
                    style={wrapperStyle}
                  >
                      <img src={item.originalUrl} className="w-full h-full object-fill opacity-50 block" />
                      <div 
                         className="absolute border-2 border-red-500 bg-transparent shadow-[0_0_0_9999px_rgba(0,0,0,0.5)]"
                         style={cropStyle}
                      >
                      </div>
                  </div>
               </div>
            )}
         </div>
      </div>
   )
}
