
import React, { useState } from 'react';
import { Header } from '../components/Header';
import { generateVideo } from '../services/geminiService';
import { GeneratedVideo } from '../types';

export const VideoGenerationPage: React.FC<{ showNotification: (message: string) => void }> = ({ showNotification }) => {
  const [prompt, setPrompt] = useState('');
  const [generatedVideos, setGeneratedVideos] = useState<GeneratedVideo[]>([]);
  const [currentGeneration, setCurrentGeneration] = useState<GeneratedVideo | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      showNotification("Please enter a prompt.");
      return;
    }
    setIsLoading(true);
    setCurrentGeneration({ prompt, uri: '', state: 'Initializing...' });

    try {
      const videoStream = generateVideo(prompt);
      for await (const update of videoStream) {
        setCurrentGeneration(update);
        if (update.state === 'Completed' && update.uri) {
            setGeneratedVideos(prev => [update, ...prev]);
            setCurrentGeneration(null);
            showNotification("Video generated successfully!");
        } else if (update.state === 'Error') {
            throw new Error("Video generation failed.");
        }
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "An unknown error occurred during video generation.";
      showNotification(errorMessage);
      setCurrentGeneration(null);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen w-screen bg-slate-900 overflow-hidden">
      <Header chatTitle="Video Generation" showHomeButton={true} onMenuToggle={() => {}} />
      <div className="flex-1 flex flex-col p-4 md:p-6 overflow-hidden">
        <div className="flex-shrink-0 bg-slate-800/50 backdrop-blur-lg border border-slate-700 rounded-2xl p-4 md:p-6 mb-4">
          <div className="flex flex-col md:flex-row items-end gap-4">
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Describe the video you want to create... e.g., 'A cinematic shot of a lone astronaut on Mars'"
              rows={2}
              className="flex-1 w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-red-500 resize-none"
              disabled={isLoading}
            />
            <button
              onClick={handleGenerate}
              disabled={isLoading}
              className="w-full md:w-auto flex items-center justify-center gap-2 bg-gradient-to-r from-red-600 to-red-700 text-white font-semibold py-3 px-6 rounded-xl hover:shadow-lg hover:shadow-red-500/30 transition-all duration-300 transform hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                  <>
                      <i className="fas fa-spinner animate-spin"></i>
                      Generating...
                  </>
              ) : (
                  <>
                      <i className="fas fa-film"></i>
                      Generate Video
                  </>
              )}
            </button>
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto pr-2">
            {currentGeneration && (
                <div className="mb-6 bg-slate-800/70 p-4 rounded-lg border border-red-500/50 animate-pulse">
                    <h3 className="font-semibold text-red-400 mb-2">Generation in Progress</h3>
                    <p className="text-sm text-slate-300 mb-2"><strong>Prompt:</strong> {currentGeneration.prompt}</p>
                    <p className="text-sm text-slate-400"><strong>Status:</strong> {currentGeneration.state}</p>
                </div>
            )}
            {generatedVideos.length === 0 && !isLoading && (
                <div className="flex flex-col items-center justify-center h-full text-slate-500">
                    <i className="fas fa-video text-6xl mb-4"></i>
                    <p>Your generated videos will appear here.</p>
                </div>
            )}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {generatedVideos.map((video, index) => (
              <div key={index} className="rounded-lg overflow-hidden border-2 border-slate-800 animate-fade-in-up">
                <video controls src={video.uri} className="w-full h-auto bg-black"></video>
                <div className="p-4 bg-slate-800">
                  <p className="text-white text-sm">{video.prompt}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
