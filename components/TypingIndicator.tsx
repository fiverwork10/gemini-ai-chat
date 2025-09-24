
import React from 'react';

export const TypingIndicator: React.FC = () => {
  return (
    <div className="flex items-start gap-4 animate-fade-in-up">
       <div className="w-8 h-8 rounded-full flex items-center justify-center bg-gradient-to-br from-slate-600 to-slate-700 text-white flex-shrink-0">
        <i className="fas fa-robot text-sm"></i>
      </div>
      <div className="bg-slate-800 p-4 rounded-2xl rounded-bl-md flex items-center space-x-2">
        <div className="w-2 h-2 bg-red-500 rounded-full animate-bounce [animation-delay:-0.3s] opacity-0 animate-fade-in"></div>
        <div className="w-2 h-2 bg-red-500 rounded-full animate-bounce [animation-delay:-0.15s] opacity-0 animate-fade-in"></div>
        <div className="w-2 h-2 bg-red-500 rounded-full animate-bounce opacity-0 animate-fade-in"></div>
      </div>
    </div>
  );
};