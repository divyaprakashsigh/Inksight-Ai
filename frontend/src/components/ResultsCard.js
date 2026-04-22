import { useState, useEffect } from "react";

function ResultsCard({ result }) {
  const [animatedConfidence, setAnimatedConfidence] = useState(0);
  const [showDetails, setShowDetails] = useState(false);

  const isReal = result.prediction === "real";
  const confidencePercent = Math.round(result.confidence * 100);

  useEffect(() => {
    setAnimatedConfidence(0);
    setShowDetails(false);
    const barTimer = setTimeout(() => {
      setAnimatedConfidence(confidencePercent);
    }, 200);
    const detailsTimer = setTimeout(() => {
      setShowDetails(true);
    }, 800);
    return () => {
      clearTimeout(barTimer);
      clearTimeout(detailsTimer);
    };
  }, [confidencePercent]);

  return (
    <div className={`rounded-2xl border-2 overflow-hidden mt-6 shadow-lg transition-all duration-500 ${
      isReal
        ? "border-green-200 bg-white shadow-green-100"
        : "border-red-200 bg-white shadow-red-100"
    }`}>

      {/* Status Header */}
      <div className={`px-6 py-5 ${
        isReal
          ? "bg-gradient-to-r from-green-50 to-emerald-50"
          : "bg-gradient-to-r from-red-50 to-orange-50"
      }`}>
        <div className="flex items-center gap-4">
          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-2xl shadow-md ${
            isReal
              ? "bg-gradient-to-br from-green-400 to-emerald-500 shadow-green-200"
              : "bg-gradient-to-br from-red-400 to-orange-500 shadow-red-200"
          }`}>
            {isReal ? "✓" : "⚠"}
          </div>
          <div className="flex-1">
            <h2 className={`text-xl font-bold ${
              isReal ? "text-green-800" : "text-red-800"
            }`}>
              {isReal ? "Real Handwriting" : "AI-Generated Fake"}
            </h2>
            <p className={`text-sm mt-0.5 ${
              isReal ? "text-green-600" : "text-red-600"
            }`}>
              {isReal
                ? "This appears to be authentic human handwriting"
                : "This document shows signs of artificial generation"
              }
            </p>
          </div>
          <div className={`text-center px-4 py-2 rounded-xl ${
            isReal ? "bg-green-100" : "bg-red-100"
          }`}>
            <p className={`text-2xl font-bold ${
              isReal ? "text-green-700" : "text-red-700"
            }`}>
              {confidencePercent}%
            </p>
            <p className="text-xs text-gray-400">confidence</p>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="px-6 py-5 space-y-5">

        {/* Confidence Bar */}
        <div>
          <div className="flex justify-between mb-2">
            <span className="text-sm font-medium text-gray-500">
              Confidence Level
            </span>
            <span className={`text-sm font-bold ${
              isReal ? "text-green-600" : "text-red-600"
            }`}>
              {confidencePercent}%
            </span>
          </div>
          <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-1500 ease-out ${
                isReal
                  ? "bg-gradient-to-r from-green-400 to-emerald-500"
                  : "bg-gradient-to-r from-red-400 to-orange-500"
              }`}
              style={{
                width: `${animatedConfidence}%`,
                transitionDuration: "1.5s"
              }}
            ></div>
          </div>
        </div>

        {/* Detection Details */}
        <div className={`transition-all duration-500 ${
          showDetails ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
        }`}>
          <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
            <span>🔬</span> Detection Analysis
          </h3>
          <ul className="space-y-2.5">
            {result.details.map((detail, index) => (
              <li
                key={index}
                className={`flex items-start gap-3 text-sm p-3 rounded-xl transition-all duration-300 ${
                  isReal ? "bg-green-50/50" : "bg-red-50/50"
                }`}
                style={{
                  transitionDelay: `${index * 150}ms`,
                  opacity: showDetails ? 1 : 0,
                  transform: showDetails ? "translateX(0)" : "translateX(-10px)"
                }}
              >
                <span className={`mt-0.5 text-lg ${
                  isReal ? "text-green-500" : "text-red-500"
                }`}>
                  {isReal ? "✅" : "🔴"}
                </span>
                <span className="text-gray-600">{detail}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Raw Metrics */}
        <div className={`border-t border-gray-100 pt-5 transition-all duration-500 ${
          showDetails ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
        }`} style={{ transitionDelay: "400ms" }}>
          <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
            <span>📊</span> Raw Metrics
          </h3>
          <div className="grid grid-cols-3 gap-3">
            <MetricBox
              label="Stroke Variance"
              value={result.metrics.stroke_variance}
              unit="%"
              icon="✏️"
              color="blue"
            />
            <MetricBox
              label="Texture Entropy"
              value={result.metrics.texture_entropy}
              unit=""
              icon="🔬"
              color="purple"
            />
            <MetricBox
              label="Edge Sharpness"
              value={result.metrics.edge_sharpness}
              unit=""
              icon="📐"
              color="indigo"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function MetricBox({ label, value, unit, icon, color }) {
  const colorClasses = {
    blue: "from-blue-50 to-blue-100/50 border-blue-100",
    purple: "from-purple-50 to-purple-100/50 border-purple-100",
    indigo: "from-indigo-50 to-indigo-100/50 border-indigo-100"
  };

  return (
    <div className={`bg-gradient-to-b ${colorClasses[color]} rounded-xl p-3 border text-center hover:shadow-md transition-shadow duration-300`}>
      <p className="text-lg mb-1">{icon}</p>
      <p className="text-xs text-gray-400 mb-1">{label}</p>
      <p className="text-lg font-bold text-gray-800">
        {typeof value === "number" ? value.toFixed(2) : value}
        <span className="text-xs text-gray-400 ml-0.5">{unit}</span>
      </p>
    </div>
  );
}

export default ResultsCard;