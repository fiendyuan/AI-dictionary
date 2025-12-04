import React, { useState } from 'react';
import { SupportedLanguage, type DictionaryEntry, type SavedWord, type ChatMessage } from '../types';
import TTSButton from './TTSButton';
import { geminiService } from '../services/geminiService';

interface Props {
  entry: DictionaryEntry;
  targetLang: SupportedLanguage;
  nativeLang: SupportedLanguage;
  onSave: (entry: DictionaryEntry) => void;
  isSaved: boolean;
}

const ResultCard: React.FC<Props> = ({ entry, targetLang, nativeLang, onSave, isSaved }) => {
  const [chatOpen, setChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [loadingChat, setLoadingChat] = useState(false);

  const handleChatSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const userMsg: ChatMessage = { role: 'user', text: chatInput };
    setChatHistory(prev => [...prev, userMsg]);
    setChatInput('');
    setLoadingChat(true);

    try {
      const response = await geminiService.chatAboutWord(
        chatHistory,
        userMsg.text,
        entry.word,
        nativeLang,
        targetLang
      );
      setChatHistory(prev => [...prev, { role: 'model', text: response }]);
    } catch (err) {
      console.error(err);
      setChatHistory(prev => [...prev, { role: 'model', text: "Sorry, I couldn't reply right now." }]);
    } finally {
      setLoadingChat(false);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto pb-24 animate-fade-in">
      {/* Header Image & Word */}
      <div className="bg-white rounded-3xl overflow-hidden shadow-xl border-b-4 border-gray-100">
        <div className="h-48 w-full bg-gray-100 relative flex items-center justify-center overflow-hidden">
          {entry.imageUrl ? (
             <img src={entry.imageUrl} alt={entry.word} className="w-full h-full object-cover" />
          ) : (
             <div className="text-gray-400 font-bold text-xl">Generating Visual...</div>
          )}
          <button 
            onClick={() => onSave(entry)}
            className={`absolute top-4 right-4 p-3 rounded-full shadow-lg transition-colors ${isSaved ? 'bg-pop-yellow text-black' : 'bg-white text-gray-400 hover:text-pop-yellow'}`}
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill={isSaved ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path></svg>
          </button>
        </div>
        
        <div className="p-6">
          <div className="flex items-center gap-4 mb-2">
            <h1 className="text-4xl font-extrabold text-gray-800">{entry.word}</h1>
            <TTSButton text={entry.word} lang={targetLang} size="lg" />
          </div>
          <p className="text-xl text-gray-600 font-medium mb-6">{entry.explanation}</p>

          {/* Usage Note */}
          <div className="bg-pop-purple/10 p-5 rounded-2xl mb-6 border border-pop-purple/20">
            <div className="flex items-center gap-2 mb-2 text-pop-purple font-bold uppercase text-xs tracking-wider">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
              Quick Tip
            </div>
            <p className="text-gray-800 italic leading-relaxed">"{entry.usageNote}"</p>
          </div>

          {/* Examples */}
          <div className="space-y-4 mb-6">
            <h3 className="text-lg font-bold text-gray-800">Examples</h3>
            {entry.examples.map((ex, idx) => (
              <div key={idx} className="p-4 bg-gray-50 rounded-xl border border-gray-100 hover:border-pop-teal/30 transition-colors">
                <div className="flex justify-between items-start gap-3">
                    <div>
                        <p className="text-lg font-semibold text-gray-800 mb-1">{ex.text}</p>
                        <p className="text-gray-500">{ex.translation}</p>
                    </div>
                    <TTSButton text={ex.text} lang={targetLang} size="sm" />
                </div>
              </div>
            ))}
          </div>

           {/* Related */}
           {entry.relatedWords.length > 0 && (
            <div className="mb-6">
                 <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-2">Related</h3>
                 <div className="flex flex-wrap gap-2">
                    {entry.relatedWords.map((w, i) => (
                        <span key={i} className="px-3 py-1 bg-gray-100 rounded-full text-gray-600 font-medium text-sm border border-gray-200">{w}</span>
                    ))}
                 </div>
            </div>
           )}

          {/* Chat Toggle */}
          <div className="mt-8 border-t pt-6">
            <button 
                onClick={() => setChatOpen(!chatOpen)}
                className="w-full py-3 bg-pop-bg text-gray-600 font-bold rounded-xl hover:bg-gray-200 transition-colors flex items-center justify-center gap-2"
            >
                {chatOpen ? 'Hide Chat' : 'Ask AI about this word'}
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
            </button>

            {chatOpen && (
                <div className="mt-4 bg-white border-2 border-gray-100 rounded-2xl p-4">
                    <div className="max-h-60 overflow-y-auto mb-4 space-y-3 p-2">
                        {chatHistory.length === 0 && <p className="text-center text-gray-400 text-sm">Ask anything! e.g., "Is this formal?" or "Use it in a joke".</p>}
                        {chatHistory.map((msg, i) => (
                            <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-[85%] p-3 rounded-2xl text-sm ${msg.role === 'user' ? 'bg-pop-purple text-white rounded-br-none' : 'bg-gray-100 text-gray-800 rounded-bl-none'}`}>
                                    {msg.text}
                                </div>
                            </div>
                        ))}
                         {loadingChat && <div className="text-xs text-gray-400 animate-pulse ml-2">Typing...</div>}
                    </div>
                    <form onSubmit={handleChatSubmit} className="flex gap-2">
                        <input 
                            type="text" 
                            className="flex-1 p-3 bg-gray-50 rounded-xl border border-gray-200 focus:outline-none focus:border-pop-purple"
                            placeholder="Type your question..."
                            value={chatInput}
                            onChange={(e) => setChatInput(e.target.value)}
                        />
                        <button type="submit" className="bg-pop-purple text-white p-3 rounded-xl hover:bg-pop-purple/90">
                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
                        </button>
                    </form>
                </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResultCard;