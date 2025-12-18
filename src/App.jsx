import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FaCheck, FaClock, FaQuestion, FaExclamationTriangle, FaLink, FaDownload, FaSpinner, FaChevronDown, FaChevronUp } from 'react-icons/fa';

function App() {
  const [taskUrl, setTaskUrl] = useState('https://tree.taiga.io/project/zubairjamil418-test-project/us/3?kanban-status=9768833');
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [useMock, setUseMock] = useState(false);
  const [progress, setProgress] = useState(0);
  const [expanded, setExpanded] = useState({ completed: true, pending: true, questions: true, risks: false });

  useEffect(() => {
    if (analysis?.analysis?.current_progress) {
      const target = parseInt(analysis.analysis.current_progress);
      let current = 0;
      const interval = setInterval(() => {
        current += 2;
        if (current >= target) {
          current = target;
          clearInterval(interval);
        }
        setProgress(current);
      }, 20);
      return () => clearInterval(interval);
    }
  }, [analysis]);

  const handleAnalyze = async () => {
    if (!taskUrl.trim()) {
      setError('Enter Taiga task URL');
      return;
    }

    setLoading(true);
    setError('');
    setAnalysis(null);
    setProgress(0);

    try {
      const endpoint = useMock ? '/api/analyze/mock' : '/api/analyze';
      const response = await axios.post(endpoint, { taskUrl });

      if (response.data.success) {
        setTimeout(() => setAnalysis(response.data), 300);
      } else {
        setError('Analysis failed');
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Network error');
    } finally {
      setLoading(false);
    }
  };

  const toggleSection = (key) => {
    setExpanded(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const AnalysisCard = ({ title, icon, children, color = 'primary', sectionKey }) => {
    const isOpen = expanded[sectionKey];
    const colors = {
      primary: 'border-blue-500 bg-blue-50',
      success: 'border-emerald-500 bg-emerald-50',
      warning: 'border-amber-500 bg-amber-50',
      info: 'border-cyan-500 bg-cyan-50',
      danger: 'border-rose-500 bg-rose-50'
    };

    const headers = {
      primary: 'bg-gradient-to-r from-blue-600 to-blue-700',
      success: 'bg-gradient-to-r from-emerald-600 to-emerald-700',
      warning: 'bg-gradient-to-r from-amber-600 to-amber-700',
      info: 'bg-gradient-to-r from-cyan-600 to-cyan-700',
      danger: 'bg-gradient-to-r from-rose-600 to-rose-700'
    };

    return (
      <div className={`border-2 ${colors[color]} rounded-xl shadow-lg mb-4 transition-all duration-300 hover:shadow-xl hover:-translate-y-1`}>
        <div className={`${headers[color]} text-white px-4 py-3 flex items-center justify-between`}>
          <div className="flex items-center space-x-2">
            <div className="p-1.5 bg-white/20 rounded-lg">{React.cloneElement(icon, { className: 'w-4 h-4' })}</div>
            <h3 className="font-bold">{title}</h3>
          </div>
          <button onClick={() => toggleSection(sectionKey)} className="p-1 hover:bg-white/20 rounded">
            {isOpen ? <FaChevronUp /> : <FaChevronDown />}
          </button>
        </div>
        <div className={`transition-all duration-300 ${isOpen ? 'max-h-[500px] opacity-100 p-4' : 'max-h-0 opacity-0'}`}>
          {children}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute -top-20 -right-20 w-40 h-40 bg-blue-200 rounded-full opacity-20 blur-3xl animate-pulse"></div>
        <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-green-200 rounded-full opacity-20 blur-3xl animate-pulse delay-500"></div>
      </div>

      <div className="relative z-10">
        <header className="pt-8 pb-6 px-4 text-center">
          <div className="max-w-3xl mx-auto">
            <div className="inline-flex items-center space-x-3 mb-3 p-3 bg-white/80 rounded-xl shadow">
              <div className="p-2 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg">
                <FaLink className="w-6 h-6 text-white" />
              </div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                Taiga Analyzer
              </h1>
            </div>
            <p className="text-gray-600">AI-powered task analysis in one click</p>
          </div>
        </header>

        <main className="px-4 pb-12 max-w-4xl mx-auto">
          <div className="mb-8">
            <div className="bg-white rounded-2xl shadow-lg p-6 border">
              <h2 className="text-2xl font-bold text-gray-800 mb-4">Analyze Task</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Task URL</label>
                  <input
                    type="url"
                    value={taskUrl}
                    onChange={(e) => setTaskUrl(e.target.value)}
                    className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="https://tree.taiga.io/project/..."
                  />
                </div>

                <div className="flex items-center space-x-2 p-3 bg-gray-50 rounded-lg">
                  <input
                    type="checkbox"
                    id="useMock"
                    checked={useMock}
                    onChange={(e) => setUseMock(e.target.checked)}
                    className="w-4 h-4 text-blue-600"
                  />
                  <label htmlFor="useMock" className="text-gray-700">Use mock data</label>
                </div>

                <button
                  onClick={handleAnalyze}
                  disabled={loading}
                  className="w-full py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50 text-white font-bold rounded-lg shadow hover:shadow-lg transition-all"
                >
                  {loading ? (
                    <div className="flex items-center justify-center space-x-2">
                      <FaSpinner className="w-4 h-4 animate-spin" />
                      <span>Analyzing...</span>
                    </div>
                  ) : (
                    <div className="flex items-center justify-center space-x-2">
                      <span>🔍</span>
                      <span>Analyze</span>
                    </div>
                  )}
                </button>

                {error && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                    <p className="text-red-600 flex items-center">
                      <FaExclamationTriangle className="w-4 h-4 mr-2" />
                      {error}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {analysis && (
            <div>
              <div className="mb-6 p-5 bg-gradient-to-r from-emerald-500 to-green-500 rounded-xl shadow">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                  <div>
                    <h2 className="text-xl font-bold text-white">Analysis Complete!</h2>
                    <p className="text-emerald-100 text-sm">Analyzed at {new Date(analysis.meta?.analyzed || Date.now()).toLocaleTimeString()}</p>
                  </div>
                  <button
                    onClick={() => {
                      const data = JSON.stringify(analysis, null, 2);
                      const blob = new Blob([data], { type: 'application/json' });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement('a');
                      a.href = url;
                      a.download = `analysis-${analysis.task_info?.id}.json`;
                      a.click();
                    }}
                    className="mt-3 md:mt-0 flex items-center space-x-2 bg-white text-emerald-600 px-4 py-2 rounded-lg font-semibold hover:bg-gray-50"
                  >
                    <FaDownload className="w-4 h-4" />
                    <span>Download</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div className="bg-white rounded-xl p-4 shadow border">
                  <h3 className="font-semibold text-gray-700 mb-2">Task Info</h3>
                  <p className="text-gray-800 mb-1"><strong>Title:</strong> {analysis.task_info?.title}</p>
                  <div className="flex items-center space-x-4">
                    <div>
                      <p className="text-sm text-gray-500">Status</p>
                      <span className={`px-2 py-1 rounded-full text-xs ${analysis.task_info?.status === 'Done' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                        {analysis.task_info?.status}
                      </span>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Comments</p>
                      <p className="font-medium">{analysis.task_info?.comments}</p>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-xl p-4 shadow border">
                  <h3 className="font-semibold text-gray-700 mb-2">Progress</h3>
                  <div className="flex justify-between mb-1">
                    <span className="text-sm text-gray-600">Completion</span>
                    <span className="font-bold text-blue-600">{progress}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2.5">
                    <div className="bg-gradient-to-r from-blue-500 to-purple-600 h-2.5 rounded-full transition-all duration-1000" style={{ width: `${progress}%` }}></div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <AnalysisCard title="Completed Work" icon={<FaCheck />} color="success" sectionKey="completed">
                  <ul className="space-y-2">
                    {analysis.analysis?.completed_work?.map((item, i) => (
                      <li key={i} className="flex items-start">
                        <div className="w-5 h-5 rounded-full bg-green-100 flex items-center justify-center mt-0.5">
                          <FaCheck className="w-3 h-3 text-green-600" />
                        </div>
                        <span className="ml-2 text-gray-700">{item}</span>
                      </li>
                    ))}
                  </ul>
                </AnalysisCard>

                <AnalysisCard title="Pending Work" icon={<FaClock />} color="warning" sectionKey="pending">
                  <ul className="space-y-2">
                    {analysis.analysis?.pending_work?.map((item, i) => (
                      <li key={i} className="flex items-start">
                        <div className="w-5 h-5 rounded-full bg-yellow-100 flex items-center justify-center mt-0.5">
                          <FaClock className="w-3 h-3 text-yellow-600" />
                        </div>
                        <span className="ml-2 text-gray-700">{item}</span>
                      </li>
                    ))}
                  </ul>
                </AnalysisCard>

                <AnalysisCard title="Open Questions" icon={<FaQuestion />} color="info" sectionKey="questions">
                  <ul className="space-y-2">
                    {analysis.analysis?.open_questions?.map((item, i) => (
                      <li key={i} className="flex items-start">
                        <div className="w-5 h-5 rounded-full bg-blue-100 flex items-center justify-center mt-0.5">
                          <FaQuestion className="w-3 h-3 text-blue-600" />
                        </div>
                        <span className="ml-2 text-gray-700">{item}</span>
                      </li>
                    ))}
                  </ul>
                </AnalysisCard>

                <div className="bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl p-6 shadow-lg">
                  <div className="text-center text-white">
                    <div className="inline-flex items-center justify-center w-12 h-12 bg-white/20 rounded-full mb-3">
                      <FaClock className="w-6 h-6" />
                    </div>
                    <h3 className="font-bold mb-1">Time Estimate</h3>
                    <p className="text-blue-100 text-sm mb-3">Completion time</p>
                    <div className="text-3xl font-bold bg-white/10 py-3 rounded-lg">
                      {analysis.analysis?.estimated_time}
                    </div>
                  </div>
                </div>
              </div>

              {analysis.analysis?.risk_factors?.length > 0 && (
                <div className="mt-6">
                  <AnalysisCard title="Risk Factors" icon={<FaExclamationTriangle />} color="danger" sectionKey="risks">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {analysis.analysis.risk_factors.map((risk, i) => (
                        <div key={i} className="bg-gradient-to-r from-rose-50 to-pink-50 border border-rose-200 rounded-lg p-3">
                          <div className="flex items-start">
                            <FaExclamationTriangle className="w-4 h-4 text-rose-500 mt-0.5" />
                            <p className="ml-2 text-gray-700">{risk}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </AnalysisCard>
                </div>
              )}
            </div>
          )}

          <footer className="mt-12 bg-gray-900 text-white py-6 px-4 rounded-xl">
            <div className="max-w-4xl mx-auto text-center">
              <h3 className="text-lg font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                Taiga Task Analyzer
              </h3>
              <p className="text-gray-400 text-sm mt-1">Powered by Groq AI • One-click analysis</p>
            </div>
          </footer>
        </main>
      </div>
    </div>
  );
}

export default App;