import React, { useState } from 'react';
import { SupportedLanguage, type SavedWord } from '../types';
import TTSButton from './TTSButton';
import { geminiService } from '../services/geminiService';

interface Props {
  words: SavedWord[];
  targetLang: SupportedLanguage;
  nativeLang: SupportedLanguage;
}

const NotebookView: React.FC<Props> = ({ words, targetLang, nativeLang }) => {
  const [story, setStory] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);

  const handleGenerateStory = async () => {
    if (words.length < 2) return;
    setGenerating(true);
    setStory(null);
    try {
      const wordList = words.map(w => w.word);
      const result = await geminiService.generateStory(wordList, nativeLang, targetLang);
      setStory(result);
    } catch (e) {
      console.error(e);
    } finally {
      setGenerating(false);
    }
  };

  if (words.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-center px-6">
        <div className="text-6xl mb-4">📓</div>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Notebook Empty</h2>
        <p className="text-gray-500">Search for words and tap the bookmark icon to save them here!</p>
      </div>
    );
  }

  return (
    <div className="pb-24 animate-fade-in max-w-2xl mx-auto">
      <div className="flex justify-between items-center mb-6">
         <h2 className="text-2xl font-bold text-gray-800">My Words ({words.length})</h2>
         <button 
           onClick={handleGenerateStory}
           disabled={words.length < 2 || generating}
           className={`px-4 py-2 rounded-xl font-bold text-white shadow-lg transition-transform active:scale-95 ${words.length < 2 ? 'bg-gray-300' : 'bg-gradient-to-r from-pop-orange to-pink-500'}`}
         >
           {generating ? 'Weaving Magic...' : '✨ Create Story'}
         </button>
      </div>

      {story && (
        <div className="mb-8 bg-white p-6 rounded-3xl shadow-xl border-2 border-pop-yellow">
           <h3 className="text-xl font-bold text-pop-orange mb-3">AI Story Time</h3>
           <div className="whitespace-pre-wrap text-gray-700 leading-relaxed font-medium">
             {story}
           </div>
           <button onClick={() => setStory(null)} className="mt-4 text-sm text-gray-400 hover:text-gray-600 underline">Close Story</button>
        </div>
      )}

      <div className="space-y-4">
        {words.map((w) => (
          <div key={w.id} className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex gap-4 items-center">
            {w.imageUrl && (
              <img src={w.imageUrl} alt={w.word} className="w-16 h-16 rounded-xl object-cover bg-gray-100" />
            )}
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <h3 className="text-xl font-bold text-gray-800">{w.word}</h3>
                <TTSButton text={w.word} lang={targetLang} size="sm" />
              </div>
              <p className="text-gray-500 text-sm line-clamp-1">{w.explanation}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default NotebookView;