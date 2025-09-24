import React, { useState } from 'react';
import { Header } from '../components/Header';
import { analyzeDocument } from '../services/geminiService';
import * as marked from 'marked';
import DOMPurify from 'dompurify';

export const DocumentAnalysisPage: React.FC<{ showNotification: (message: string) => void }> = ({ showNotification }) => {
  const [documentContent, setDocumentContent] = useState('');
  const [analysisResult, setAnalysisResult] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const handleAnalyze = async () => {
    if (!documentContent.trim()) {
      showNotification("Please paste or type the document content.");
      return;
    }
    setIsLoading(true);
    setAnalysisResult('');
    try {
      const stream = analyzeDocument(documentContent);
      let fullResponse = '';
      for await (const chunk of stream) {
        fullResponse += chunk;
        setAnalysisResult(fullResponse);
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "An unknown error occurred";
      showNotification(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const text = e.target?.result as string;
        setDocumentContent(text);
      };
      reader.readAsText(file);
    }
  };

  // FIX: Property 'parseSync' does not exist on type 'typeof marked'. Using 'parse' instead.
  const sanitizedHtml = DOMPurify.sanitize(marked.parse(analysisResult) as string);

  return (
    <div className="flex flex-col h-screen w-screen bg-slate-900 overflow-hidden">
      <Header chatTitle="Document Analysis" showHomeButton={true} onMenuToggle={() => {}} />
      <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4 p-4 md:p-6 overflow-hidden">
        
        {/* Input Panel */}
        <div className="flex flex-col bg-slate-800/50 border border-slate-700 rounded-2xl p-4 md:p-6">
            <h2 className="text-xl font-semibold mb-4 text-slate-200">Document Content</h2>
            <div className="flex-1 flex flex-col">
                <textarea
                    value={documentContent}
                    onChange={(e) => setDocumentContent(e.target.value)}
                    placeholder="Paste your document content here or upload a file below."
                    className="flex-1 w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-red-500 resize-none"
                    disabled={isLoading}
                />
            </div>
            <div className="mt-4 flex flex-col sm:flex-row gap-4">
                <label htmlFor="file-upload" className="w-full sm:w-auto cursor-pointer flex items-center justify-center gap-2 bg-slate-700 text-white font-semibold py-3 px-4 rounded-xl hover:bg-slate-600 transition-all duration-300">
                    <i className="fas fa-upload"></i>
                    Upload .txt file
                    <input id="file-upload" type="file" className="hidden" accept=".txt" onChange={handleFileUpload} />
                </label>
                <button
                    onClick={handleAnalyze}
                    disabled={isLoading || !documentContent.trim()}
                    className="w-full sm:flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-red-600 to-red-700 text-white font-semibold py-3 px-4 rounded-xl hover:shadow-lg hover:shadow-red-500/30 transition-all duration-300 transform hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                {isLoading ? (
                    <>
                        <i className="fas fa-spinner animate-spin"></i>
                        Analyzing...
                    </>
                ) : (
                    <>
                        <i className="fas fa-lightbulb"></i>
                        Analyze Document
                    </>
                )}
                </button>
            </div>
        </div>

        {/* Output Panel */}
        <div className="flex flex-col bg-slate-800/50 border border-slate-700 rounded-2xl p-4 md:p-6 overflow-hidden">
            <h2 className="text-xl font-semibold mb-4 text-slate-200">Analysis & Insights</h2>
            <div className="flex-1 overflow-y-auto pr-2">
                {isLoading && !analysisResult && (
                    <div className="flex items-center justify-center h-full text-slate-500">
                        <i className="fas fa-circle-notch animate-spin text-4xl"></i>
                    </div>
                )}
                {!isLoading && !analysisResult && (
                     <div className="flex flex-col items-center justify-center h-full text-slate-500">
                        <i className="fas fa-file-alt text-6xl mb-4"></i>
                        <p>Your analysis will appear here.</p>
                    </div>
                )}
                <div 
                    className="prose prose-sm prose-invert max-w-none prose-p:my-2 prose-headings:my-3"
                    dangerouslySetInnerHTML={{ __html: sanitizedHtml }}
                />
            </div>
        </div>

      </div>
    </div>
  );
};
