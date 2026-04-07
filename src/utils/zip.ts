import JSZip from "jszip";
import { saveAs } from "file-saver";

export interface FileToZip {
  name: string;
  blob: Blob;
}

export async function downloadZip(files: FileToZip[], zipName: string = "images.zip") {
  const zip = new JSZip();

  files.forEach((file) => {
    zip.file(file.name, file.blob);
  });

  const content = await zip.generateAsync({ type: "blob" });
  saveAs(content, zipName);
}

export function downloadSingleFile(blob: Blob, name: string) {
  saveAs(blob, name);
}
