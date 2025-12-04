import React, { useState } from 'react';
import { geminiService } from '../services/geminiService';
import { SupportedLanguage } from '../types';

interface Props {
  text: string;
  lang: SupportedLanguage;
  size?: 'sm' | 'md' | 'lg';
}

const TTSButton: React.FC<Props> = ({ text, lang, size = 'md' }) => {
  const [isPlaying, setIsPlaying] = useState(false);

  const handlePlay = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isPlaying) return;
    setIsPlaying(true);
    try {
      await geminiService.speakText(text, lang);
    } finally {
      // Small timeout to reset icon, as the audio plays async
      setTimeout(() => setIsPlaying(false), 2000);
    }
  };

  const sizeClasses = {
    sm: 'w-6 h-6',
    md: 'w-10 h-10',
    lg: 'w-12 h-12'
  };

  const iconSizes = {
    sm: '12',
    md: '20',
    lg: '24'
  };

  return (
    <button
      onClick={handlePlay}
      className={`${sizeClasses[size]} rounded-full bg-pop-teal/20 text-pop-teal hover:bg-pop-teal hover:text-white transition-all flex items-center justify-center flex-shrink-0`}
      aria-label="Play pronunciation"
    >
      {isPlaying ? (
        <span className="animate-pulse">
          <svg xmlns="http://www.w3.org/2000/svg" width={iconSizes[size]} height={iconSizes[size]} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v20"/><path d="M2 12h20"/><path d="M7 7l10 10"/><path d="M17 7l-10 10"/></svg>
        </span>
      ) : (
        <svg xmlns="http://www.w3.org/2000/svg" width={iconSizes[size]} height={iconSizes[size]} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
          <path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path>
          <path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path>
        </svg>
      )}
    </button>
  );
};

export default TTSButton;