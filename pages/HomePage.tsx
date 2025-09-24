import React from 'react';

const CapabilityCard: React.FC<{ icon: string; title: string; desc: string; href: string }> = ({ icon, title, desc, href }) => (
    <a href={href} className="block bg-slate-800/50 border border-slate-700 rounded-xl p-5 text-left transition-all duration-300 hover:border-red-500 hover:-translate-y-1 hover:shadow-2xl hover:shadow-red-900/50">
        <div className="w-10 h-10 flex items-center justify-center bg-gradient-to-br from-red-600 to-pink-500 rounded-lg text-white mb-4">
            <i className={`fas ${icon}`}></i>
        </div>
        <h3 className="font-semibold text-slate-200 mb-1">{title}</h3>
        <p className="text-sm text-slate-400">{desc}</p>
    </a>
);


export const HomePage: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center text-center h-full w-full bg-[#020617] bg-[radial-gradient(circle_at_15%_50%,rgba(99,102,241,0.1)_0%,transparent_25%),radial-gradient(circle_at_85%_30%,rgba(139,92,246,0.1)_0%,transparent_25%)] p-4">
        <div className="flex flex-col items-center justify-center text-center max-w-3xl mx-auto animate-fade-in-up">
            <div className="w-20 h-20 flex items-center justify-center bg-gradient-to-br from-red-600 to-pink-600 rounded-2xl text-white text-4xl mb-6">
                <i className="fas fa-robot"></i>
            </div>
            <h1 className="text-3xl md:text-4xl font-bold mb-4 bg-gradient-to-r from-red-400 to-pink-400 text-transparent bg-clip-text">
                Welcome to the DeepResearch AI Suite
            </h1>
            <p className="text-slate-400 mb-10 max-w-xl">
                Your integrated environment for advanced AI tasks. Choose a tool below to get started.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
                <CapabilityCard icon="fa-file-alt" title="Document Analysis" desc="Upload documents to extract insights and generate summaries." href="#/docs" />
                <CapabilityCard icon="fa-code" title="Code Generation" desc="Engage with our AI to write, explain, and debug code." href="#/chat" />
                <CapabilityCard icon="fa-image" title="Image Creation" desc="Describe what you want to see, and I'll generate stunning visuals." href="#/image" />
                <CapabilityCard icon="fa-video" title="Video Generation" desc="Turn your text prompts into captivating short video clips." href="#/video" />
            </div>
        </div>
    </div>
  );
};
