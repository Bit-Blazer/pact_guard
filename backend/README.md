# PactGuard Backend API

A FastAPI-based legal document analysis API that provides endpoints for parsing legal documents, extracting clauses, answering queries, rewriting clauses, and generating templates using Google's Gemini AI.

## Features

- **Document Parsing**: Parse legal documents and extract structured information
- **Clause Extraction**: Identify and categorize clauses within documents
- **Query System**: Ask natural language questions about documents
- **Clause Rewriting**: Rewrite clauses according to specific instructions
- **Template Generation**: Generate legal document templates
- **File Upload**: Upload documents for processing

## Setup

1. Install dependencies:
   ```bash
   uv sync
   ```

2. Copy the environment file and add your Gemini API key:
   ```bash
   cp .env.example .env
   ```
   Then edit `.env` and add your Gemini API key from Google AI Studio.

3. Run the development server:
   ```bash
   uv run uvicorn main:app --reload
   ```

## API Endpoints

### POST /parse_doc
Parse a legal document and extract structured information.

**Request Body:**
```json
{
  "document_id": "string",
  "file_content": "string (optional)"
}
```

### POST /get_clauses
Extract and categorize clauses from a legal document.

**Request Body:**
```json
{
  "document_id": "string",
  "clause_types": ["string"] // optional
}
```

### POST /ask_query
Ask natural language questions about the document.

**Request Body:**
```json
{
  "document_id": "string",
  "query": "string",
  "context": {} // optional
}
```

### POST /rewrite_clause
Rewrite a specific clause according to given instructions.

**Request Body:**
```json
{
  "clause_id": "string",
  "original_clause": "string",
  "instructions": "string",
  "style": "string" // optional, defaults to "legal"
}
```

### POST /generate_template
Generate a legal document template based on specified parameters.

**Request Body:**
```json
{
  "template_type": "string",
  "parameters": {},
  "jurisdiction": "string", // optional, defaults to "US"
  "customizations": ["string"] // optional
}
```

### POST /upload_document
Upload a document file for processing.

**Form Data:**
- `file`: Upload file

## API Documentation

Once the server is running, visit:
- Swagger UI: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`

## Environment Variables

- `GEMINI_API_KEY`: Your Gemini API key from Google AI Studio (required)
- `DEBUG`: Enable debug mode (default: True)
- `HOST`: Server host (default: 0.0.0.0)
- `PORT`: Server port (default: 8000)

## Dependencies

- FastAPI: Web framework
- Uvicorn: ASGI server
- Pydantic: Data validation
- google-generativeai: Google Gemini AI API client
- python-multipart: File upload support
- python-dotenv: Environment variable loading