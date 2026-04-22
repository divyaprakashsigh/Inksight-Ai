function HistorySidebar({ history, onSelect }) {
  if (!history || history.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-blue-100/50 shadow-sm shadow-blue-100 p-6">
        <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
          <span>📋</span> Recent Scans
        </h2>
        <div className="text-center py-8">
          <div className="w-16 h-16 bg-gray-50 rounded-2xl flex items-center justify-center mx-auto mb-3">
            <span className="text-3xl">🕐</span>
          </div>
          <p className="text-sm text-gray-400 font-medium">No scans yet</p>
          <p className="text-xs text-gray-300 mt-1">
            Upload an image to get started
          </p>
        </div>
      </div>
    );
  }

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="bg-white rounded-2xl border border-blue-100/50 shadow-sm shadow-blue-100 p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
          <span>📋</span> Recent Scans
        </h2>
        <span className="text-xs bg-gray-100 text-gray-500 px-2 py-1 rounded-full">
          {history.length} scans
        </span>
      </div>

      <div className="space-y-2.5">
        {history.map((scan, index) => {
          const isReal = scan.prediction === "real";
          const confidence = Math.round(scan.confidence * 100);

          return (
            <div
              key={scan.id}
              onClick={() => onSelect(scan)}
              className="p-3 rounded-xl border cursor-pointer transition-all duration-300 hover:shadow-md hover:-translate-y-0.5 active:translate-y-0 group border-gray-100 bg-gray-50/50 hover:bg-white hover:border-blue-200"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className="flex items-center gap-3">
                {/* Status dot */}
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-sm flex-shrink-0 ${
                  isReal
                    ? "bg-green-100 text-green-600"
                    : "bg-red-100 text-red-600"
                }`}>
                  {isReal ? "✓" : "⚠"}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-700 truncate group-hover:text-blue-700 transition-colors">
                    {scan.original_filename}
                  </p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className={`text-xs font-semibold ${
                      isReal ? "text-green-600" : "text-red-500"
                    }`}>
                      {isReal ? "Real" : "AI Generated"}
                    </span>
                    <span className="text-xs text-gray-300">•</span>
                    <span className="text-xs text-gray-400 font-medium">
                      {confidence}%
                    </span>
                  </div>
                </div>

                {/* Time */}
                <span className="text-xs text-gray-300 flex-shrink-0">
                  {formatTime(scan.timestamp)}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default HistorySidebar;