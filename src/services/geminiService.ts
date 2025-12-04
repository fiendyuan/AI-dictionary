import { GoogleGenAI, Type, Modality } from "@google/genai";
import { SupportedLanguage, type DictionaryEntry, type ExampleSentence } from "../types";

// Helper for audio decoding
const decodeAudioData = async (
  base64String: string,
  audioContext: AudioContext
): Promise<AudioBuffer> => {
  const binaryString = atob(base64String);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return await audioContext.decodeAudioData(bytes.buffer);
};

export class GeminiService {
  private ai: GoogleGenAI;
  private audioContext: AudioContext | null = null;

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  }

  private getAudioContext() {
    if (!this.audioContext) {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({
        sampleRate: 24000,
      });
    }
    return this.audioContext;
  }

  async lookupWord(
    word: string,
    nativeLang: SupportedLanguage,
    targetLang: SupportedLanguage
  ): Promise<Omit<DictionaryEntry, 'imageUrl'>> {
    
    const prompt = `
      User Input: "${word}"
      Target Language: ${targetLang}
      User's Native Language: ${nativeLang}

      Task: Provide a dictionary entry.
      1. Explanation: Natural language definition in ${nativeLang}.
      2. Examples: 2 examples in ${targetLang} with ${nativeLang} translation.
      3. Usage Note: A casual, witty, "friend-to-friend" explanation in ${nativeLang}. Cover cultural context, nuance, or tone. keep it short and fun. NOT textbook style.
      4. Related: Synonyms or commonly confused words.
    `;

    const response = await this.ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            explanation: { type: Type.STRING },
            examples: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  text: { type: Type.STRING },
                  translation: { type: Type.STRING },
                },
              },
            },
            usageNote: { type: Type.STRING },
            relatedWords: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
          },
          required: ["explanation", "examples", "usageNote", "relatedWords"],
        },
      },
    });

    if (!response.text) throw new Error("No text response");
    const data = JSON.parse(response.text);

    return {
      word, // Keep original input or use detected lemma? keeping input for now
      explanation: data.explanation,
      examples: data.examples,
      usageNote: data.usageNote,
      relatedWords: data.relatedWords,
    };
  }

  async generateVisual(word: string): Promise<string | undefined> {
    try {
      const response = await this.ai.models.generateContent({
        model: "gemini-2.5-flash-image",
        contents: `A simple, colorful, flat vector art style illustration representing the concept of: "${word}". Bright colors, minimalistic, icon style.`,
        config: {
           // No specific config needed for simple generation beyond model choice
        }
      });

      for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
          return `data:image/png;base64,${part.inlineData.data}`;
        }
      }
    } catch (e) {
      console.error("Image generation failed", e);
      return undefined; 
    }
    return undefined;
  }

  async speakText(text: string, language: SupportedLanguage): Promise<void> {
    const ctx = this.getAudioContext();
    // Resume context if suspended (browser policy)
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }

    try {
        // Mapping languages to available voices or defaults
        // Note: The API supports specific voices, but we'll stick to a generic request 
        // and let the model infer or use a default compatible voice if specific mapping isn't perfect.
        // Ideally we would map SupportedLanguage to specific 'voiceName' if the API requires strict mapping.
        // For 'gemini-2.5-flash-preview-tts', we use 'Puck' or 'Kore' as generic good voices.
        
      const response = await this.ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text: text }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Puck' }, // Puck is usually clear
            },
          },
        },
      });

      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      
      if (base64Audio) {
        const audioBuffer = await decodeAudioData(base64Audio, ctx);
        const source = ctx.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(ctx.destination);
        source.start();
      }
    } catch (e) {
      console.error("TTS failed", e);
    }
  }

  async generateStory(words: string[], nativeLang: SupportedLanguage, targetLang: SupportedLanguage): Promise<string> {
    const prompt = `
      Create a short, fun, and cohesive story in ${targetLang} using these words: ${words.join(', ')}.
      Then, provide a translation in ${nativeLang}.
      Format:
      [Story in ${targetLang}]
      
      ---
      
      [Translation in ${nativeLang}]
    `;
    
    const response = await this.ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });
    
    return response.text || "Could not generate story.";
  }

  async chatAboutWord(
    history: {role: 'user' | 'model', text: string}[], 
    currentMessage: string,
    contextWord: string,
    nativeLang: SupportedLanguage,
    targetLang: SupportedLanguage
  ): Promise<string> {
    const systemPrompt = `
      You are a helpful language tutor assistant. 
      The user is asking about the word/phrase: "${contextWord}".
      Target Language: ${targetLang}.
      User's Native Language: ${nativeLang}.
      Answer concisely and clearly. Explanation should be in ${nativeLang}, but examples in ${targetLang}.
    `;

    const chat = this.ai.chats.create({
      model: "gemini-2.5-flash",
      config: { systemInstruction: systemPrompt },
      history: history.map(h => ({
        role: h.role,
        parts: [{ text: h.text }]
      }))
    });

    const result = await chat.sendMessage({ message: currentMessage });
    return result.text;
  }
}

export const geminiService = new GeminiService();