import React, { useState } from 'react';
import { SupportedLanguage, type SavedWord } from '../types';

interface Props {
  words: SavedWord[];
}

const FlashcardDeck: React.FC<Props> = ({ words }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  if (words.length === 0) {
     return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-center px-6">
        <div className="text-6xl mb-4">🎴</div>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">No Cards Yet</h2>
        <p className="text-gray-500">Save words to your notebook to unlock Study Mode.</p>
      </div>
    );
  }

  const currentCard = words[currentIndex];

  const nextCard = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsFlipped(false);
    setTimeout(() => {
        setCurrentIndex((prev) => (prev + 1) % words.length);
    }, 200);
  };

  return (
    <div className="flex flex-col items-center justify-center h-[75vh] max-w-md mx-auto relative pb-20">
      <div className="mb-4 text-gray-500 font-bold uppercase tracking-widest text-sm">
        Card {currentIndex + 1} of {words.length}
      </div>
      
      <div 
        className="w-full h-96 relative perspective-1000 cursor-pointer group"
        onClick={() => setIsFlipped(!isFlipped)}
      >
        <div className={`w-full h-full relative transform-style-3d transition-all duration-500 ease-out ${isFlipped ? 'rotate-y-180' : ''}`}>
          
          {/* Front */}
          <div className="absolute w-full h-full bg-white rounded-3xl shadow-2xl border-b-8 border-pop-purple flex flex-col items-center justify-center p-8 backface-hidden z-10">
            {currentCard.imageUrl && (
              <img src={currentCard.imageUrl} alt="visual hint" className="w-32 h-32 mb-6 rounded-full object-cover shadow-inner" />
            )}
            <h2 className="text-4xl font-extrabold text-gray-800 mb-2 text-center">{currentCard.word}</h2>
            <p className="text-gray-400 text-sm mt-4">Tap to reveal</p>
          </div>

          {/* Back */}
          <div className="absolute w-full h-full bg-pop-purple text-white rounded-3xl shadow-2xl border-b-8 border-purple-800 flex flex-col items-center justify-center p-8 backface-hidden rotate-y-180">
            <h3 className="text-2xl font-bold mb-4 text-center">{currentCard.explanation}</h3>
            {currentCard.examples[0] && (
               <div className="bg-white/10 p-4 rounded-xl backdrop-blur-sm w-full">
                  <p className="italic text-center text-lg">"{currentCard.examples[0].text}"</p>
               </div>
            )}
          </div>
        </div>
      </div>

      <button 
        onClick={nextCard}
        className="mt-8 px-8 py-3 bg-white text-gray-800 font-bold rounded-full shadow-lg hover:shadow-xl active:scale-95 transition-all border border-gray-100 flex items-center gap-2"
      >
        Next Card
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="M12 5l7 7-7 7"/></svg>
      </button>
    </div>
  );
};

export default FlashcardDeck;