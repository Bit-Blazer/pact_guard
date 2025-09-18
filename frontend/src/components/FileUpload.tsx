import React, { useCallback } from 'react';
import pdfToText from 'react-pdftotext';

interface FileUploadProps {
  onFileUpload: (content: string, fileName: string) => void;
  isLoading: boolean;
  error: string;
}

const FileUpload: React.FC<FileUploadProps> = ({ onFileUpload, isLoading, error }) => {
  const handleFileChange = useCallback(async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      let content: string;
      
      if (file.type === 'application/pdf') {
        // Extract text from PDF
        content = await pdfToText(file);
      } else if (file.type === 'text/plain') {
        // Read text file
        content = await file.text();
      } else {
        throw new Error('Unsupported file type. Please upload a PDF or text file.');
      }

      onFileUpload(content, file.name);
    } catch (err) {
      console.error('Error reading file:', err);
      // Handle error through parent component
    }

    // Clear the input
    event.target.value = '';
  }, [onFileUpload]);

  return (
    <div className="bg-white rounded-lg shadow-lg p-8">
      <h2 className="text-2xl font-semibold text-gray-800 mb-6 text-center">
        Upload Legal Document
      </h2>
      
      <div className="border-2 border-dashed border-gray-300 rounded-lg p-12 text-center hover:border-blue-400 transition-colors">
        <input
          type="file"
          accept=".pdf,.txt"
          onChange={handleFileChange}
          className="hidden"
          id="fileInput"
          disabled={isLoading}
        />
        <label htmlFor="fileInput" className="cursor-pointer">
          <div className="flex flex-col items-center">
            {isLoading ? (
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mb-4"></div>
            ) : (
              <svg 
                className="w-16 h-16 text-gray-400 mb-4" 
                fill="none" 
                stroke="currentColor" 
                viewBox="0 0 24 24"
              >
                <path 
                  strokeLinecap="round" 
                  strokeLinejoin="round" 
                  strokeWidth={1.5} 
                  d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" 
                />
              </svg>
            )}
            
            <p className="text-xl font-medium text-gray-600 mb-2">
              {isLoading ? 'Processing Document...' : 'Click to Upload Document'}
            </p>
            
            <p className="text-sm text-gray-500 mb-4">
              Supports PDF and text files
            </p>
            
            {!isLoading && (
              <div className="text-xs text-gray-400">
                <p>• Contract agreements</p>
                <p>• Legal documents</p>
                <p>• Terms of service</p>
              </div>
            )}
          </div>
        </label>
      </div>

      {error && (
        <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg">
          <div className="flex">
            <svg className="h-5 w-5 text-red-400 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
            <p className="text-red-800 text-sm">{error}</p>
          </div>
        </div>
      )}

      {isLoading && (
        <div className="mt-6 flex items-center justify-center text-blue-600">
          <div className="animate-pulse">
            <p className="text-sm font-medium">
              Analyzing document with AI...
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default FileUpload;