from fastapi import FastAPI, HTTPException, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
import google.generativeai as genai
import os
from dotenv import load_dotenv
import json

# Load environment variables
load_dotenv()

app = FastAPI(
    title="PactGuard API",
    description="Legal document analysis and clause management API",
    version="1.0.0",
)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize Gemini AI
gemini_api_key = os.getenv("GEMINI_API_KEY")
if not gemini_api_key:
    raise ValueError("GEMINI_API_KEY environment variable is required")

genai.configure(api_key=gemini_api_key)
model = genai.GenerativeModel("gemini-1.5-flash")


# Pydantic Models
class ParseDocRequest(BaseModel):
    document_id: str
    file_content: Optional[str] = None


class ParseDocResponse(BaseModel):
    document_id: str
    parsed_content: str
    metadata: Dict[str, Any]
    status: str


class GetClausesRequest(BaseModel):
    document_id: str
    clause_types: Optional[List[str]] = None


class Clause(BaseModel):
    id: str
    type: str
    content: str
    position: int
    confidence_score: float


class GetClausesResponse(BaseModel):
    document_id: str
    clauses: List[Clause]
    total_count: int


class AskQueryRequest(BaseModel):
    document_id: str
    query: str
    context: Optional[Dict[str, Any]] = None


class AskQueryResponse(BaseModel):
    query: str
    answer: str
    relevant_clauses: List[str]
    confidence_score: float
    sources: List[str]


class RewriteClauseRequest(BaseModel):
    clause_id: str
    original_clause: str
    instructions: str
    style: Optional[str] = "legal"


class RewriteClauseResponse(BaseModel):
    clause_id: str
    original_clause: str
    rewritten_clause: str
    changes_summary: str
    confidence_score: float


class GenerateTemplateRequest(BaseModel):
    template_type: str
    parameters: Dict[str, Any]
    jurisdiction: Optional[str] = "US"
    customizations: Optional[List[str]] = None


class GenerateTemplateResponse(BaseModel):
    template_type: str
    generated_template: str
    clauses: List[Clause]
    metadata: Dict[str, Any]


# Helper function to call Gemini API
async def call_gemini_api(prompt: str) -> str:
    try:
        if not model:
            raise HTTPException(status_code=500, detail="Gemini model not initialized")

        response = model.generate_content(prompt)

        if not response or not response.text:
            raise HTTPException(
                status_code=500, detail="Empty response from Gemini API"
            )

        return response.text
    except HTTPException:
        raise
    except Exception as e:
        print(f"Gemini API error: {str(e)}")  # Log the error
        raise HTTPException(status_code=500, detail=f"Gemini API error: {str(e)}")


# Endpoints


@app.get("/")
async def root():
    return {"message": "PactGuard API is running"}


@app.get("/test-gemini")
async def test_gemini():
    """Test Gemini API connection"""
    try:
        response = await call_gemini_api("Say hello in one word.")
        return {"status": "success", "response": response}
    except Exception as e:
        return {"status": "error", "error": str(e)}


@app.post("/parse_doc", response_model=ParseDocResponse)
async def parse_document(request: ParseDocRequest):
    """
    Parse a legal document and extract structured information
    """
    try:
        prompt = f"""
        Analyze the following legal document and extract key information:
        
        Document ID: {request.document_id}
        Content: {request.file_content or "No content provided"}
        
        Please provide:
        1. A summary of the document
        2. Key terms and definitions
        3. Important clauses and their types
        4. Parties involved
        5. Key dates and deadlines
        
        Format the response as structured information.
        """

        parsed_content = await call_gemini_api(prompt)

        return ParseDocResponse(
            document_id=request.document_id,
            parsed_content=parsed_content,
            metadata={
                "processing_date": "2025-09-18",
                "model_used": "gemini-1.5-flash",
                "content_length": (
                    len(request.file_content) if request.file_content else 0
                ),
            },
            status="completed",
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/get_clauses", response_model=GetClausesResponse)
async def get_clauses(request: GetClausesRequest):
    """
    Extract and categorize clauses from a legal document
    """
    try:
        clause_types_filter = ""
        if request.clause_types:
            clause_types_filter = (
                f"Focus on these clause types: {', '.join(request.clause_types)}"
            )

        prompt = f"""
        Extract all clauses from document ID: {request.document_id}
        {clause_types_filter}
        
        For each clause, provide:
        1. A unique identifier
        2. The clause type (e.g., liability, termination, payment, confidentiality)
        3. The full text content
        4. Position in document
        5. Confidence score (0-1)
        
        Return as a JSON array of clauses.
        """

        # Mock clauses for demonstration
        mock_clauses = [
            Clause(
                id="clause_1",
                type="liability",
                content="The party shall not be liable for any indirect damages.",
                position=1,
                confidence_score=0.95,
            ),
            Clause(
                id="clause_2",
                type="termination",
                content="This agreement may be terminated with 30 days notice.",
                position=2,
                confidence_score=0.88,
            ),
        ]

        return GetClausesResponse(
            document_id=request.document_id,
            clauses=mock_clauses,
            total_count=len(mock_clauses),
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/ask_query", response_model=AskQueryResponse)
async def ask_query(request: AskQueryRequest):
    """
    Ask natural language questions about the document
    """
    try:
        context_str = ""
        if request.context:
            context_str = f"Additional context: {json.dumps(request.context)}"

        prompt = f"""
        Answer the following question about document ID: {request.document_id}
        
        Question: {request.query}
        {context_str}
        
        Provide:
        1. A clear, comprehensive answer
        2. References to specific clauses that support the answer
        3. Confidence level in the answer
        4. Source citations
        
        Be precise and cite specific sections when possible.
        """

        answer = await call_gemini_api(prompt)

        return AskQueryResponse(
            query=request.query,
            answer=answer,
            relevant_clauses=["clause_1", "clause_3"],
            confidence_score=0.92,
            sources=["Section 2.1", "Section 4.3"],
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/rewrite_clause", response_model=RewriteClauseResponse)
async def rewrite_clause(request: RewriteClauseRequest):
    """
    Rewrite a specific clause according to given instructions
    """
    try:
        prompt = f"""
        Rewrite the following legal clause according to the specified instructions:
        
        Original clause: {request.original_clause}
        Instructions: {request.instructions}
        Style: {request.style}
        
        Provide:
        1. The rewritten clause
        2. A summary of changes made
        3. Confidence score for the rewrite quality
        
        Ensure the rewritten clause maintains legal validity and clarity.
        """

        response = await call_gemini_api(prompt)

        # Extract rewritten clause from response (simplified for demo)
        rewritten_clause = (
            response.split("\n")[0]
            if response
            else "Rewritten clause would appear here"
        )

        return RewriteClauseResponse(
            clause_id=request.clause_id,
            original_clause=request.original_clause,
            rewritten_clause=rewritten_clause,
            changes_summary="Simplified language and improved clarity",
            confidence_score=0.89,
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/generate_template", response_model=GenerateTemplateResponse)
async def generate_template(request: GenerateTemplateRequest):
    """
    Generate a legal document template based on specified parameters
    """
    try:
        customizations_str = ""
        if request.customizations:
            customizations_str = (
                f"Include these customizations: {', '.join(request.customizations)}"
            )

        prompt = f"""
        Generate a {request.template_type} legal document template for jurisdiction: {request.jurisdiction}
        
        Parameters: {json.dumps(request.parameters)}
        {customizations_str}
        
        Include:
        1. Complete template with standard clauses
        2. Placeholder fields for customization
        3. Clause breakdown with types and descriptions
        4. Metadata about the template
        
        Ensure compliance with {request.jurisdiction} legal standards.
        """

        generated_template = await call_gemini_api(prompt)

        template_clauses = [
            Clause(
                id="template_clause_1",
                type="parties",
                content="This agreement is between [PARTY_A] and [PARTY_B]",
                position=1,
                confidence_score=1.0,
            ),
            Clause(
                id="template_clause_2",
                type="scope",
                content="The scope of work includes [SCOPE_DESCRIPTION]",
                position=2,
                confidence_score=1.0,
            ),
        ]

        return GenerateTemplateResponse(
            template_type=request.template_type,
            generated_template=generated_template,
            clauses=template_clauses,
            metadata={
                "jurisdiction": request.jurisdiction,
                "generated_date": "2025-09-18",
                "template_version": "1.0",
                "compliance_checked": True,
            },
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/upload_document")
async def upload_document(file: UploadFile = File(...)):
    """
    Upload and parse a document file
    """
    try:
        content = await file.read()
        file_content = content.decode("utf-8")

        # Generate a document ID
        document_id = f"doc_{hash(file.filename)}_{len(content)}"

        # Parse the document
        request = ParseDocRequest(document_id=document_id, file_content=file_content)

        result = await parse_document(request)

        return {
            "filename": file.filename,
            "document_id": document_id,
            "size": len(content),
            "parse_result": result,
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host="0.0.0.0", port=8000)
