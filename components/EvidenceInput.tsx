import React, { useState } from 'react';

interface EvidenceInputProps {
  onSubmit: (evidence: string) => void;
  isLoading: boolean;
}

const EvidenceInput: React.FC<EvidenceInputProps> = ({ onSubmit, isLoading }) => {
  const [evidence, setEvidence] = useState<string>('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (evidence.trim() && !isLoading) {
      onSubmit(evidence);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="w-full bg-gray-800 p-6 rounded-lg shadow-lg">
      <h2 className="text-2xl font-semibold mb-4 text-center text-blue-400">Provide Evidence for Analysis</h2>
      <textarea
        className="w-full p-3 bg-gray-700 border border-gray-600 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-gray-100 placeholder-gray-400 min-h-[150px]"
        value={evidence}
        onChange={(e) => setEvidence(e.target.value)}
        placeholder="e.g., 'Log showing: Client sends SYN, Server sends SYN-ACK, Client sends ACK. Connection established.' or 'User reports receiving threatening messages repeatedly from an unknown sender online.'"
        rows={6}
        disabled={isLoading}
      />
      <button
        type="submit"
        className={`mt-4 w-full py-3 px-6 rounded-md text-lg font-bold transition-colors ${
          isLoading
            ? 'bg-blue-600 cursor-not-allowed opacity-70'
            : 'bg-blue-500 hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-gray-900'
        }`}
        disabled={isLoading}
      >
        {isLoading ? (
          <div className="flex items-center justify-center">
            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Analyzing...
          </div>
        ) : (
          'Analyze Evidence'
        )}
      </button>
    </form>
  );
};

export default EvidenceInput;
