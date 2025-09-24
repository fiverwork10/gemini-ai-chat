
import React, { useState } from 'react';
import { Header } from '../components/Header';
import { generateImages } from '../services/geminiService';
import { GeneratedImage } from '../types';

export const ImageGenerationPage: React.FC<{ showNotification: (message: string) => void }> = ({ showNotification }) => {
  const [prompt, setPrompt] = useState('');
  const [images, setImages] = useState<GeneratedImage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [count, setCount] = useState(1);
  const [ratio, setRatio] = useState<'1:1' | '16:9' | '4:3' | '9:16' | '3:4'>('1:1');

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      showNotification("Please enter a prompt.");
      return;
    }
    setIsLoading(true);
    try {
      const base64Images = await generateImages(prompt, count, ratio);
      const newImages = base64Images.map(base64 => ({ base64, prompt }));
      setImages(prev => [...newImages, ...prev]);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "An unknown error occurred";
      showNotification(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };
  
  const aspectRatios: { label: string; value: typeof ratio }[] = [
    { label: 'Square (1:1)', value: '1:1' },
    { label: 'Widescreen (16:9)', value: '16:9' },
    { label: 'Landscape (4:3)', value: '4:3' },
    { label: 'Portrait (9:16)', value: '9:16' },
    { label: 'Tall (3:4)', value: '3:4' },
  ];

  return (
    <div className="flex flex-col h-screen w-screen bg-slate-900 overflow-hidden">
      <Header chatTitle="Image Generation" showHomeButton={true} onMenuToggle={() => {}} />
      <div className="flex-1 flex flex-col p-4 md:p-6 overflow-hidden">
        <div className="flex-shrink-0 bg-slate-800/50 backdrop-blur-lg border border-slate-700 rounded-2xl p-4 md:p-6 mb-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Describe the image you want to create... e.g., 'A futuristic city skyline at sunset'"
              rows={3}
              className="md:col-span-3 w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-red-500 resize-none"
              disabled={isLoading}
            />
            
            <div className="flex flex-col">
                <label className="text-sm text-slate-400 mb-1">Aspect Ratio</label>
                <select value={ratio} onChange={e => setRatio(e.target.value as typeof ratio)} className="bg-slate-800 border border-slate-700 rounded-lg p-2 text-slate-200 focus:outline-none focus:ring-2 focus:ring-red-500">
                    {aspectRatios.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
                </select>
            </div>
            
            <div className="flex flex-col">
                <label className="text-sm text-slate-400 mb-1">Number of Images ({count})</label>
                <input type="range" min="1" max="4" value={count} onChange={e => setCount(parseInt(e.target.value))} className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-red-500"/>
            </div>

            <button
              onClick={handleGenerate}
              disabled={isLoading}
              className="w-full md:col-start-3 self-end flex items-center justify-center gap-2 bg-gradient-to-r from-red-600 to-red-700 text-white font-semibold py-3 px-4 rounded-xl hover:shadow-lg hover:shadow-red-500/30 transition-all duration-300 transform hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                  <>
                      <i className="fas fa-spinner animate-spin"></i>
                      Generating...
                  </>
              ) : (
                  <>
                      <i className="fas fa-magic"></i>
                      Generate
                  </>
              )}
            </button>
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto pr-2">
            {images.length === 0 && !isLoading && (
                <div className="flex flex-col items-center justify-center h-full text-slate-500">
                    <i className="fas fa-image text-6xl mb-4"></i>
                    <p>Your generated images will appear here.</p>
                </div>
            )}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {images.map((img, index) => (
              <div key={index} className="group relative rounded-lg overflow-hidden border-2 border-slate-800 hover:border-red-500/50 transition-all duration-300 animate-fade-in-up">
                <img src={`data:image/jpeg;base64,${img.base64}`} alt={img.prompt} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/70 p-4 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end">
                  <p className="text-white text-sm">{img.prompt}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
