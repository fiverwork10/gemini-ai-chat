
import React from 'react';
import { Conversation } from '../types';

interface SidebarProps {
  conversations: Conversation[];
  onNewChat: () => void;
  onSwitchConversation: (id: string) => void;
  onClearHistory: () => void;
  activeConversationId?: string | null;
  isOpen: boolean;
  onClose: () => void;
}

const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  if (date.toDateString() === today.toDateString()) {
    return 'Today';
  }
  if (date.toDateString() === yesterday.toDateString()) {
    return 'Yesterday';
  }
  return date.toLocaleDateString();
};

export const Sidebar: React.FC<SidebarProps> = ({
  conversations,
  onNewChat,
  onSwitchConversation,
  onClearHistory,
  activeConversationId,
  isOpen,
  onClose,
}) => {
  return (
    <>
      <div
        className={`fixed inset-0 bg-black/60 z-30 md:hidden transition-opacity ${
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={onClose}
      ></div>
      <aside
        className={`absolute md:relative flex flex-col w-80 bg-[#020617] border-r border-slate-700 h-full z-40 transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } md:translate-x-0`}
      >
        <div className="p-5 border-b border-slate-700/50 flex items-center justify-between">
            <div className="flex items-center gap-3">
                <div className="w-9 h-9 flex items-center justify-center bg-gradient-to-r from-red-600 to-red-800 rounded-lg text-white">
                    <i className="fas fa-brain"></i>
                </div>
                <h1 className="text-lg font-bold bg-gradient-to-r from-red-500 to-pink-500 text-transparent bg-clip-text">
                    DeepResearch.ai
                </h1>
            </div>
            <button onClick={onClose} className="md:hidden text-gray-400 hover:text-white">
              <i className="fas fa-times"></i>
            </button>
        </div>

        <div className="p-5">
          <button
            onClick={onNewChat}
            className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-red-600 to-red-700 text-white font-semibold py-3 px-4 rounded-xl hover:shadow-lg hover:shadow-red-500/30 transition-all duration-300 transform hover:-translate-y-0.5"
          >
            <i className="fas fa-plus"></i>
            New Chat
          </button>
        </div>

        <div className="flex-1 px-5 overflow-y-auto space-y-2">
          {conversations.map((conv) => (
            <div
              key={conv.id}
              onClick={() => {
                onSwitchConversation(conv.id);
                onClose();
              }}
              className={`p-3 rounded-xl cursor-pointer transition-all duration-200 border border-transparent ${
                activeConversationId === conv.id
                  ? 'bg-red-800/50 border-red-600'
                  : 'hover:bg-slate-700/50'
              }`}
            >
              <p className="font-medium text-sm truncate text-slate-200">{conv.title}</p>
              <p className="text-xs text-slate-400">{formatDate(conv.createdAt)}</p>
            </div>
          ))}
        </div>

        <div className="p-5 border-t border-slate-700/50 space-y-2">
            <button onClick={onClearHistory} className="w-full flex items-center gap-3 p-3 rounded-lg text-red-400 hover:bg-red-500/10 transition-colors duration-200">
                <i className="fas fa-trash"></i>
                <span className="text-sm font-medium">Clear Conversations</span>
            </button>
        </div>
      </aside>
    </>
  );
};
