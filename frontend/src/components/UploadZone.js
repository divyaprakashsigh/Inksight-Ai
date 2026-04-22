import { useState, useRef, useEffect } from "react";

function UploadZone({ onFileSelect, isLoading, shouldReset }) {
  const [dragActive, setDragActive] = useState(false);
  const [preview, setPreview] = useState(null);
  const [fileName, setFileName] = useState("");
  const inputRef = useRef(null);

  // Reset when parent tells us to
  useEffect(() => {
    if (shouldReset) {
      setPreview(null);
      setFileName("");
      if (inputRef.current) {
        inputRef.current.value = "";
      }
    }
  }, [shouldReset]);

  const handleFile = (file) => {
    if (!file) return;

    const allowedTypes = ["image/png", "image/jpeg", "image/jpg", "image/bmp", "image/webp"];
    if (!allowedTypes.includes(file.type)) {
      alert("Please upload an image file (PNG, JPG, BMP, WEBP)");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      alert("File size must be under 10MB");
      return;
    }

    setFileName(file.name);

    const reader = new FileReader();
    reader.onload = (e) => setPreview(e.target.result);
    reader.readAsDataURL(file);

    onFileSelect(file);
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleClick = () => {
    inputRef.current.click();
  };

  const handleChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const clearPreview = () => {
    setPreview(null);
    setFileName("");
    inputRef.current.value = "";
    onFileSelect(null);
  };

  return (
    <div className="w-full">
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        onChange={handleChange}
        className="hidden"
      />

      {!preview ? (
        <div
          className={`border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-all duration-300
            ${dragActive
              ? "border-blue-500 bg-blue-50 scale-[1.02]"
              : "border-gray-300 bg-white hover:border-blue-400 hover:bg-blue-50"
            }
            ${isLoading ? "opacity-50 pointer-events-none" : ""}
          `}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          onClick={handleClick}
        >
          <div className="flex flex-col items-center gap-3">
            <div className="text-5xl">📄</div>
            <p className="text-lg font-semibold text-gray-700">
              {dragActive ? "Drop your image here!" : "Drag & drop an image here"}
            </p>
            <p className="text-sm text-gray-400">
              or click to browse files
            </p>
            <p className="text-xs text-gray-300 mt-2">
              Supports: PNG, JPG, BMP, WEBP • Max 10MB
            </p>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <div className="flex items-center gap-4">
            <img
              src={preview}
              alt="Preview"
              className="w-24 h-24 object-cover rounded-lg border border-gray-200"
            />
            <div className="flex-1">
              <p className="font-medium text-gray-800 truncate">{fileName}</p>
              <p className="text-sm text-green-600 mt-1">✓ Ready to analyze</p>
            </div>
            {!isLoading && (
              <button
                onClick={clearPreview}
                className="text-gray-400 hover:text-red-500 transition-colors text-xl"
                title="Remove"
              >
                ✕
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default UploadZone;