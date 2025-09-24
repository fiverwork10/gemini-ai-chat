import React, { useRef, useEffect } from 'react';
import { Message } from '../types';
import { MessageBubble } from './MessageBubble';
import { InputBox } from './InputBox';
import { TypingIndicator } from './TypingIndicator';

interface ChatAreaProps {
  messages: Message[];
  isLoading: boolean;
  onSendMessage: (prompt: string) => void;
  onStopGeneration: () => void;
  showNotification: (message: string) => void;
  onMouseUp: (event: React.MouseEvent) => void;
}

export const ChatArea: React.FC<ChatAreaProps> = ({ messages, isLoading, onSendMessage, onStopGeneration, showNotification, onMouseUp }) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const lastMessage = messages[messages.length - 1];
  // The indicator should show only when we are loading AND the last message is an empty placeholder from the assistant.
  const showTypingIndicator = isLoading && lastMessage?.role === 'assistant' && lastMessage.content.length === 0;

  // Do not render the empty placeholder bubble itself; the indicator is its visual representation.
  const messagesToRender = showTypingIndicator ? messages.slice(0, -1) : messages;

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <main id="chat-area" ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-8" onMouseUp={onMouseUp}>
        {messagesToRender.map((msg, index) => (
            <MessageBubble 
              key={`${msg.timestamp}-${index}`} 
              message={msg} 
              showNotification={showNotification}
            />
          ))
        }
        {showTypingIndicator && <TypingIndicator />}
        {messages.length === 0 && !isLoading && (
          <div className="text-center text-slate-400 mt-20 animate-fade-in-up">
              <i className="fas fa-magic text-4xl mb-4"></i>
              <p>Start a new conversation by typing below.</p>
          </div>
        )}
        <div />
      </main>
      <InputBox onSendMessage={onSendMessage} isLoading={isLoading} onStopGeneration={onStopGeneration} />
    </div>
  );
};