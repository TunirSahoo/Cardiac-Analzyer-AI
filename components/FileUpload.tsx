import React, { useState, useCallback } from 'react';
import { UploadCloudIcon, WaveformIcon } from './icons';

interface FileUploadProps {
  onFileUpload: (file: File) => void;
  isLoading: boolean;
  selectedFile: File | null;
  onRemoveFile: () => void;
}

const FileUpload: React.FC<FileUploadProps> = ({ onFileUpload, isLoading, selectedFile, onRemoveFile }) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onFileUpload(e.target.files[0]);
    }
  };

  const handleDragEnter = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isLoading) setIsDragging(true);
  }, [isLoading]);

  const handleDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (!isLoading && e.dataTransfer.files && e.dataTransfer.files[0]) {
      onFileUpload(e.dataTransfer.files[0]);
    }
  }, [isLoading, onFileUpload]);

  if (selectedFile) {
    return (
        <div className="text-center transition-all duration-300">
            <div className="bg-white rounded-xl p-4 flex items-center justify-between border border-slate-200 shadow-sm">
                <div className="flex items-center min-w-0 gap-3">
                    <div className="flex-shrink-0 bg-teal-100 text-teal-600 rounded-full p-2.5">
                        <WaveformIcon className="w-5 h-5" />
                    </div>
                    <div className="ml-1 text-left min-w-0">
                        <p className="text-sm font-medium text-slate-900 truncate">{selectedFile.name}</p>
                        <p className="text-xs text-slate-500">{(selectedFile.size / 1024).toFixed(2)} KB</p>
                    </div>
                </div>
                <button
                    onClick={onRemoveFile}
                    disabled={isLoading}
                    className="ml-4 flex-shrink-0 text-sm font-medium text-slate-600 hover:text-slate-900 disabled:opacity-50 transition-colors"
                    aria-label="Remove file"
                >
                    Change
                </button>
            </div>
            {isLoading && 
              <p className="mt-4 text-sm text-slate-600 animate-pulse">
                Please wait while our AI analyzes your file... This may take a moment.
              </p>
            }
        </div>
    );
  }

  return (
    <div
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        className={`relative flex flex-col items-center justify-center w-full p-6 border-2 border-dashed rounded-xl transition-colors duration-200 cursor-pointer ${
        isDragging ? 'border-teal-500 bg-teal-50' : 'border-slate-300 bg-white hover:border-slate-400 hover:bg-slate-50'
        }`}
    >
        <input
            type="file"
            id="file-upload"
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            accept="audio/*"
            onChange={handleFileChange}
            disabled={isLoading}
        />
        <div className="text-center pointer-events-none">
            <div className="flex items-center justify-center w-12 h-12 mx-auto bg-slate-100 rounded-full">
                <UploadCloudIcon className="w-6 h-6 text-slate-500"/>
            </div>
            <p className="mt-3 text-sm font-semibold text-slate-700">
                <span className="font-semibold text-teal-600">Click to upload</span> or drag and drop
            </p>
            <p className="mt-1 text-xs text-slate-500">Supports MP3, WAV, M4A, etc.</p>
        </div>
    </div>
  );
};

export default FileUpload;