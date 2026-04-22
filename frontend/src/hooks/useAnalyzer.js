import { useState, useEffect, useCallback } from "react";
import axios from "axios";

const API_URL = "http://localhost:5000";

function useAnalyzer() {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [history, setHistory] = useState([]);

  // Fetch scan history
  const fetchHistory = useCallback(async () => {
    try {
      const response = await axios.get(`${API_URL}/history`);
      setHistory(response.data);
    } catch (err) {
      console.error("Failed to fetch history:", err);
    }
  }, []);

  // Load history on mount
  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  // Analyze image
  const analyzeImage = async (file) => {
    setIsLoading(true);
    setResult(null);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await axios.post(`${API_URL}/analyze`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      setResult(response.data);

      // Refresh history after new scan
      await fetchHistory();
    } catch (err) {
      const message =
        err.response?.data?.error || "Failed to analyze image. Is the backend running?";
      setError(message);
      console.error("Analysis error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  // Load a history item as current result
  const loadFromHistory = (scan) => {
    setResult({
      prediction: scan.prediction,
      confidence: scan.confidence,
      details: scan.details || [],
      metrics: {
        stroke_variance: scan.stroke_variance,
        texture_entropy: scan.texture_entropy,
        edge_sharpness: scan.edge_sharpness,
      },
      image_url: scan.image_url,
      original_filename: scan.original_filename,
    });
  };

  // Reset everything
  const reset = () => {
    setResult(null);
    setError(null);
  };

  return {
    isLoading,
    result,
    error,
    history,
    analyzeImage,
    loadFromHistory,
    reset,
  };
}

export default useAnalyzer;