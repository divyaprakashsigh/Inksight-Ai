import { useState } from "react";
import UploadZone from "./components/UploadZone";
import LoadingSpinner from "./components/LoadingSpinner";
import ResultsCard from "./components/ResultsCard";
import HistorySidebar from "./components/HistorySidebar";
import useAnalyzer from "./hooks/useAnalyzer";

function App() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [resetKey, setResetKey] = useState(0);
  const { isLoading, result, error, history, analyzeImage, loadFromHistory, reset } = useAnalyzer();

  const handleFileSelect = (file) => {
    setSelectedFile(file);
    reset();
  };

  const handleAnalyze = () => {
    if (selectedFile) {
      analyzeImage(selectedFile);
    }
  };

  const handleHistorySelect = (scan) => {
    loadFromHistory(scan);
  };

  const handleReset = () => {
    reset();
    setSelectedFile(null);
    setResetKey((prev) => prev + 1);
  };

  const hasResult = result !== null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">

      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-blue-100 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-200">
              <span className="text-white text-lg">🔍</span>
            </div>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-blue-800 to-indigo-700 bg-clip-text text-transparent">
                InkSight AI
              </h1>
              <p className="text-xs text-gray-400 -mt-0.5">
                Handwriting Authenticity Detector
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-1.5 text-xs text-gray-400 bg-gray-50 px-3 py-1.5 rounded-full">
              <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse"></span>
              System Online
            </div>
            <span className="text-xs bg-gradient-to-r from-blue-100 to-indigo-100 text-blue-700 px-3 py-1.5 rounded-full font-semibold">
              v1.0
            </span>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      {!hasResult && !isLoading && (
        <div className="text-center pt-12 pb-6 px-6">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-800 mb-3">
            Is it <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">Real</span> or <span className="bg-gradient-to-r from-red-500 to-orange-500 bg-clip-text text-transparent">AI-Generated</span>?
          </h2>
          <p className="text-gray-400 max-w-lg mx-auto">
            Upload a handwriting sample and our computer vision engine will analyze
            stroke patterns, ink texture, and edge characteristics.
          </p>

          <div className="flex flex-wrap justify-center gap-2 mt-6">
            <span className="text-xs bg-blue-50 text-blue-600 px-3 py-1.5 rounded-full border border-blue-100">
              ✏️ Stroke Analysis
            </span>
            <span className="text-xs bg-purple-50 text-purple-600 px-3 py-1.5 rounded-full border border-purple-100">
              🔬 Texture Entropy
            </span>
            <span className="text-xs bg-indigo-50 text-indigo-600 px-3 py-1.5 rounded-full border border-indigo-100">
              📐 Edge Detection
            </span>
            <span className="text-xs bg-green-50 text-green-600 px-3 py-1.5 rounded-full border border-green-100">
              🚀 Zero API Keys
            </span>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-6 py-6">
        <div className={`flex gap-8 ${
          hasResult || isLoading
            ? "flex-col lg:flex-row"
            : "flex-col items-center"
        }`}>

          {/* Center/Left: Upload + Results */}
          <div className={`${
            hasResult || isLoading ? "flex-1" : "w-full max-w-2xl"
          }`}>

            {/* Upload Card */}
            <div className="bg-white rounded-2xl shadow-sm shadow-blue-100 border border-blue-100/50 p-6">
              <div className="flex items-center gap-2 mb-4">
                <span className="text-lg">📤</span>
                <h3 className="font-semibold text-gray-800">Upload Document</h3>
              </div>
              <UploadZone
                key={resetKey}
                onFileSelect={handleFileSelect}
                isLoading={isLoading}
                shouldReset={false}
              />

              {!isLoading && selectedFile && !result && (
                <button
                  onClick={handleAnalyze}
                  className="w-full mt-5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-3.5 px-6 rounded-xl font-semibold hover:from-blue-700 hover:to-indigo-700 transition-all duration-300 shadow-lg shadow-blue-200 hover:shadow-xl hover:shadow-blue-300 hover:-translate-y-0.5 active:translate-y-0"
                >
                  🔬 Analyze Document
                </button>
              )}
            </div>

            {/* Error Message */}
            {error && (
              <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-xl">
                <p className="text-sm text-red-600 flex items-center gap-2">
                  <span>❌</span> {error}
                </p>
              </div>
            )}

            {/* Loading */}
            {isLoading && (
              <div className="bg-white rounded-2xl shadow-sm shadow-blue-100 border border-blue-100/50 p-6 mt-6">
                <LoadingSpinner />
              </div>
            )}

            {/* Results */}
            {result && <ResultsCard result={result} />}

            {/* Reset Button */}
            {result && (
              <button
                onClick={handleReset}
                className="w-full mt-4 bg-white text-blue-600 border-2 border-blue-200 py-3 px-6 rounded-xl font-semibold hover:bg-blue-50 hover:border-blue-300 transition-all duration-300"
              >
                📄 Analyze Another Document
              </button>
            )}
          </div>

          {/* Right: History Sidebar */}
          <div className={`w-full lg:w-80 flex-shrink-0 ${
            !hasResult && !isLoading ? "max-w-2xl" : ""
          }`}>
            <HistorySidebar
              history={history}
              onSelect={handleHistorySelect}
            />
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-100 mt-12">
        <div className="max-w-6xl mx-auto px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-gray-400">
            Built with OpenCV Computer Vision • No API keys required
          </p>
          <div className="flex items-center gap-4">
            <span className="text-xs text-gray-300">React + Tailwind</span>
            <span className="text-xs text-gray-300">•</span>
            <span className="text-xs text-gray-300">Python Flask</span>
            <span className="text-xs text-gray-300">•</span>
            <span className="text-xs text-gray-300">SQLite</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;