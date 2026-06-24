import React, { useState } from 'react';

const App = () => {
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [triageData, setTriageData] = useState(null);
  const [networkError, setNetworkError] = useState('');

  const submitTriageRequest = async (e) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    setLoading(true);
    setTriageData(null);
    setNetworkError('');

    try {
      // Connects directly to the native Flask endpoint we built
      const response = await fetch('http://localhost:5000/api/triage', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text: inputText }),
      });

      if (!response.ok) {
        throw new Error('Server encountered a protocol tracking exception');
      }

      const data = await response.json();
      setTriageData(data);
    } catch (err) {
      setNetworkError('Could not reach backend pipeline. Ensure Flask is executing on port 5000.');
    } finally {
      setLoading(false);
    }
  };

  // Maps backend classification strings to explicit UI styles dynamically
  const fetchStyleMap = (status) => {
    switch (status) {
      case 'CRITICAL':
        return {
          card: 'bg-red-50 border-red-400 text-red-900',
          badge: 'bg-red-600 text-white',
          banner: '🚨 Red Alert Core Action Sequence Dispatched.'
        };
      case 'URGENT':
        return {
          card: 'bg-amber-50 border-amber-400 text-amber-900',
          badge: 'bg-amber-500 text-white',
          banner: '⚠️ Priority Route Initiated for Focused Evaluation.'
        };
      default:
        return {
          card: 'bg-emerald-50 border-emerald-400 text-emerald-900',
          badge: 'bg-emerald-600 text-white',
          banner: '✅ Standard Process Pipeline Logged.'
        };
    }
  };

  // Determines the overall screen background color dynamically
  const getBgColorClass = () => {
    if (!triageData) return 'bg-emerald-600';
    switch (triageData.classification) {
      case 'CRITICAL':
        return 'bg-red-600';
      case 'URGENT':
        return 'bg-yellow-400';
      default:
        return 'bg-emerald-600';
    }
  };

  // Determines the text color for general layout elements based on background luminance
  const getContrastTextColorClass = () => {
    if (!triageData) return 'text-white';
    return triageData.classification === 'URGENT' ? 'text-gray-900' : 'text-white';
  };

  // Determines the text opacity color for general layout elements based on background luminance
  const getContrastMutedColorClass = () => {
    if (!triageData) return 'text-emerald-100';
    switch (triageData.classification) {
      case 'CRITICAL':
        return 'text-red-100';
      case 'URGENT':
        return 'text-gray-700';
      default:
        return 'text-emerald-100';
    }
  };

  return (
    <div className={`min-h-screen flex flex-col justify-between py-12 px-4 sm:px-6 lg:px-8 transition-colors duration-500 ${getBgColorClass()}`}>
      <div className="max-w-xl w-full mx-auto bg-white border border-gray-200 rounded-2xl shadow-xl p-8">

        <div className="text-center mb-8">
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">AapatHelp Core</h1>
          <p className="text-gray-500 mt-2 text-sm">NLP-Driven Crisis Evaluation Dashboard</p>
        </div>

        <form onSubmit={submitTriageRequest} className="space-y-6">
          <div>
            <label className="block text-center text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
              Emergency Case Manifest Data Input
            </label>
            <textarea
              rows="4"
              className="w-full text-center text-sm border border-gray-300 rounded-xl p-4 focus:ring-2 focus:ring-black focus:border-black transition-all outline-none"
              placeholder="Detail situational conditions clearly (e.g., Patient experiencing profound chest numbness and explicit blood loss...)"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              disabled={loading}
            />
          </div>

          <button
            type="submit"
            disabled={loading || !inputText.trim()}
            className={`w-full py-3 px-4 rounded-xl font-medium tracking-wide text-sm transition-all text-white ${loading ? 'bg-gray-400 cursor-not-allowed' : 'bg-black hover:bg-gray-800'
              }`}
          >
            {loading ? 'Executing Engine Extraction...' : 'Inject into Pipeline'}
          </button>
        </form>

        {networkError && (
          <div className="mt-6 p-4 bg-gray-100 border border-gray-300 text-xs rounded-xl font-mono text-gray-700 text-center">
            {networkError}
          </div>
        )}

        {triageData && !loading && (
          <div className={`mt-8 border p-6 rounded-xl transition-all text-center ${fetchStyleMap(triageData.classification).card}`}>
            <div className="flex flex-col items-center justify-center mb-4 gap-2">
              <span className="text-xs font-mono font-bold tracking-widest uppercase text-center">
                Pipeline Metric Breakdown
              </span>
              <span className={`px-2.5 py-1 text-xs font-bold rounded-md uppercase tracking-wider ${fetchStyleMap(triageData.classification).badge}`}>
                {triageData.classification}
              </span>
            </div>

            <div className="space-y-2 text-sm font-medium text-center">
              <p><span className="opacity-70 font-normal">Department:</span> {triageData.assigned_department}</p>
              <p><span className="opacity-70 font-normal">Extraction Score:</span> {triageData.severity_score}</p>
              <p><span className="opacity-70 font-normal">Processed Tokens:</span> {triageData.tokens_processed}</p>
            </div>

            <div className="mt-4 pt-4 border-t border-current opacity-80 text-xs font-semibold text-center">
              {fetchStyleMap(triageData.classification).banner}
            </div>
          </div>
        )}
      </div>

      <footer className={`text-center text-xs font-mono tracking-widest mt-8 transition-colors duration-500 ${getContrastMutedColorClass()}`}>
        Basic NLP Demo by Garima Arya
      </footer>
    </div>
  );
};

export default App;