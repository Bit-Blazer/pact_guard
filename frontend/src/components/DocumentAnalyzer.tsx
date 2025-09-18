import React, { useState, useCallback } from "react";
import axios from "axios";
import FileUpload from "./FileUpload.tsx";
import ClausesList from "./ClausesList.tsx";
import ChatSidebar from "./ChatSidebar.tsx";

const API_BASE = "http://localhost:8000";

export interface Clause {
  id: string;
  type: string;
  content: string;
  position: number;
  confidence_score: number;
  risk_level?: "low" | "medium" | "high";
}

export interface ParsedDocument {
  document_id: string;
  parsed_content: string;
  metadata: Record<string, unknown>;
  status: string;
}

const DocumentAnalyzer: React.FC = () => {
  const [document, setDocument] = useState<ParsedDocument | null>(null);
  const [clauses, setClauses] = useState<Clause[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string>("");
  const [isChatOpen, setIsChatOpen] = useState(false);

  const handleFileUpload = useCallback(
    async (fileContent: string, fileName: string) => {
      setIsLoading(true);
      setError("");

      try {
        // Generate document ID based on file
        const documentId = `doc_${Date.now()}_${fileName.replace(
          /\.[^/.]+$/,
          ""
        )}`;

        // Parse document
        const parseResponse = await axios.post(`${API_BASE}/parse_doc`, {
          document_id: documentId,
          file_content: fileContent,
        });

        setDocument(parseResponse.data);

        // Get clauses
        const clausesResponse = await axios.post(`${API_BASE}/get_clauses`, {
          document_id: documentId,
        });

        // Add risk levels to clauses (mock implementation)
        const clausesWithRisk = clausesResponse.data.clauses.map(
          (clause: Clause) => ({
            ...clause,
            risk_level: determineRiskLevel(clause),
          })
        );

        setClauses(clausesWithRisk);
      } catch (err) {
        console.error("Error processing document:", err);
        setError(
          "Failed to process document. Please ensure the backend is running."
        );
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  const determineRiskLevel = (clause: Clause): "low" | "medium" | "high" => {
    const highRiskKeywords = [
      "liability",
      "termination",
      "penalty",
      "breach",
      "damages",
      "indemnify",
    ];
    const mediumRiskKeywords = [
      "payment",
      "deadline",
      "obligation",
      "responsibility",
    ];

    const content = clause.content.toLowerCase();
    const type = clause.type.toLowerCase();

    if (
      highRiskKeywords.some(
        (keyword) => content.includes(keyword) || type.includes(keyword)
      )
    ) {
      return "high";
    }
    if (
      mediumRiskKeywords.some(
        (keyword) => content.includes(keyword) || type.includes(keyword)
      )
    ) {
      return "medium";
    }
    return "low";
  };

  const handleQuery = async (query: string): Promise<string> => {
    if (!document) {
      throw new Error("No document loaded");
    }

    try {
      const response = await axios.post(`${API_BASE}/ask_query`, {
        document_id: document.document_id,
        query: query,
      });

      return response.data.answer;
    } catch (err) {
      console.error("Error querying document:", err);
      throw new Error("Failed to query document");
    }
  };

  return (
    <div className="flex gap-6 h-[calc(100vh-200px)]">
      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {!document ? (
          <div className="flex-1 flex items-center justify-center">
            <div className="w-full max-w-2xl">
              <FileUpload
                onFileUpload={handleFileUpload}
                isLoading={isLoading}
                error={error}
              />
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col overflow-hidden">
            <div className="bg-white rounded-lg shadow-lg p-6 mb-4">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h2 className="text-2xl font-semibold text-gray-800">
                    Document Analysis
                  </h2>
                  <p className="text-sm text-gray-500 mt-1">
                    Document ID: {document.document_id}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setIsChatOpen(!isChatOpen)}
                    className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                  >
                    {isChatOpen ? "Hide Chat" : "Ask Questions"}
                  </button>
                  <button
                    onClick={() => {
                      setDocument(null);
                      setClauses([]);
                      setError("");
                    }}
                    className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
                  >
                    Upload New
                  </button>
                </div>
              </div>

              {/* Document Summary */}
              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="font-medium text-gray-800 mb-2">Summary</h3>
                <p className="text-gray-700 text-sm leading-relaxed">
                  {document.parsed_content}
                </p>
              </div>
            </div>

            {/* Clauses List */}
            <div className="flex-1 bg-white rounded-lg shadow-lg overflow-hidden">
              <ClausesList clauses={clauses} isLoading={isLoading} />
            </div>
          </div>
        )}
      </div>

      {/* Chat Sidebar */}
      {isChatOpen && document && (
        <div className="w-96 flex-shrink-0">
          <ChatSidebar
            onQuery={handleQuery}
            onClose={() => setIsChatOpen(false)}
          />
        </div>
      )}
    </div>
  );
};

export default DocumentAnalyzer;
