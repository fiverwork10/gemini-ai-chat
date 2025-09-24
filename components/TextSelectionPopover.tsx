import React, { useState, useEffect, useCallback, useRef } from 'react';

interface TextSelectionPopoverProps {
  visible: boolean;
  text: string;
  top: number;
  left: number;
  onClose: () => void;
}

export const TextSelectionPopover: React.FC<TextSelectionPopoverProps> = ({ visible, text, top, left, onClose }) => {
  const [status, setStatus] = useState<'idle' | 'playing' | 'paused'>('idle');
  const popoverRef = useRef<HTMLDivElement>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  // Voice selection has been removed for simplicity.
  // The component will automatically pick the best available default English voice.

  const handleStop = useCallback(() => {
    if (speechSynthesis) {
      speechSynthesis.cancel();
    }
    setStatus('idle');
  }, []);
  
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(event.target as Node)) {
        onClose();
        handleStop();
      }
    };
    if (visible) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      // Ensure speech stops when component logic unmounts/hides
      handleStop();
    };
  }, [visible, onClose, handleStop]);
  
  const handlePlay = () => {
    if (!speechSynthesis || !text) return;
    
    if (status === 'paused' && utteranceRef.current) {
        speechSynthesis.resume();
        setStatus('playing');
        return;
    }
    if (speechSynthesis.speaking) speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    
    // Get voices and select the first available high-quality English one.
    const voices = speechSynthesis.getVoices();
    const englishVoice = voices.find(v => v.lang.startsWith('en-') && v.default) || voices.find(v => v.lang.startsWith('en-'));
    
    if (englishVoice) {
        utterance.voice = englishVoice;
    }

    utterance.onstart = () => setStatus('playing');
    utterance.onpause = () => setStatus('paused');
    utterance.onresume = () => setStatus('playing');
    utterance.onend = () => {
        setStatus('idle');
        utteranceRef.current = null;
    };
    utterance.onerror = () => {
        setStatus('idle');
        utteranceRef.current = null;
    };

    utteranceRef.current = utterance;
    speechSynthesis.speak(utterance);
  };
  
  const handlePause = () => {
    if (speechSynthesis) {
        speechSynthesis.pause();
    }
  };

  if (!visible) return null;

  return (
    <div
      id="tts-popover"
      ref={popoverRef}
      style={{ top: `${top}px`, left: `${left}px`, transform: 'translateX(-50%)' }}
      className="absolute z-50 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl p-2 flex items-center gap-2 animate-fade-in-up"
    >
        {status !== 'playing' && (
             <button onClick={handlePlay} className="flex-1 bg-green-600 hover:bg-green-700 text-white px-3 py-1.5 rounded-md text-sm flex items-center justify-center gap-2">
                <i className="fas fa-play"></i> {status === 'paused' ? 'Resume' : 'Speak'}
            </button>
        )}
        {status === 'playing' && (
            <button onClick={handlePause} className="flex-1 bg-yellow-500 hover:bg-yellow-600 text-white px-3 py-1.5 rounded-md text-sm flex items-center justify-center gap-2">
                <i className="fas fa-pause"></i> Pause
            </button>
        )}
        {(status === 'playing' || status === 'paused') && (
            <button onClick={handleStop} className="bg-red-600 hover:bg-red-700 text-white px-3 py-1.5 rounded-md text-sm flex items-center justify-center gap-2">
                <i className="fas fa-stop"></i> Stop
            </button>
        )}
    </div>
  );
};