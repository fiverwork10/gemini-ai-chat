export interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface Conversation {
  id: string;
  title: string;
  messages: Message[];
  createdAt: string;
}

export interface GeneratedImage {
    base64: string;
    prompt: string;
}

export interface GeneratedVideo {
    uri: string;
    prompt: string;
    state: string;
}
