
import React, { useState } from 'react';
import { Sidebar } from '../components/Sidebar';
import { Header } from '../components/Header';
import { ChatArea } from '../components/ChatArea';
import { useChat } from '../hooks/useChat';
import { TextSelectionPopover } from '../components/TextSelectionPopover';

interface ChatPageProps {
  showNotification: (message: string) => void;
}

export const ChatPage: React.FC<ChatPageProps> = ({ showNotification }) => {
  const {
    conversations,
    currentConversation,
    isLoading,
    sendMessage,
    startNewConversation,
    switchConversation,
    clearHistory,
    stopGeneration,
  } = useChat();

  const [isSidebarOpen, setSidebarOpen] = useState(false);
  
  const [popover, setPopover] = useState<{
    visible: boolean;
    text: string;
    top: number;
    left: number;
  }>({ visible: false, text: '', top: 0, left: 0 });

  const handleMouseUp = () => {
    const selection = window.getSelection();
    if (selection && selection.toString().trim().length > 1) {
      const range = selection.getRangeAt(0);
      const commonAncestor = range.commonAncestorContainer;
      
      // Ensure the selection's parent element is within the chat message area.
      const chatArea = (commonAncestor.parentElement as HTMLElement)?.closest('#chat-area');

      if (chatArea) {
        const rect = range.getBoundingClientRect();
        
        setPopover({
          visible: true,
          text: selection.toString(),
          // Position popover 45px above the top of the selection
          top: rect.top - 45,
          left: rect.left + rect.width / 2,
        });
        return;
      }
    }
    // Hide popover if no valid selection is made
    if (popover.visible) {
      setPopover(p => ({ ...p, visible: false }));
    }
  };

  const closePopover = () => {
    setPopover({ ...popover, visible: false });
  };
  
  return (
    <div className="flex h-screen w-screen overflow-hidden">
      <Sidebar
        conversations={conversations}
        onNewChat={startNewConversation}
        onSwitchConversation={switchConversation}
        onClearHistory={clearHistory}
        activeConversationId={currentConversation?.id}
        isOpen={isSidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />
      <div className="flex-1 flex flex-col bg-slate-900 relative">
        <Header
          chatTitle={currentConversation?.title || 'Chat'}
          onMenuToggle={() => setSidebarOpen(!isSidebarOpen)}
        />
        <ChatArea
          messages={currentConversation?.messages || []}
          isLoading={isLoading}
          onSendMessage={sendMessage}
          onStopGeneration={stopGeneration}
          showNotification={showNotification}
          onMouseUp={handleMouseUp}
        />
         <TextSelectionPopover
          visible={popover.visible}
          text={popover.text}
          top={popover.top}
          left={popover.left}
          onClose={closePopover}
        />
      </div>
    </div>
  );
};