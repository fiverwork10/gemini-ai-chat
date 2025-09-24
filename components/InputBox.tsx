import React, { useState, useRef, useEffect } from 'react';

interface InputBoxProps {
  onSendMessage: (prompt: string) => void;
  onStopGeneration: () => void;
  isLoading: boolean;
}

export const InputBox: React.FC<InputBoxProps> = ({ onSendMessage, isLoading, onStopGeneration }) => {
  const [prompt, setPrompt] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      const scrollHeight = textareaRef.current.scrollHeight;
      textareaRef.current.style.height = `${scrollHeight}px`;
    }
  }, [prompt]);

  const handleSend = () => {
    if (prompt.trim() && !isLoading) {
      onSendMessage(prompt.trim());
      setPrompt('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex-shrink-0 bg-slate-900/70 backdrop-blur-lg border-t border-slate-700/50 p-4 md:p-6">
      <div className="relative max-w-3xl mx-auto">
        {isLoading && (
          <div className="absolute -top-12 left-1/2 -translate-x-1/2">
            <button
              onClick={onStopGeneration}
              className="flex items-center gap-2 bg-slate-700 py-2 px-4 rounded-lg text-sm hover:bg-slate-600 transition-colors"
            >
              <i className="fas fa-stop"></i>
              Stop Generating
            </button>
          </div>
        )}
        <div className="flex items-end bg-slate-800 border border-slate-700 rounded-2xl p-2 transition-all duration-300 focus-within:border-red-500 focus-within:ring-2 focus-within:ring-red-500/50">
          <textarea
            ref={textareaRef}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Message DeepResearch.ai..."
            rows={1}
            className="flex-1 bg-transparent text-slate-200 placeholder-slate-500 focus:outline-none resize-none px-3 py-2 max-h-40"
            disabled={isLoading}
          />
          <button
            onClick={handleSend}
            disabled={isLoading || !prompt.trim()}
            className="w-10 h-10 flex-shrink-0 flex items-center justify-center rounded-xl bg-gradient-to-br from-red-600 to-red-800 text-white transition-all duration-300 transform disabled:opacity-50 disabled:cursor-not-allowed hover:scale-110 hover:shadow-lg hover:shadow-red-500/50"
          >
            <i className="fas fa-paper-plane"></i>
          </button>
        </div>
      </div>
    </div>
  );
};