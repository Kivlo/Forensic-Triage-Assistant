import React from 'react';
import { ForensicAnalysis } from '../types';

interface AnalysisResultProps {
  result: ForensicAnalysis | null;
  error: string | null;
}

const AnalysisResult: React.FC<AnalysisResultProps> = ({ result, error }) => {
  if (error) {
    return (
      <div className="w-full bg-red-800 text-red-100 p-6 rounded-lg shadow-lg mt-8 border border-red-600">
        <h2 className="text-xl font-semibold mb-3">Error</h2>
        <p>{error}</p>
        <p className="mt-2 text-sm">
          Please ensure your API key is correctly configured and that your input is clear. If you are using Veo video generation models, you may need to select a paid API key. Check billing documentation at{' '}
          <a href="ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noopener noreferrer" className="text-red-300 underline hover:text-red-200">
            ai.google.dev/gemini-api/docs/billing
          </a>.
        </p>
      </div>
    );
  }

  if (!result) {
    return null;
  }

  return (
    <div className="w-full bg-gray-800 p-6 rounded-lg shadow-lg mt-8 border border-blue-600">
      <h2 className="text-2xl font-semibold mb-4 text-blue-400 text-center">Forensic Analysis Report</h2>
      
      <div className="mb-6">
        <h3 className="text-xl font-medium text-purple-300 mb-2 border-b border-purple-700 pb-1">Classification:</h3>
        <p className="text-gray-200 leading-relaxed bg-gray-700 p-3 rounded-md">{result.classification}</p>
      </div>

      <div className="mb-6">
        <h3 className="text-xl font-medium text-green-300 mb-2 border-b border-green-700 pb-1">Key Concept:</h3>
        <p className="text-gray-200 leading-relaxed bg-gray-700 p-3 rounded-md whitespace-pre-wrap">{result.concept}</p>
      </div>

      <div>
        <h3 className="text-xl font-medium text-yellow-300 mb-2 border-b border-yellow-700 pb-1">Forensic Strategy:</h3>
        <p className="text-gray-200 leading-relaxed bg-gray-700 p-3 rounded-md whitespace-pre-wrap">{result.forensicStrategy}</p>
      </div>
    </div>
  );
};

export default AnalysisResult;
