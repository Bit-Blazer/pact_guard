import axios from 'axios';

const API_BASE = 'http://localhost:8000';

export interface ParseDocRequest {
  document_id: string;
  file_content: string;
}

export interface ParseDocResponse {
  document_id: string;
  parsed_content: string;
  metadata: Record<string, unknown>;
  status: string;
}

export interface GetClausesRequest {
  document_id: string;
  clause_types?: string[];
}

export interface Clause {
  id: string;
  type: string;
  content: string;
  position: number;
  confidence_score: number;
}

export interface GetClausesResponse {
  document_id: string;
  clauses: Clause[];
  total_count: number;
}

export interface AskQueryRequest {
  document_id: string;
  query: string;
  context?: Record<string, unknown>;
}

export interface AskQueryResponse {
  query: string;
  answer: string;
  relevant_clauses: string[];
  confidence_score: number;
  sources: string[];
}

class ApiService {
  private baseURL = API_BASE;

  async parseDocument(request: ParseDocRequest): Promise<ParseDocResponse> {
    const response = await axios.post(`${this.baseURL}/parse_doc`, request);
    return response.data;
  }

  async getClauses(request: GetClausesRequest): Promise<GetClausesResponse> {
    const response = await axios.post(`${this.baseURL}/get_clauses`, request);
    return response.data;
  }

  async askQuery(request: AskQueryRequest): Promise<AskQueryResponse> {
    const response = await axios.post(`${this.baseURL}/ask_query`, request);
    return response.data;
  }

  async uploadDocument(file: File): Promise<{
    filename: string;
    document_id: string;
    size: number;
    parse_result: ParseDocResponse;
  }> {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await axios.post(`${this.baseURL}/upload_document`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    
    return response.data;
  }

  // Health check
  async healthCheck(): Promise<{ message: string }> {
    const response = await axios.get(`${this.baseURL}/`);
    return response.data;
  }
}

export const apiService = new ApiService();
export default apiService;