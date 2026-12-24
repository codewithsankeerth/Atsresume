export type UploadedFile = File & { __kind?: 'pdf' | 'image' };

export function isImageFile(file: File): boolean {
  return file.type.startsWith('image/');
}

export function isPdfFile(file: File): boolean {
  return file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
}

export function extractTextFromImage(file: File): Promise<string> {
  return import('tesseract.js').then(async (Tesseract) => {
    const result = await Tesseract.recognize(file, 'eng');
    return result.data.text;
  });
}
