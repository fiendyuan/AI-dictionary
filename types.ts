export enum SupportedLanguage {
  English = 'English',
  Chinese = 'Chinese (Mandarin)',
  Spanish = 'Spanish',
  Hindi = 'Hindi',
  Arabic = 'Arabic',
  Portuguese = 'Portuguese',
  Bengali = 'Bengali',
  Russian = 'Russian',
  Japanese = 'Japanese',
  German = 'German',
}

export interface UserSettings {
  nativeLanguage: SupportedLanguage;
  targetLanguage: SupportedLanguage;
  onboardingComplete: boolean;
}

export interface ExampleSentence {
  text: string;
  translation: string;
}

export interface DictionaryEntry {
  word: string;
  explanation: string; // Natural language explanation in L1
  examples: ExampleSentence[];
  usageNote: string; // Casual, friendly note
  relatedWords: string[]; // Synonyms or confused words
  imageUrl?: string; // Generated image base64 or URL
}

export interface SavedWord extends DictionaryEntry {
  id: string;
  timestamp: number;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}
