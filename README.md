# PactGuard - Legal Document Analysis Platform

A full-stack application that uses AI to analyze legal documents, extract clauses, and provide intelligent Q&A functionality.

## 🏗️ Architecture

- **Frontend**: React + Vite + TypeScript + Tailwind CSS
- **Backend**: FastAPI + Python + Groq Llama API
- **Features**: Document parsing, clause extraction, risk assessment, AI chat

## 🚀 Quick Start

### Backend Setup

1. Navigate to backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   uv sync
   ```

3. Set up environment variables:
   ```bash
   cp .env.example .env
   ```
   Edit `.env` and add your Groq API key.

4. Start the FastAPI server:
   ```bash
   uv run uvicorn main:app --reload
   ```
   Server runs on `http://localhost:8000`

### Frontend Setup

1. Navigate to frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```
   Application runs on `http://localhost:5173`

## 📋 Features Implemented

### ✅ Document Upload & Processing
- **File Upload**: Drag-and-drop interface for PDF and text files
- **Text Extraction**: Automatic extraction from PDF documents
- **Document Parsing**: AI-powered document analysis via `/parse_doc` endpoint

### ✅ Clause Analysis
- **Clause Extraction**: Automatic identification and categorization of clauses
- **Risk Assessment**: Intelligent risk level classification (high/medium/low)
- **Visual Highlighting**: Color-coded display of high-risk clauses
- **Scrollable List**: Organized, searchable clause display

### ✅ AI-Powered Chat
- **Interactive Q&A**: Ask questions about document content via `/ask_query`
- **Streaming Responses**: Real-time AI response streaming
- **Chat Sidebar**: Collapsible chat interface
- **Suggested Questions**: Pre-built questions for common queries

### ✅ User Interface
- **Modern Design**: Clean, professional interface with Tailwind CSS
- **Responsive Layout**: Works on desktop and mobile devices
- **Loading States**: Visual feedback during processing
- **Error Handling**: Graceful error display and recovery

## 🔌 API Endpoints

### Backend Endpoints (FastAPI)
- `GET /` - Health check
- `POST /parse_doc` - Parse document content
- `POST /get_clauses` - Extract clauses from document
- `POST /ask_query` - Ask questions about document
- `POST /rewrite_clause` - Rewrite specific clauses
- `POST /generate_template` - Generate legal templates
- `POST /upload_document` - Upload document files

### API Documentation
- Swagger UI: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`

## 🎯 Usage Workflow

1. **Upload Document**: Drag and drop a PDF or text file
2. **Review Analysis**: View document summary and extracted metadata
3. **Examine Clauses**: Scroll through categorized clauses with risk highlighting
4. **Ask Questions**: Use the chat sidebar to query specific aspects
5. **Get AI Insights**: Receive streaming responses from Groq Llama API

## 🔧 Technical Stack

### Frontend Dependencies
```json
{
  "axios": "^1.12.2",
  "react": "^19.1.1",
  "react-dom": "^19.1.1",
  "react-pdftotext": "^1.3.4",
  "tailwindcss": "^4.1.13"
}
```

### Backend Dependencies
```toml
[dependencies]
fastapi = ">=0.100.0"
uvicorn = {extras = ["standard"], version = ">=0.20.0"}
pydantic = ">=2.0.0"
groq = ">=0.4.0"
python-multipart = ">=0.0.6"
python-dotenv = ">=1.0.0"
```

## 🛠️ Development

### Frontend Structure
```
src/
├── components/
│   ├── DocumentAnalyzer.tsx    # Main container component
│   ├── FileUpload.tsx          # File upload interface
│   ├── ClausesList.tsx         # Clause display with risk highlighting
│   └── ChatSidebar.tsx         # AI chat interface
├── services/
│   └── api.ts                  # API service layer
└── App.tsx                     # Application root
```

### Backend Structure
```
backend/
├── main.py                     # FastAPI application
├── .env                        # Environment variables
├── pyproject.toml             # Dependencies
└── README.md                  # Backend documentation
```

## 🔒 Environment Variables

### Backend (.env)
```
GROQ_API_KEY=your_groq_api_key_here
DEBUG=True
HOST=0.0.0.0
PORT=8000
```

## 🧪 Testing

1. Start both frontend and backend servers
2. Upload a sample legal document (PDF or text)
3. Verify document parsing and clause extraction
4. Test the chat functionality with sample questions
5. Check risk highlighting for high-risk clauses

## 🐛 Troubleshooting

### Common Issues
- **CORS Errors**: Ensure backend is running on port 8000
- **File Upload Fails**: Check file format (PDF/TXT) and size
- **AI Responses Empty**: Verify Groq API key is set correctly
- **Styling Issues**: Ensure Tailwind CSS is properly configured

### Backend Issues
- **Import Errors**: Run `uv sync` to install dependencies
- **Groq API Errors**: Check API key and rate limits
- **Port Conflicts**: Change port in `.env` if needed

### Frontend Issues
- **Build Errors**: Run `npm install` to install dependencies
- **TypeScript Errors**: Check component imports and types
- **API Connection**: Verify backend URL in `api.ts`

## 📈 Next Steps

- [ ] Add user authentication
- [ ] Implement document version control
- [ ] Add clause comparison features
- [ ] Create custom risk assessment rules
- [ ] Add export functionality (PDF, Word)
- [ ] Implement real-time collaboration
- [ ] Add advanced search and filtering