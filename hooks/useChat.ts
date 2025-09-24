import { useState, useEffect, useCallback, useRef } from 'react';
import { Conversation, Message } from '../types';
import { streamChat, clearAllChatSessions } from '../services/geminiService';

export const useChat = () => {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [currentConversationId, setCurrentConversationId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const isGeneratingRef = useRef(false);

  useEffect(() => {
    // Robustly load from localStorage
    try {
      const savedConversations = localStorage.getItem('geminiConversations');
      const savedCurrentId = localStorage.getItem('currentConversationId');
      if (savedConversations) {
        const parsedConvos = JSON.parse(savedConversations);
        if (Array.isArray(parsedConvos)) {
            setConversations(parsedConvos);
            if (savedCurrentId && parsedConvos.some(c => c.id === savedCurrentId)) {
                setCurrentConversationId(savedCurrentId);
            } else if (parsedConvos.length > 0) {
                setCurrentConversationId(parsedConvos[0].id);
            } else {
                startNewConversation();
            }
        } else {
            console.warn("Corrupted conversation data in localStorage. Starting fresh.");
            startNewConversation();
        }
      } else {
        startNewConversation();
      }
    } catch (error) {
        console.error("Failed to parse conversations from localStorage. Starting fresh.", error);
        startNewConversation();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  
  const saveState = useCallback((convs: Conversation[], currentId: string | null) => {
      localStorage.setItem('geminiConversations', JSON.stringify(convs));
      if (currentId) {
          localStorage.setItem('currentConversationId', currentId);
      }
  }, []);

  const startNewConversation = useCallback(() => {
    const newConversation: Conversation = {
      id: Date.now().toString(),
      title: 'New Conversation',
      messages: [],
      createdAt: new Date().toISOString(),
    };
    
    setConversations(prev => {
        const newState = [newConversation, ...prev];
        saveState(newState, newConversation.id);
        return newState;
    });
    setCurrentConversationId(newConversation.id);
  }, [saveState]);

  const switchConversation = (id: string) => {
    setCurrentConversationId(id);
    localStorage.setItem('currentConversationId', id);
  };
  
  const clearHistory = useCallback(() => {
    setConversations([]);
    setCurrentConversationId(null);
    localStorage.removeItem('geminiConversations');
    localStorage.removeItem('currentConversationId');
    clearAllChatSessions();
    startNewConversation();
  }, [startNewConversation]);

  const stopGeneration = useCallback(() => {
    isGeneratingRef.current = false;
    setIsLoading(false);
  }, []);

  const sendMessage = async (prompt: string) => {
    if (!currentConversationId) return;

    const userMessage: Message = {
      role: 'user',
      content: prompt,
      timestamp: new Date().toISOString(),
    };
    
    let isNewConv = false;
    
    // Add user message and update title if it's a new conversation
    setConversations(prev => {
        const currentConv = prev.find(c => c.id === currentConversationId);
        isNewConv = currentConv?.messages.length === 0;

        return prev.map(c => {
            if (c.id === currentConversationId) {
                const newTitle = isNewConv 
                    ? (prompt.length > 30 ? prompt.substring(0, 30) + '...' : prompt)
                    : c.title;
                return { ...c, title: newTitle, messages: [...c.messages, userMessage] };
            }
            return c;
        });
    });

    setIsLoading(true);
    isGeneratingRef.current = true;
    
    // Add empty bot message placeholder
    const botMessage: Message = { role: 'assistant', content: '', timestamp: new Date().toISOString() };
    setConversations(prev => prev.map(c => 
      c.id === currentConversationId ? { ...c, messages: [...c.messages, botMessage] } : c
    ));
    
    try {
      const currentConv = conversations.find(c => c.id === currentConversationId);
      if(!currentConv) throw new Error("Current conversation not found");

      // Fix: The user message should not be part of the history provided to create the chat session,
      // as it is sent separately. Passing it in history would cause it to be processed twice.
      const stream = streamChat(currentConversationId, currentConv.messages, prompt);
      let fullResponse = '';
      for await (const chunk of stream) {
        if (!isGeneratingRef.current) break;
        fullResponse += chunk;
        setConversations(prev => prev.map(c => {
          if (c.id === currentConversationId) {
            const lastMsgIndex = c.messages.length - 1;
            if (lastMsgIndex >= 0 && c.messages[lastMsgIndex].role === 'assistant') {
                const updatedMessages = [...c.messages];
                updatedMessages[lastMsgIndex] = { ...updatedMessages[lastMsgIndex], content: fullResponse };
                return { ...c, messages: updatedMessages };
            }
          }
          return c;
        }));
      }
    } catch (error) {
       console.error("Error sending message:", error);
       setConversations(prev => prev.map(c => {
          if (c.id === currentConversationId) {
            const lastMsgIndex = c.messages.length - 1;
            if (lastMsgIndex >= 0 && c.messages[lastMsgIndex].role === 'assistant') {
                const updatedMessages = [...c.messages];
                updatedMessages[lastMsgIndex] = { ...updatedMessages[lastMsgIndex], content: "An error occurred. Please try again." };
                return { ...c, messages: updatedMessages };
            }
          }
          return c;
        }));
    } finally {
      setIsLoading(false);
      isGeneratingRef.current = false;
      // Let the useEffect handle saving to prevent race conditions.
    }
  };
  
  useEffect(() => {
     if (conversations.length > 0) {
        saveState(conversations, currentConversationId);
     }
  }, [conversations, currentConversationId, saveState]);

  const currentConversation = conversations.find(c => c.id === currentConversationId);

  return {
    conversations,
    currentConversation,
    isLoading,
    sendMessage,
    startNewConversation,
    switchConversation,
    clearHistory,
    stopGeneration,
  };
};