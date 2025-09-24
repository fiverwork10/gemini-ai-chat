import React from 'react';
import { Message } from '../types';
import * as marked from 'marked';
import DOMPurify from 'dompurify';
import { CodeBlock } from './CodeBlock';

interface MessageBubbleProps {
  message: Message;
  showNotification: (message: string) => void;
}

const UserAvatar: React.FC = () => (
  <div className="w-8 h-8 rounded-full flex items-center justify-center bg-red-600 text-white flex-shrink-0">
    <i className="fas fa-user text-sm"></i>
  </div>
);

const BotAvatar: React.FC = () => (
  <div className="w-8 h-8 rounded-full flex items-center justify-center bg-gradient-to-br from-slate-600 to-slate-700 text-white flex-shrink-0">
    <i className="fas fa-robot text-sm"></i>
  </div>
);

export const MessageBubble: React.FC<MessageBubbleProps> = ({ message, showNotification }) => {
  const isUser = message.role === 'user';

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content);
    showNotification('Message copied to clipboard!');
  };

  const renderContent = () => {
    if (!message.content) return null;

    // Regex to split by markdown code blocks, keeping the delimiters
    const parts = message.content.split(/(```[\w\s-]*\n[\s\S]*?\n```)/g);

    return parts
      .filter(part => part && part.trim() !== '')
      .map((part, i) => {
        if (part.startsWith('```')) {
          // It's a code block
          const lines = part.trim().split('\n');
          const lang = lines[0].substring(3).trim();
          const code = lines.slice(1, -1).join('\n');
          return (
            <CodeBlock
              key={i}
              language={lang || 'text'}
              codeContent={code}
              showNotification={showNotification}
            />
          );
        } else {
          // Regular markdown text → HTML → sanitize
          // FIX: Property 'parseSync' does not exist on type 'typeof marked'. Using 'parse' instead.
          const dirtyHtml = marked.parse(part);
          const sanitizedHtml = DOMPurify.sanitize(dirtyHtml as string);
          return <div key={i} dangerouslySetInnerHTML={{ __html: sanitizedHtml }} />;
        }
      });
  };

  return (
    <div
      className={`group flex items-start gap-4 animate-fade-in-up ${
        isUser ? 'flex-row-reverse' : 'flex-row'
      }`}
    >
      {isUser ? <UserAvatar /> : <BotAvatar />}
      <div
        className={`relative max-w-xl lg:max-w-3xl p-4 rounded-2xl shadow-md ${
          isUser
            ? 'bg-gradient-to-br from-red-600 to-red-800 text-white rounded-br-md shadow-lg shadow-red-500/40'
            : 'bg-slate-800 text-slate-300 rounded-bl-md'
        }`}
      >
        <button
          onClick={handleCopy}
          className="absolute top-2 right-2 w-7 h-7 bg-black/20 rounded-md flex items-center justify-center text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black/40 hover:text-white z-10"
        >
          <i className="fas fa-copy text-xs"></i>
        </button>
        <div className="prose prose-sm prose-invert prose-p:my-2 prose-headings:my-3 max-w-none">
          {renderContent()}
        </div>
      </div>
    </div>
  );
};
