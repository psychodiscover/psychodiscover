


import React, { useState, useEffect } from 'react';
import Layout from './components/Layout';
import TestRunner from './components/TestRunner';
import ResultsView from './components/ResultsView';
import FunZone from './components/FunZone';
import LoginModal from './components/LoginModal';
import ProfileView from './components/ProfileView';
import { generateTestAnalysis } from './services/geminiService';
import { 
  getUserProfile, 
  saveUserProfile, 
  updateUserResults, 
  soundService
} from './services/appServices';
import { LanguageCode, TestConfig, TestResult, UserProfile } from './types';
import { TRANSLATIONS, TESTS, DAILY_TIPS } from './constants';
import * as Icons from 'lucide-react';
import { Search, Sparkles } from 'lucide-react';

type ViewState = 'home' | 'tests' | 'taking_test' | 'results' | 'fun_zone' | 'profile';

const getInitialTheme = (): 'light' | 'dark' => {
  if (typeof localStorage !== 'undefined' && localStorage.getItem('theme')) {
    return localStorage.getItem('theme') as 'light' | 'dark';
  }
  if (typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches) {
    return 'dark';
  }
  return 'light';
};

const getInitialLanguage = (): LanguageCode => {
  if (typeof navigator !== 'undefined' && navigator.language) {
    const lang = navigator.language.split('-')[0];
    if (['ar', 'fr', 'zh', 'es', 'de', 'ru'].includes(lang)) return lang as LanguageCode;
  }
  return 'en';
};

const App: React.FC = () => {
  const [language, setLanguage] = useState<LanguageCode>(getInitialLanguage);
  const [view, setView] = useState<ViewState>('home');
  const [selectedTest, setSelectedTest] = useState<TestConfig | null>(null);
  const [result, setResult] = useState<TestResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>(getInitialTheme);
  
  // New State
  const [user, setUser] = useState<UserProfile | null>(null);
  const [showLogin, setShowLogin] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [notifications, setNotifications] = useState<string[]>([]);
  const [newBadge, setNewBadge] = useState<string | null>(null);

  const t = TRANSLATIONS[language];
  const currentTests = TESTS[language];

  // Daily Tip Logic
  const dateHash = new Date().getDate() % DAILY_TIPS.length;
  const dailyTip = DAILY_TIPS[dateHash];

  useEffect(() => {
    // Load User
    const loadedUser = getUserProfile();
    if (loadedUser) setUser(loadedUser);

    // Initial Notification
    setTimeout(() => {
        setNotifications(prev => ["Welcome! Check out the new tests.", "Daily Tip is ready!"]);
        soundService.playNotification();
    }, 2000);
  }, []);

  // Apply Theme
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const handleLogin = (name: string, email: string) => {
    const newUser: UserProfile = {
      name,
      email,
      results: [],
      badges: [],
      joinDate: new Date().toISOString()
    };
    setUser(newUser);
    saveUserProfile(newUser);
    setShowLogin(false);
    soundService.playSuccess();
  };

  const handleUpdateUser = (updatedUser: UserProfile) => {
    setUser(updatedUser);
    saveUserProfile(updatedUser);
  };

  const handleStartTest = (test: TestConfig) => {
    setSelectedTest(test);
    setView('taking_test');
  };

  const handleTestComplete = async (answers: Record<number, string>) => {
    if (!selectedTest) return;
    
    setIsAnalyzing(true);
    
    // Call Gemini API
    const analysisData = await generateTestAnalysis(selectedTest, answers, language);
    
    const finalResult: TestResult = {
      testId: selectedTest.id,
      testTitle: selectedTest.title,
      answers,
      timestamp: new Date().toISOString(),
      language: language,
      analysis: analysisData.text,
      scores: analysisData.scores
    };

    setResult(finalResult);

    // Save Result & Check Badges
    const { profile, newBadges } = updateUserResults(finalResult);
    setUser(profile);
    
    if (newBadges.length > 0) {
      newBadges.forEach(b => {
         setNotifications(prev => [...prev, `${t.achievementUnlocked} ${b.title[language]}`]);
         setNewBadge(b.title[language]);
         soundService.playSuccess();
      });
      setTimeout(() => setNewBadge(null), 4000);
    }

    setIsAnalyzing(false);
    setView('results');
  };

  const handleRegenerateAnalysis = async () => {
    if (!selectedTest || !result) return;
    setIsAnalyzing(true);
    const analysisData = await generateTestAnalysis(selectedTest, result.answers, language);
    setResult({ ...result, analysis: analysisData.text, scores: analysisData.scores, language: language });
    setIsAnalyzing(false);
  };

  const getIcon = (iconName: string) => {
    const IconComponent = (Icons as any)[iconName] || Icons.HelpCircle;
    return <IconComponent className="w-8 h-8 text-white" />;
  };

  // Recommendation Logic
  const recommendedTests = currentTests.filter(t => 
    user?.results.length === 0 ? true : !user?.results.find(r => r.testId === t.id)
  ).slice(0, 2);

  const filteredTests = currentTests.filter(test => 
    test.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
    test.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Layout 
      setLanguage={setLanguage} 
      language={language} 
      setView={setView}
      theme={theme}
      toggleTheme={() => setTheme(prev => prev === 'light' ? 'dark' : 'light')}
      user={user}
      onLoginClick={() => setShowLogin(true)}
      notifications={notifications}
    >
      {/* Badge Toast */}
      {newBadge && (
        <div className="fixed top-20 right-4 bg-yellow-400 text-yellow-900 px-6 py-4 rounded-xl shadow-2xl z-[100] animate-fade-in-up flex items-center gap-3">
          <span className="text-2xl">🏆</span>
          <div>
            <h4 className="font-bold">{t.achievementUnlocked}</h4>
            <p className="text-sm">{newBadge}</p>
          </div>
        </div>
      )}

      {/* HOME VIEW */}
      {view === 'home' && (
        <div className="animate-fade-in pb-12">
          {/* Daily Tip Widget */}
          <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-3 text-center text-sm font-medium">
             <span className="opacity-80 uppercase tracking-wider text-xs mr-2">{t.dailyTip}:</span> 
             "{dailyTip.content[language]}"
          </div>

          {/* Hero */}
          <div className="relative bg-white dark:bg-gray-800 overflow-hidden">
            <div className="max-w-7xl mx-auto py-16 px-4 sm:px-6 lg:px-8 text-center lg:text-left rtl:lg:text-right flex flex-col lg:flex-row items-center">
               <div className="lg:w-1/2 z-10">
                 <h1 className="text-4xl font-extrabold text-gray-900 dark:text-white sm:text-5xl md:text-6xl mb-6">
                    <span className="block">{t.title}</span>
                    <span className="block text-primary">{t.subtitle}</span>
                 </h1>
                 <p className="text-lg text-gray-500 dark:text-gray-400 mb-8 max-w-xl mx-auto lg:mx-0">
                    {t.heroDescription}
                 </p>
                 <button onClick={() => setView('tests')} className="px-8 py-4 bg-primary text-white rounded-xl font-bold shadow-lg hover:bg-indigo-700 transition transform hover:scale-105">
                    {t.startBtn}
                 </button>
               </div>
               <div className="lg:w-1/2 mt-10 lg:mt-0 relative">
                  <div className="absolute inset-0 bg-primary opacity-10 blur-3xl rounded-full"></div>
                  <img src="https://picsum.photos/seed/psych/600/400" alt="Psychology" className="rounded-3xl shadow-2xl relative z-10 rotate-2 hover:rotate-0 transition duration-500" />
               </div>
            </div>
          </div>

          {/* Recommended Section */}
          <div className="max-w-7xl mx-auto px-4 mt-12">
             <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
               <Sparkles className="text-yellow-500" /> {t.recommended}
             </h3>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {recommendedTests.map(test => (
                  <div key={test.id} onClick={() => handleStartTest(test)} className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow hover:shadow-lg transition cursor-pointer flex items-center gap-4 border border-gray-100 dark:border-gray-700">
                     <div className={`${test.color} p-4 rounded-xl text-white`}>{getIcon(test.icon)}</div>
                     <div>
                        <h4 className="font-bold text-gray-900 dark:text-white">{test.title}</h4>
                        <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-1">{test.description}</p>
                     </div>
                  </div>
                ))}
             </div>
          </div>
        </div>
      )}

      {/* TEST MENU */}
      {view === 'tests' && (
        <div className="max-w-7xl mx-auto px-4 py-12 animate-fade-in">
          <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
             <h2 className="text-3xl font-bold text-gray-900 dark:text-white">{t.tests}</h2>
             <div className="relative w-full md:w-64">
                <Search className="absolute left-3 rtl:right-3 top-3 text-gray-400" size={18} />
                <input 
                  type="text" 
                  placeholder={t.searchTests} 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 rtl:pr-10 rtl:pl-4 pr-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary focus:outline-none"
                />
             </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredTests.map((test) => (
              <div 
                key={test.id} 
                className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 overflow-hidden cursor-pointer flex flex-col border border-transparent dark:border-gray-700"
                onClick={() => handleStartTest(test)}
              >
                <div className={`${test.color} p-6 flex items-center justify-center h-32`}>
                   {getIcon(test.icon)}
                </div>
                <div className="p-6 flex-grow flex flex-col justify-between">
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">{test.title}</h3>
                    <p className="text-gray-600 dark:text-gray-400 mb-4 text-sm">{test.description}</p>
                  </div>
                  <button className="w-full mt-4 py-2 px-4 rounded-lg border-2 border-gray-100 dark:border-gray-600 text-primary dark:text-indigo-400 font-semibold hover:border-primary hover:bg-indigo-50 dark:hover:bg-gray-700 transition-colors">
                    {t.startTest}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAKING TEST */}
      {view === 'taking_test' && selectedTest && (
        <TestRunner 
          test={selectedTest} 
          onComplete={handleTestComplete} 
          language={language}
          translations={t}
        />
      )}

      {/* LOADING */}
      {isAnalyzing && (
        <div className="fixed inset-0 bg-white/90 dark:bg-gray-900/90 z-50 flex flex-col items-center justify-center animate-fade-in backdrop-blur-sm">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4"></div>
          <h2 className="text-2xl font-bold text-gray-800 dark:text-white">{t.loading}</h2>
          <p className="text-gray-500 dark:text-gray-400 mt-2">Running Neural Analysis...</p>
        </div>
      )}

      {/* RESULTS */}
      {view === 'results' && result && selectedTest && (
        <ResultsView 
          result={result} 
          testConfig={selectedTest} 
          translations={t}
          onRetry={() => setView('tests')}
          theme={theme}
          onRegenerate={handleRegenerateAnalysis}
          language={language}
        />
      )}

      {/* FUN ZONE */}
      {view === 'fun_zone' && <FunZone language={language} translations={t} />}

      {/* PROFILE */}
      {view === 'profile' && user && (
        <ProfileView 
          user={user} 
          translations={t} 
          language={language} 
          onUpdateUser={handleUpdateUser}
        />
      )}

      {/* LOGIN MODAL */}
      {showLogin && (
        <LoginModal 
          onClose={() => setShowLogin(false)} 
          onLogin={handleLogin}
          translations={t}
        />
      )}
    </Layout>
  );
};

export default App;