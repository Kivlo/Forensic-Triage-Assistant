import React, { useState, useEffect, useCallback } from 'react';
import EvidenceInput from './components/EvidenceInput';
import AnalysisResult from './components/AnalysisResult';
import { analyzeEvidence } from './services/geminiService';
import { ForensicAnalysis } from './types';

function App() {
  const [analysisResult, setAnalysisResult] = useState<ForensicAnalysis | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [apiKeySelected, setApiKeySelected] = useState<boolean>(false);

  // Check if API key is selected on mount, particularly for Veo or other paid models.
  // We assume that hasSelectedApiKey and openSelectKey are available globally if needed.
  useEffect(() => {
    const checkApiKeyStatus = async () => {
      if (typeof window.aistudio !== 'undefined' && window.aistudio.hasSelectedApiKey) {
        try {
          const hasKey = await window.aistudio.hasSelectedApiKey();
          setApiKeySelected(hasKey);
        } catch (e: unknown) {
          console.error("Error checking API key status:", e);
          setError("Failed to check API key status. It might be missing or invalid.");
          setApiKeySelected(false);
        }
      } else {
        // If aistudio is not defined, we assume it's not required or implicitly handled.
        setApiKeySelected(true);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
    checkApiKeyStatus(); // Run once on mount
  }, []); // Empty dependency array means this effect runs once on mount.

  const handleSelectApiKey = useCallback(async () => {
    if (typeof window.aistudio !== 'undefined' && window.aistudio.openSelectKey) {
      try {
        await window.aistudio.openSelectKey();
        setApiKeySelected(true); // Assume success to avoid race condition and proceed.
        setError(null); // Clear any previous API key related errors.
      } catch (e: unknown) {
        console.error("Error opening API key selection:", e);
        setError("Failed to open API key selection. Please try again.");
        setApiKeySelected(false);
      }
    } else {
      setError("API key selection utility not available.");
    }
  }, []);

  const handleSubmitEvidence = useCallback(async (evidence: string) => {
    setIsLoading(true);
    setError(null);
    setAnalysisResult(null); // Clear previous results

    try {
      const result = await analyzeEvidence(evidence);
      setAnalysisResult(result);
    } catch (err: unknown) {
      console.error('Failed to analyze evidence:', err);
      // More specific error handling for API key issues
      if (err instanceof Error && err.message.includes("Requested entity was not found.")) {
        setError("API key might be invalid or not selected. Please select a valid API key.");
        setApiKeySelected(false); // Prompt re-selection
      } else {
        setError("An unexpected error occurred during analysis. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  return (
    <div className="min-h-screen flex flex-col items-center justify-start p-4 bg-gray-900 text-gray-100 font-sans">
      <h1 className="text-4xl font-extrabold text-white mb-8 text-center drop-shadow-lg">
        <span className="text-blue-500">Digital</span> Forensic Investigator
      </h1>

      <p className="text-lg text-gray-300 text-center mb-10 max-w-2xl">
        Utilizing principles from "System Forensics, Investigation, and Response, 3rd Edition," this tool identifies common computer crimes, explains key concepts, and outlines forensic strategies based on your input.
      </p>

      {!apiKeySelected && (
        <div className="w-full max-w-md bg-yellow-800 text-yellow-100 p-6 rounded-lg shadow-lg mb-8 border border-yellow-600 text-center">
          <p className="mb-4">
            A paid API key may be required for certain models or features. Please select your API key to proceed.
          </p>
          <button
            onClick={handleSelectApiKey}
            className="bg-yellow-500 hover:bg-yellow-600 text-gray-900 font-bold py-2 px-4 rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:ring-offset-2 focus:ring-offset-gray-900"
            disabled={isLoading}
          >
            Select API Key
          </button>
          {error && <p className="text-red-200 mt-2">{error}</p>}
          <p className="mt-4 text-sm">
            For more information on billing, visit{' '}
            <a href="ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noopener noreferrer" className="text-yellow-300 underline hover:text-yellow-200">
              ai.google.dev/gemini-api/docs/billing
            </a>.
          </p>
        </div>
      )}

      {apiKeySelected && (
        <>
          <EvidenceInput onSubmit={handleSubmitEvidence} isLoading={isLoading} />
          <AnalysisResult result={analysisResult} error={error} />
        </>
      )}

      {/* Persistent CTA - not strictly needed for this app but demonstrating pattern */}
      <div className="fixed bottom-4 left-0 right-0 p-4 bg-gray-800 bg-opacity-70 backdrop-blur-sm flex justify-center items-center z-10 sm:hidden">
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-full shadow-lg transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-gray-900"
        >
          Scroll to Top
        </button>
      </div>
    </div>
  );
}

export default App;
