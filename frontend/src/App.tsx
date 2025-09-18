import "./App.css";
import DocumentAnalyzer from "./components/DocumentAnalyzer.tsx";

function App() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8">
        <header className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-800 mb-4">
            PactGuard
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Demystify legal documents with AI-powered analysis and plain language summaries
          </p>
        </header>
        
        <div className="max-w-7xl mx-auto">
          <DocumentAnalyzer />
        </div>
      </div>
    </main>
  );
}

export default App;
