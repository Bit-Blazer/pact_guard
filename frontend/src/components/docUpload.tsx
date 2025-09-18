import pdfToText from "react-pdftotext";
import * as React from "react";

interface AnalysisResult {
  summary: string;
  keyTerms: string[];
  riskLevel: 'low' | 'medium' | 'high';
  recommendations: string[];
}

function DocUpload() {
  const [isLoading, setIsLoading] = React.useState(false);
  const [extractedText, setExtractedText] = React.useState<string>("");
  const [analysis, setAnalysis] = React.useState<AnalysisResult | null>(null);
  const [error, setError] = React.useState<string>("");

  async function extractText(event: React.ChangeEvent<HTMLInputElement>): Promise<void> {
    if (event.target.files && event.target.files[0]) {
      const file: File = event.target.files[0];
      setIsLoading(true);
      setError("");
      setAnalysis(null);
      
      try {
        console.log("Starting text extraction...");
        const text = await pdfToText(file);
        setExtractedText(text);
        
        // Send to backend for analysis
        await analyzeDocument(text);
        
      } catch (error) {
        console.error("Failed to extract text from pdf:", error);
        setError("Failed to extract text from PDF. Please try again.");
      } finally {
        setIsLoading(false);
      }
    }
  }

  async function analyzeDocument(text: string): Promise<void> {
    try {
      const response = await fetch('http://localhost:8000/api/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result: AnalysisResult = await response.json();
      setAnalysis(result);
    } catch (error) {
      console.error("Failed to analyze document:", error);
      setError("Failed to analyze document. Please ensure the backend is running.");
    }
  }

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'high': return 'text-red-600 bg-red-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      case 'low': return 'text-green-600 bg-green-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
      <h2 className="text-2xl font-semibold text-gray-800 mb-6">Document Upload & Analysis</h2>
      
      <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-400 transition-colors">
        <input
          type="file"
          accept="application/pdf"
          onChange={extractText}
          className="hidden"
          id="fileInput"
          disabled={isLoading}
        />
        <label htmlFor="fileInput" className="cursor-pointer">
          <div className="flex flex-col items-center">
            <svg className="w-12 h-12 text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
            <p className="text-lg font-medium text-gray-600 mb-2">
              {isLoading ? "Processing..." : "Click to upload PDF document"}
            </p>
            <p className="text-sm text-gray-500">
              Upload legal documents for AI-powered analysis
            </p>
          </div>
        </label>
      </div>

      {error && (
        <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-md">
          <p className="text-red-800">{error}</p>
        </div>
      )}

      {isLoading && (
        <div className="mt-4 flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
          <span className="ml-2 text-gray-600">Analyzing document...</span>
        </div>
      )}

      {analysis && (
        <div className="mt-6 space-y-6">
          <div className="bg-gray-50 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-3">Document Summary</h3>
            <p className="text-gray-700 leading-relaxed">{analysis.summary}</p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-blue-50 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-3">Key Terms</h3>
              <div className="flex flex-wrap gap-2">
                {analysis.keyTerms.map((term, index) => (
                  <span key={index} className="px-3 py-1 bg-blue-200 text-blue-800 rounded-full text-sm">
                    {term}
                  </span>
                ))}
              </div>
            </div>

            <div className="bg-gray-50 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-3">Risk Assessment</h3>
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${getRiskColor(analysis.riskLevel)}`}>
                {analysis.riskLevel.toUpperCase()} RISK
              </span>
            </div>
          </div>

          <div className="bg-green-50 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-3">Recommendations</h3>
            <ul className="space-y-2">
              {analysis.recommendations.map((rec, index) => (
                <li key={index} className="flex items-start">
                  <span className="text-green-500 mr-2">•</span>
                  <span className="text-gray-700">{rec}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}

export default DocUpload;
