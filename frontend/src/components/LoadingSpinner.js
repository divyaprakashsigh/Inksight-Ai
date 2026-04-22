function LoadingSpinner() {
  return (
    <div className="flex flex-col items-center gap-5 py-8">
      {/* Animated rings */}
      <div className="relative">
        <div className="w-20 h-20 border-4 border-blue-100 rounded-full"></div>
        <div className="w-20 h-20 border-4 border-transparent border-t-blue-600 border-r-blue-600 rounded-full absolute top-0 left-0 animate-spin"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-2xl">
          🔍
        </div>
      </div>

      <div className="text-center">
        <p className="text-lg font-bold bg-gradient-to-r from-blue-700 to-indigo-700 bg-clip-text text-transparent">
          Analyzing Document
        </p>
        <p className="text-sm text-gray-400 mt-1">
          Running stroke, texture & edge analysis
        </p>
      </div>

      {/* Progress steps */}
      <div className="flex flex-col gap-2 w-full max-w-xs">
        <AnalysisStep label="Stroke width analysis" delay="0s" />
        <AnalysisStep label="Texture entropy scan" delay="0.8s" />
        <AnalysisStep label="Edge sharpness detection" delay="1.6s" />
      </div>
    </div>
  );
}

function AnalysisStep({ label, delay }) {
  return (
    <div
      className="flex items-center gap-2 text-sm text-gray-500 animate-pulse"
      style={{ animationDelay: delay }}
    >
      <div className="w-1.5 h-1.5 bg-blue-500 rounded-full"></div>
      {label}
    </div>
  );
}

export default LoadingSpinner;