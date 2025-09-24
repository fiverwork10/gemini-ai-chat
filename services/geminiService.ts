import { GoogleGenAI, Chat } from "@google/genai";
import { Message, GeneratedVideo } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const chatSessions: Map<string, Chat> = new Map();

function getChatSession(conversationId: string, history: Message[]): Chat {
  if (chatSessions.has(conversationId)) {
    return chatSessions.get(conversationId)!;
  }

  const chat = ai.chats.create({
    model: 'gemini-2.5-flash',
    history: history.map(msg => ({
      role: msg.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: msg.content }],
    })),
    config: {
      systemInstruction: "You are DeepResearch AI, a helpful and advanced assistant. Provide concise, relevant, and fast responses. Format code snippets and technical explanations clearly.",
      tools: [{googleSearch: {}}],
    },
  });

  chatSessions.set(conversationId, chat);
  return chat;
}

export async function* streamChat(conversationId: string, history: Message[], newMessage: string) {
  try {
    const chat = getChatSession(conversationId, history);
    const result = await chat.sendMessageStream({ message: newMessage });
    
    for await (const chunk of result) {
      yield chunk.text;
    }
  } catch (error) {
    console.error("Error streaming chat:", error);
    yield "Sorry, I encountered an error. Please check the API key and try again.";
  }
}

export async function generateImages(prompt: string, count: number, ratio: '1:1' | '16:9' | '4:3' | '9:16' | '3:4'): Promise<string[]> {
    try {
        const response = await ai.models.generateImages({
            model: 'imagen-4.0-generate-001',
            prompt: prompt,
            config: {
              numberOfImages: count,
              outputMimeType: 'image/jpeg',
              aspectRatio: ratio,
            },
        });
        return response.generatedImages.map(img => img.image.imageBytes);
    } catch (error) {
        console.error("Error generating images:", error);
        throw new Error("Failed to generate images. Please check your prompt and API key.");
    }
}

export async function* generateVideo(prompt: string): AsyncGenerator<GeneratedVideo, GeneratedVideo, undefined> {
    try {
        let operation = await ai.models.generateVideos({
            model: 'veo-2.0-generate-001',
            prompt: prompt,
            config: { numberOfVideos: 1 }
        });

        yield { uri: '', prompt, state: 'Generating video...' };

        while (!operation.done) {
            yield { uri: '', prompt, state: 'Processing... Please wait, this can take a few minutes.' };
            await new Promise(resolve => setTimeout(resolve, 10000)); // Poll every 10 seconds
            operation = await ai.operations.getVideosOperation({ operation: operation });
        }
        
        const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
        if (downloadLink) {
            const finalVideo = { uri: `${downloadLink}&key=${process.env.API_KEY}`, prompt, state: 'Completed' };
            return finalVideo;
        } else {
            throw new Error("Video generation completed, but no download link was found.");
        }
    } catch (error) {
        console.error("Error generating video:", error);
        return { uri: '', prompt, state: 'Error' };
    }
}

export async function* analyzeDocument(documentContent: string) {
    try {
        const response = await ai.models.generateContentStream({
            model: 'gemini-2.5-flash',
            contents: `Please analyze the following document and provide a concise summary, key insights, and any action items. Here is the content:\n\n${documentContent}`,
        });

        for await (const chunk of response) {
            yield chunk.text;
        }
    } catch (error) {
        console.error("Error analyzing document:", error);
        yield "Sorry, I encountered an error while analyzing the document.";
    }
}

export function clearChatSession(conversationId: string) {
    chatSessions.delete(conversationId);
}

export function clearAllChatSessions() {
    chatSessions.clear();
}
