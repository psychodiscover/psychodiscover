

export type LanguageCode = 'en' | 'ar' | 'fr' | 'zh' | 'ru' | 'es' | 'de';

export interface Translation {
  title: string;
  subtitle: string;
  startBtn: string;
  features: string;
  tests: string;
  funZone: string;
  results: string;
  loading: string;
  share: string;
  tryAnother: string;
  chatTitle: string;
  storyTitle: string;
  home: string;
  privacy: string;
  terms: string;
  contact: string;
  footerSlogan: string;
  heroDescription: string;
  whyChoose: string;
  aiAnalysisTitle: string;
  aiAnalysisDesc: string;
  multilingualTitle: string;
  multilingualDesc: string;
  interactiveTitle: string;
  interactiveDesc: string;
  question: string;
  previous: string;
  next: string;
  finish: string;
  traitProfile: string;
  devTipTitle: string;
  devTipDesc: string;
  savePdf: string;
  continueJourney: string;
  typeMessage: string;
  thinking: string;
  theEnd: string;
  restartStory: string;
  startTest: string;
  // New features
  profile: string;
  login: string;
  logout: string;
  badges: string;
  history: string;
  dailyTip: string;
  searchTests: string;
  recommended: string;
  soundOn: string;
  soundOff: string;
  notifications: string;
  noNotifications: string;
  globalAvg: string;
  locked: string;
  achievementUnlocked: string;
  welcomeBack: string;
  guest: string;
}

export interface Question {
  id: number;
  text: string;
  options: { value: string; label: string; score?: any }[];
  category: string;
}

export interface TestConfig {
  id: string;
  title: string;
  description: string;
  icon: string;
  questions: Question[];
  color: string;
  tags?: string[];
}

export interface TestResult {
  testId: string;
  testTitle?: string;
  answers: Record<number, string>; // questionId -> value
  analysis?: string; // Markdown from Gemini
  scores?: { name: string; value: number }[];
  timestamp: string;
  language?: LanguageCode; // The language this result was generated in
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export interface Badge {
  id: string;
  icon: string;
  title: Record<LanguageCode, string>;
  description: Record<LanguageCode, string>;
  condition: (user: UserProfile) => boolean;
}

export interface UserProfile {
  name: string;
  email?: string;
  avatar?: string;
  results: TestResult[];
  badges: string[]; // Badge IDs
  joinDate: string;
}

export interface DailyTip {
  id: number;
  content: Record<LanguageCode, string>;
}