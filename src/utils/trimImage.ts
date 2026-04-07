
/**
 * Trims transparent pixels from an image file.
 * Returns the cropped Blob, original dimensions, new dimensions, and crop coordinates.
 * @param file The image file to trim
 * @param threshold Alpha threshold (0-255). Pixels with alpha <= threshold are considered transparent. Default 0.
 */
export interface TrimResult {
  blob: Blob;
  originalWidth: number;
  originalHeight: number;
  width: number;
  height: number;
  x: number;
  y: number;
  url: string; // Object URL for preview
}

export async function trimImage(file: File, threshold: number = 0): Promise<TrimResult> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        try {
          const canvas = document.createElement("canvas");
          canvas.width = img.width;
          canvas.height = img.height;
          const ctx = canvas.getContext("2d");
          if (!ctx) {
            reject(new Error("Could not get canvas context"));
            return;
          }

          ctx.drawImage(img, 0, 0);
          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const { data, width, height } = imageData;

          let top = 0,
            bottom = height,
            left = 0,
            right = width;

          // Helper to check if a pixel is "visible"
          // index is the start index of the pixel in the data array (r, g, b, a)
          // data[index + 3] is alpha
          const isVisible = (index: number) => data[index + 3] > threshold;

          // Find top
          let found = false;
          for (top = 0; top < height; top++) {
            for (let x = 0; x < width; x++) {
              if (isVisible((top * width + x) * 4)) {
                found = true;
                break;
              }
            }
            if (found) break;
          }

          // If found is false, the image is completely transparent
          if (!found) {
             // Handle completely transparent case
             // Return 1x1 empty
            canvas.width = 1;
            canvas.height = 1;
            ctx.clearRect(0, 0, 1, 1);
            canvas.toBlob((blob) => {
              if (blob) {
                resolve({
                  blob,
                  originalWidth: width,
                  originalHeight: height,
                  width: 1,
                  height: 1,
                  x: 0,
                  y: 0,
                  url: URL.createObjectURL(blob),
                });
              } else {
                reject(new Error("Canvas to Blob failed"));
              }
            }, file.type);
            return;
          }

          // Find bottom
          found = false;
          for (bottom = height - 1; bottom >= top; bottom--) {
            for (let x = 0; x < width; x++) {
              if (isVisible((bottom * width + x) * 4)) {
                found = true;
                break;
              }
            }
            if (found) break;
          }

          // Find left
          found = false;
          for (left = 0; left < width; left++) {
            for (let y = top; y <= bottom; y++) {
              if (isVisible((y * width + left) * 4)) {
                found = true;
                break;
              }
            }
            if (found) break;
          }

          // Find right
          found = false;
          for (right = width - 1; right >= left; right--) {
            for (let y = top; y <= bottom; y++) {
              if (isVisible((y * width + right) * 4)) {
                found = true;
                break;
              }
            }
            if (found) break;
          }

          // Calculate new dimensions (inclusive indices)
          const trimmedWidth = right - left + 1;
          const trimmedHeight = bottom - top + 1;

          // Extract the trimmed image data
          const trimmedData = ctx.getImageData(left, top, trimmedWidth, trimmedHeight);

          // Create a new canvas for the trimmed image
          canvas.width = trimmedWidth;
          canvas.height = trimmedHeight;
          ctx.putImageData(trimmedData, 0, 0);

          canvas.toBlob((blob) => {
            if (blob) {
              resolve({
                blob,
                originalWidth: width,
                originalHeight: height,
                width: trimmedWidth,
                height: trimmedHeight,
                x: left,
                y: top,
                url: URL.createObjectURL(blob),
              });
            } else {
              reject(new Error("Canvas to Blob failed"));
            }
          }, file.type);
        } catch (err) {
          reject(err);
        }
      };
      img.onerror = () => reject(new Error("Failed to load image"));
      if (typeof event.target?.result === "string") {
        img.src = event.target.result;
      } else {
        reject(new Error("FileReader result is not a string"));
      }
    };
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsDataURL(file);
  });
}
