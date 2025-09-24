import React, { useEffect, useRef } from 'react';
import { CodeBlockHeader } from './CodeBlockHeader';

interface CodeBlockProps {
  language: string;
  codeContent: string;
  showNotification: (message: string) => void;
}

export const CodeBlock: React.FC<CodeBlockProps> = ({ language, codeContent, showNotification }) => {
  const codeRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (codeRef.current && (window as any).hljs) {
      (window as any).hljs.highlightElement(codeRef.current);
    }
  }, [codeContent]);

  const handleCopy = () => {
    navigator.clipboard.writeText(codeContent);
    showNotification('Code copied to clipboard!');
  };

  return (
    <div className="relative code-container my-4 bg-[#282c34] rounded-lg border border-slate-700">
      <CodeBlockHeader language={language} onCopy={handleCopy} />
      <pre className="p-4 overflow-x-auto">
        <code ref={codeRef} className={`language-${language}`}>
          {codeContent}
        </code>
      </pre>
    </div>
  );
};
