import React, { useState, useEffect } from 'react';
import { SupportedLanguage, type UserSettings, type DictionaryEntry, type SavedWord } from './types';
import LanguageSelector from './components/LanguageSelector';
import ResultCard from './components/ResultCard';
import NotebookView from './components/NotebookView';
import FlashcardDeck from './components/FlashcardDeck';
import { geminiService } from './services/geminiService';

type View = 'onboarding' | 'search' | 'result' | 'notebook' | 'study';

const App: React.FC = () => {
  const [settings, setSettings] = useState<UserSettings>(() => {
    const saved = localStorage.getItem('lingopop_settings');
    return saved ? JSON.parse(saved) : {
      nativeLanguage: SupportedLanguage.English,
      targetLanguage: SupportedLanguage.Spanish,
      onboardingComplete: false
    };
  });

  const [notebook, setNotebook] = useState<SavedWord[]>(() => {
    const saved = localStorage.getItem('lingopop_notebook');
    return saved ? JSON.parse(saved) : [];
  });

  const [view, setView] = useState<View>(settings.onboardingComplete ? 'search' : 'onboarding');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentResult, setCurrentResult] = useState<DictionaryEntry | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    localStorage.setItem('lingopop_settings', JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem('lingopop_notebook', JSON.stringify(notebook));
  }, [notebook]);

  const completeOnboarding = () => {
    setSettings(prev => ({ ...prev, onboardingComplete: true }));
    setView('search');
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setLoading(true);
    setCurrentResult(null);
    setView('result');

    try {
      // Parallelize requests for speed where possible, but dependent logic first
      const textData = await geminiService.lookupWord(searchQuery, settings.nativeLanguage, settings.targetLanguage);
      
      // We render text first then fetch image in background usually, but here we wait for MVP simplicity
      // Or we can start image generation parallel
      const imagePromise = geminiService.generateVisual(textData.word);
      
      const [imageUrl] = await Promise.all([imagePromise]);
      
      const entry: DictionaryEntry = {
        ...textData,
        imageUrl: imageUrl, // Can be undefined
      };

      setCurrentResult(entry);
    } catch (err) {
      console.error(err);
      // Handle error visually
      setView('search'); // Fallback
      alert("Oops! The AI got confused. Try again?");
    } finally {
      setLoading(false);
    }
  };

  const toggleSave = (entry: DictionaryEntry) => {
    const exists = notebook.find(w => w.word === entry.word);
    if (exists) {
      setNotebook(prev => prev.filter(w => w.word !== entry.word));
    } else {
      setNotebook(prev => [{ ...entry, id: Date.now().toString(), timestamp: Date.now() }, ...prev]);
    }
  };

  // Views

  if (view === 'onboarding') {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-pop-bg">
        <div className="bg-white p-8 rounded-3xl shadow-xl w-full max-w-md border-b-8 border-pop-yellow">
          <h1 className="text-4xl font-extrabold text-center mb-2 text-gray-800">Welcome to LingoPop! 🍭</h1>
          <p className="text-gray-500 text-center mb-8">Let's set up your language journey.</p>
          
          <div className="space-y-6">
            <LanguageSelector 
              label="I speak..." 
              value={settings.nativeLanguage} 
              onChange={(l) => setSettings(s => ({...s, nativeLanguage: l}))} 
            />
            <LanguageSelector 
              label="I want to learn..." 
              value={settings.targetLanguage} 
              onChange={(l) => setSettings(s => ({...s, targetLanguage: l}))} 
            />
            
            <button 
              onClick={completeOnboarding}
              className="w-full py-4 mt-4 bg-pop-yellow text-black font-bold text-xl rounded-xl shadow-lg hover:shadow-xl hover:translate-y-[-2px] transition-all active:translate-y-0"
            >
              Let's Go! 🚀
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-pop-bg font-sans text-gray-800 pb-20">
      {/* Top Bar */}
      <div className="p-4 flex justify-between items-center sticky top-0 bg-pop-bg/95 backdrop-blur-sm z-20">
        <div className="font-extrabold text-2xl tracking-tight flex items-center gap-2" onClick={() => setView('search')}>
            <span className="text-3xl">🍭</span> LingoPop
        </div>
        <div className="text-xs font-bold px-3 py-1 bg-white rounded-full border border-gray-200 shadow-sm text-gray-500">
            {settings.targetLanguage}
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 pt-2">
        {/* Search Bar - Always Visible in 'search' or 'result' mode if not loading */}
        {(view === 'search' || view === 'result') && !loading && (
          <form onSubmit={handleSearch} className="mb-8 relative z-10">
            <input
              type="text"
              placeholder={`Type a word in ${settings.targetLanguage} or ${settings.nativeLanguage}...`}
              className="w-full p-5 pl-6 pr-14 rounded-full border-none shadow-xl text-lg font-semibold focus:ring-4 focus:ring-pop-teal/30 outline-none transition-shadow"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <button 
                type="submit" 
                className="absolute right-3 top-3 p-2 bg-pop-teal text-white rounded-full shadow-md hover:bg-pop-teal/90 transition-colors"
            >
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            </button>
          </form>
        )}

        {/* Content Area */}
        <main>
          {loading && (
            <div className="flex flex-col items-center justify-center pt-20">
               <div className="w-16 h-16 border-4 border-pop-yellow border-t-pop-orange rounded-full animate-spin mb-4"></div>
               <p className="font-bold text-gray-400 animate-pulse">Cooking up a definition...</p>
            </div>
          )}

          {!loading && view === 'search' && !currentResult && (
             <div className="text-center mt-20 opacity-50">
                <div className="text-8xl mb-4">✨</div>
                <p className="font-bold text-xl">Type anything above!</p>
             </div>
          )}

          {!loading && view === 'result' && currentResult && (
            <ResultCard 
                entry={currentResult} 
                nativeLang={settings.nativeLanguage}
                targetLang={settings.targetLanguage}
                onSave={toggleSave}
                isSaved={!!notebook.find(w => w.word === currentResult.word)}
            />
          )}

          {view === 'notebook' && (
            <NotebookView 
                words={notebook} 
                nativeLang={settings.nativeLanguage}
                targetLang={settings.targetLanguage}
            />
          )}

          {view === 'study' && (
            <FlashcardDeck words={notebook} />
          )}
        </main>
      </div>

      {/* Bottom Nav */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 flex justify-around p-3 pb-6 shadow-[0_-5px_20px_rgba(0,0,0,0.05)] z-50">
        <button 
            onClick={() => setView('search')} 
            className={`p-2 rounded-xl transition-colors flex flex-col items-center gap-1 w-16 ${view === 'search' || view === 'result' ? 'text-pop-teal' : 'text-gray-400 hover:text-gray-600'}`}
        >
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            <span className="text-[10px] font-bold uppercase">Search</span>
        </button>
        <button 
            onClick={() => setView('notebook')} 
            className={`p-2 rounded-xl transition-colors flex flex-col items-center gap-1 w-16 ${view === 'notebook' ? 'text-pop-orange' : 'text-gray-400 hover:text-gray-600'}`}
        >
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>
            <span className="text-[10px] font-bold uppercase">Notebook</span>
        </button>
        <button 
            onClick={() => setView('study')} 
            className={`p-2 rounded-xl transition-colors flex flex-col items-center gap-1 w-16 ${view === 'study' ? 'text-pop-purple' : 'text-gray-400 hover:text-gray-600'}`}
        >
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
            <span className="text-[10px] font-bold uppercase">Study</span>
        </button>
      </nav>
    </div>
  );
};

export default App;