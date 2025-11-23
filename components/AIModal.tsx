import React, { useState } from 'react';
import { FileDocument } from '../types';
import { Icons } from './Icons';
import { askGeminiAboutFile } from '../services/geminiService';

interface AIModalProps {
  file: FileDocument;
  onClose: () => void;
}

export const AIModal: React.FC<AIModalProps> = ({ file, onClose }) => {
  const [query, setQuery] = useState('');
  const [response, setResponse] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleAsk = async () => {
    if (!query.trim()) return;
    setLoading(true);
    const result = await askGeminiAboutFile(file.name, file.type, query);
    setResponse(result);
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-0 md:p-4">
      <div className="bg-white md:rounded-2xl shadow-2xl w-full md:max-w-lg h-full md:h-auto md:max-h-[85vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="bg-brand-600 p-4 flex items-center justify-between text-white shrink-0">
          <div className="flex items-center gap-2">
            <Icons.Bot className="w-6 h-6" />
            <h3 className="font-semibold text-lg">ScholaFile AI Assistant</h3>
          </div>
          <button onClick={onClose} className="hover:bg-brand-700 p-1 rounded-full transition">
            <Icons.X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 md:p-6 flex-1 overflow-y-auto">
          <div className="mb-4 bg-slate-50 p-3 rounded-lg border border-slate-200 flex items-center gap-3">
            <div className="p-2 bg-white rounded-md border border-slate-200 shrink-0">
              <Icons.FileText className="w-6 h-6 text-brand-600" />
            </div>
            <div className="min-w-0">
              <p className="text-sm text-slate-500 font-medium">Analyzing File</p>
              <p className="text-brand-900 font-bold truncate">{file.name}</p>
            </div>
          </div>

          {response ? (
            <div className="bg-brand-50 p-4 rounded-lg border border-brand-100 text-brand-900 mb-4">
              <h4 className="font-semibold mb-2 text-sm uppercase tracking-wider text-brand-700">AI Analysis</h4>
              <p className="text-sm leading-relaxed whitespace-pre-wrap">{response}</p>
              <button 
                onClick={() => { setResponse(null); setQuery(''); }}
                className="mt-4 text-xs font-medium text-brand-600 hover:underline"
              >
                Ask another question
              </button>
            </div>
          ) : (
            <div className="text-center py-8 text-slate-400">
              <Icons.Bot className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>Ask me anything about this document.</p>
              <div className="flex flex-wrap gap-2 justify-center mt-4">
                <button 
                  onClick={() => setQuery("Summarize the purpose of this document.")}
                  className="text-xs bg-slate-100 hover:bg-slate-200 px-3 py-1 rounded-full transition"
                >
                  Summarize Purpose
                </button>
                <button 
                  onClick={() => setQuery("Draft a revision template for this.")}
                  className="text-xs bg-slate-100 hover:bg-slate-200 px-3 py-1 rounded-full transition"
                >
                  Draft Template
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Input Area */}
        {!response && (
          <div className="p-4 border-t border-slate-100 bg-slate-50 shrink-0 mb-safe">
            <div className="relative">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Type your question..."
                className="w-full pl-4 pr-12 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none transition"
                onKeyDown={(e) => e.key === 'Enter' && handleAsk()}
              />
              <button
                onClick={handleAsk}
                disabled={loading || !query.trim()}
                className="absolute right-2 top-2 bg-brand-600 text-white p-1.5 rounded-lg hover:bg-brand-700 disabled:opacity-50 transition"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Icons.ArrowLeft className="w-5 h-5 rotate-180" />
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};