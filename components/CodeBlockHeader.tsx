import React, { useState } from 'react';

interface CodeBlockHeaderProps {
  language: string;
  onCopy: () => void;
}

export const CodeBlockHeader: React.FC<CodeBlockHeaderProps> = ({ language, onCopy }) => {
  const [copied, setCopied] = useState(false);

  const handleCopyClick = () => {
    onCopy();
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex justify-between items-center bg-slate-900/80 px-4 py-2 rounded-t-lg">
      <span className="text-xs font-semibold text-slate-400 uppercase">{language}</span>
      <button onClick={handleCopyClick} className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors">
        {copied ? (
          <>
            <i className="fas fa-check text-green-400"></i>
            Copied!
          </>
        ) : (
          <>
            <i className="fas fa-copy"></i>
            Copy
          </>
        )}
      </button>
    </div>
  );
};