import { useCallback, useEffect, useState } from 'react';
import { Upload, FileText, X, Check, Image as ImageIcon, AlertCircle } from 'lucide-react';
import type { AnalysisStatus } from '../types';
import { isImageFile, isPdfFile } from '../utils/fileParsing';

interface ResumeUploaderProps {
  status: AnalysisStatus;
  onFileSelect: (file: File) => void;
  fileName?: string;
  fileType?: 'pdf' | 'image';
  rejectionReason?: string;
}

export function ResumeUploader({ status, onFileSelect, fileName, fileType, rejectionReason }: ResumeUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [rejected, setRejected] = useState<string | null>(null);

  useEffect(() => {
    if (rejectionReason) setRejected(rejectionReason);
  }, [rejectionReason]);

  const acceptFile = useCallback(
    (file: File) => {
      if (isPdfFile(file) || isImageFile(file)) {
        setRejected(null);
        setSelectedFile(file);
        onFileSelect(file);
      } else {
        setRejected('Unsupported file type. Please upload a PDF or an image (JPG, PNG).');
      }
    },
    [onFileSelect],
  );

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDragIn = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragOut = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);

      const files = e.dataTransfer.files;
      if (files && files.length > 0) {
        acceptFile(files[0]);
      }
    },
    [acceptFile]
  );

  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files;
      if (files && files.length > 0) {
        acceptFile(files[0]);
      }
    },
    [acceptFile]
  );

  const isProcessing = status === 'uploading' || status === 'parsing' || status === 'analyzing';
  const showImageIcon = fileType === 'image' || (selectedFile && isImageFile(selectedFile));

  return (
    <div
      className={`upload-zone p-12 text-center cursor-pointer transition-all duration-500 ${
        isDragging ? 'border-primary-500 bg-primary-50 scale-[1.02] border-solid' : ''
      } ${isProcessing ? 'pointer-events-none' : ''}`}
      onDragEnter={handleDragIn}
      onDragLeave={handleDragOut}
      onDragOver={handleDrag}
      onDrop={handleDrop}
      onClick={() => document.getElementById('file-input')?.click()}
    >
      <input
        id="file-input"
        type="file"
        accept=".pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/*"
        onChange={handleFileInput}
        className="hidden"
      />

      {isDragging && (
        <div className="absolute inset-0 bg-gradient-to-br from-primary-500/10 to-accent-500/10 rounded-2xl animate-scale-in" />
      )}

      {isProcessing && (
        <div className="scanning-line top-0" />
      )}

      <div className="relative z-10">
        {status === 'idle' && !selectedFile && (
          <div className="animate-fade-in">
            <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-primary-100 to-accent-100 flex items-center justify-center">
              <Upload className="w-8 h-8 text-primary-500 animate-bounce-slow" />
            </div>
            <h3 className="text-xl font-semibold text-gray-800 mb-2">
              Upload Your Resume
            </h3>
            <p className="text-gray-500 mb-4">
              Drag and drop your resume here, or click to browse
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2 mb-4">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-primary-50 text-primary-700 border border-primary-100">
                <FileText className="w-3.5 h-3.5" />
                PDF
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-accent-50 text-accent-700 border border-accent-100">
                <ImageIcon className="w-3.5 h-3.5" />
                JPG / PNG
              </span>
            </div>
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-primary-500 to-accent-500 text-white rounded-lg font-medium hover:shadow-lg hover:shadow-primary-500/25 transition-all duration-300">
              <Upload className="w-4 h-4" />
              Select File
            </div>
            <p className="text-xs text-gray-400 mt-3">
              Photo of a resume? No problem — we'll read the text from the image.
            </p>
          </div>
        )}

        {(selectedFile || fileName) && (
          <div className="animate-scale-in">
            <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-primary-100 to-accent-100 flex items-center justify-center">
              {status === 'completed' ? (
                <Check className="w-8 h-8 text-accent-500" />
              ) : (
                <div className="relative">
                  {showImageIcon ? (
                    <ImageIcon className="w-8 h-8 text-primary-500" />
                  ) : (
                    <FileText className="w-8 h-8 text-primary-500" />
                  )}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
                  </div>
                </div>
              )}
            </div>
            <h3 className="text-xl font-semibold text-gray-800 mb-2">
              {getStatusLabel(status, showImageIcon ? 'image' : 'pdf')}
            </h3>
            <p className="text-gray-500 mb-2 flex items-center justify-center gap-2">
              {showImageIcon ? (
                <ImageIcon className="w-4 h-4" />
              ) : (
                <FileText className="w-4 h-4" />
              )}
              {selectedFile?.name || fileName}
            </p>
            {isProcessing && (
              <div className="mt-4 max-w-xs mx-auto">
                <div className="progress-bar">
                  <div
                    className="progress-bar-fill bg-gradient-to-r from-primary-500 to-accent-500"
                    style={{ width: `${getProgressWidth(status)}%` }}
                  />
                </div>
                <div className="mt-2 flex justify-between text-xs text-gray-400">
                  <span>Reading</span>
                  <span>Analyzing</span>
                  <span>Complete</span>
                </div>
              </div>
            )}
          </div>
        )}

        {status === 'error' && (
          <div className="animate-shake">
            <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-red-100 flex items-center justify-center">
              <X className="w-8 h-8 text-red-500" />
            </div>
            <h3 className="text-xl font-semibold text-red-600 mb-2">
              {rejected ? 'Not a Resume' : 'Analysis Failed'}
            </h3>
            <p className="text-gray-500">
              {rejected ?? 'Please try uploading your resume again'}
            </p>
          </div>
        )}

        {rejected && (
          <div className="mt-6 flex items-center justify-center gap-2 text-sm text-red-500 animate-fade-in">
            <AlertCircle className="w-4 h-4" />
            {rejected}
          </div>
        )}
      </div>
    </div>
  );
}

function getStatusLabel(status: AnalysisStatus, kind: 'pdf' | 'image'): string {
  switch (status) {
    case 'uploading':
      return 'Uploading Resume...';
    case 'parsing':
      return kind === 'image' ? 'Reading text from image...' : 'Parsing PDF...';
    case 'analyzing':
      return 'AI Analysis in Progress...';
    case 'completed':
      return 'Analysis Complete!';
    case 'error':
      return 'Error';
    default:
      return 'Ready to Upload';
  }
}

function getProgressWidth(status: AnalysisStatus): number {
  switch (status) {
    case 'uploading':
      return 15;
    case 'parsing':
      return 40;
    case 'analyzing':
      return 70;
    case 'completed':
      return 100;
    default:
      return 0;
  }
}
