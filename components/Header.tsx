import React from 'react';

interface HeaderProps {
  chatTitle: string;
  onMenuToggle: () => void;
  showHomeButton?: boolean;
}

export const Header: React.FC<HeaderProps> = ({ chatTitle, onMenuToggle, showHomeButton = false }) => {
  return (
    <header className="flex-shrink-0 h-[70px] bg-slate-900/70 backdrop-blur-lg border-b border-slate-700/50 flex items-center px-6 justify-between z-20">
      <div className="flex items-center gap-4">
        {showHomeButton ? (
           <a href="#" className="w-10 h-10 flex items-center justify-center rounded-full bg-slate-800 hover:bg-red-600 transition-colors duration-200">
             <i className="fas fa-home"></i>
           </a>
        ) : (
          <button onClick={onMenuToggle} className="md:hidden text-gray-300 hover:text-white">
            <i className="fas fa-bars text-xl"></i>
          </button>
        )}
        <h2 className="text-lg font-semibold text-slate-200 truncate">{chatTitle}</h2>
      </div>
      <div className="flex items-center gap-4">
        <button className="w-10 h-10 flex items-center justify-center rounded-full bg-slate-800 hover:bg-red-600 transition-colors duration-200">
            <i className="fas fa-user"></i>
        </button>
      </div>
    </header>
  );
};
