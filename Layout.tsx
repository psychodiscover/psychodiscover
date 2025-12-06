
import React, { useEffect, useState, useRef } from 'react';
import { Menu, Home, User, Sparkles, Sun, Moon, X, Globe, Bell, Volume2, VolumeX, LogIn, User as UserIcon } from 'lucide-react';
import { LanguageCode, UserProfile } from '../types';
import { TRANSLATIONS } from '../constants';
import { soundService } from '../services/appServices';

interface LayoutProps {
  children: React.ReactNode;
  setLanguage: (lang: LanguageCode) => void;
  language: LanguageCode;
  setView: (view: any) => void;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  user: UserProfile | null;
  onLoginClick: () => void;
  notifications: string[];
}

const LANGUAGES: { code: LanguageCode; label: string; flag: string }[] = [
  { code: 'en', label: 'English', flag: '🇺🇸' },
  { code: 'ar', label: 'العربية', flag: '🇸🇦' },
  { code: 'fr', label: 'Français', flag: '🇫🇷' },
  { code: 'zh', label: '中文', flag: '🇨🇳' },
  { code: 'es', label: 'Español', flag: '🇪🇸' },
  { code: 'de', label: 'Deutsch', flag: '🇩🇪' },
  { code: 'ru', label: 'Русский', flag: '🇷🇺' },
];

const Layout: React.FC<LayoutProps> = ({ children, setLanguage, language, setView, theme, toggleTheme, user, onLoginClick, notifications }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLangMenuOpen, setIsLangMenuOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const langMenuRef = useRef<HTMLDivElement>(null);

  const t = TRANSLATIONS[language];

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
  }, [language]);

  const toggleSound = () => {
    const muted = soundService.toggleMute();
    setIsMuted(muted);
  };

  const handleNav = (view: string) => {
    soundService.playClick();
    setView(view);
    setIsMenuOpen(false);
  };

  const changeLanguage = (code: LanguageCode) => {
    soundService.playClick();
    setLanguage(code);
    setIsLangMenuOpen(false);
    setIsMenuOpen(false);
  };

  return (
    <div className={`min-h-screen flex flex-col ${language === 'ar' ? 'rtl' : 'ltr'} dark:bg-gray-900 transition-colors duration-300`} dir={language === 'ar' ? 'rtl' : 'ltr'}>
      <header className="bg-white dark:bg-gray-800 shadow-sm sticky top-0 z-50 transition-colors duration-300 border-b border-gray-100 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div 
              className="flex items-center cursor-pointer transform hover:scale-105 transition-transform"
              onClick={() => handleNav('home')}
            >
              <Sparkles className="h-8 w-8 text-secondary mx-2" />
              <span className="font-bold text-xl bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary">
                PsychoDiscover
              </span>
            </div>

            {/* Desktop Nav */}
            <div className="hidden md:flex items-center gap-4">
              <button onClick={() => handleNav('home')} className="text-gray-600 dark:text-gray-300 hover:text-primary dark:hover:text-white transition-colors flex items-center gap-1 font-medium text-sm">
                <Home size={16} /> {t.home}
              </button>
              <button onClick={() => handleNav('tests')} className="text-gray-600 dark:text-gray-300 hover:text-primary dark:hover:text-white transition-colors flex items-center gap-1 font-medium text-sm">
                <User size={16} /> {t.tests}
              </button>
               <button onClick={() => handleNav('fun_zone')} className="text-gray-600 dark:text-gray-300 hover:text-primary dark:hover:text-white transition-colors flex items-center gap-1 font-medium text-sm">
                <Sparkles size={16} /> {t.funZone}
              </button>

              <div className="h-6 w-px bg-gray-300 dark:bg-gray-600 mx-2"></div>

               {/* Sound Toggle */}
              <button onClick={toggleSound} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500 transition-colors">
                {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
              </button>

              {/* Notification Bell */}
              <div className="relative">
                <button onClick={() => setIsNotifOpen(!isNotifOpen)} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500 transition-colors relative">
                   <Bell size={18} />
                   {notifications.length > 0 && <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>}
                </button>
                {isNotifOpen && (
                  <div className="absolute top-10 right-0 w-64 bg-white dark:bg-gray-800 rounded-xl shadow-xl border border-gray-100 dark:border-gray-700 p-2 z-50">
                    <h4 className="text-xs font-bold text-gray-500 uppercase px-2 mb-2">{t.notifications}</h4>
                    {notifications.length === 0 ? (
                      <p className="text-sm text-gray-400 px-2">{t.noNotifications}</p>
                    ) : (
                      notifications.map((n, i) => <div key={i} className="text-sm p-2 hover:bg-gray-50 dark:hover:bg-gray-700 rounded text-gray-700 dark:text-gray-200">{n}</div>)
                    )}
                  </div>
                )}
              </div>

              {/* Language Selector */}
              <div className="relative" ref={langMenuRef}>
                <button 
                  onClick={() => setIsLangMenuOpen(!isLangMenuOpen)}
                  className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300 transition-colors flex items-center gap-1"
                >
                  <Globe size={18} />
                  <span className="text-xs font-bold">{language.toUpperCase()}</span>
                </button>
                
                {isLangMenuOpen && (
                  <div className="absolute top-10 right-0 rtl:right-auto rtl:left-0 mt-2 w-40 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-100 dark:border-gray-700 overflow-hidden z-50 animate-fade-in">
                    {LANGUAGES.map((lang) => (
                      <button
                        key={lang.code}
                        onClick={() => changeLanguage(lang.code)}
                        className={`w-full text-left rtl:text-right px-4 py-2 text-sm flex items-center gap-3 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors
                          ${language === lang.code ? 'text-primary bg-indigo-50 dark:bg-gray-700 font-bold' : 'text-gray-700 dark:text-gray-200'}
                        `}
                      >
                        <span className="text-lg">{lang.flag}</span>
                        {lang.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Theme Toggle */}
              <button
                onClick={toggleTheme}
                className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-yellow-400 transition-colors"
              >
                {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
              </button>

              {/* User Profile / Login */}
              {user ? (
                <button 
                  onClick={() => handleNav('profile')}
                  className="flex items-center gap-2 pl-2 pr-4 py-1.5 bg-gray-100 dark:bg-gray-700 rounded-full hover:bg-gray-200 dark:hover:bg-gray-600 transition"
                >
                  <div className="w-6 h-6 rounded-full overflow-hidden border border-gray-200 dark:border-gray-500">
                    {user.avatar ? (
                        <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                    ) : (
                        <div className="w-full h-full bg-primary text-white flex items-center justify-center text-xs font-bold">
                            {user.name.charAt(0)}
                        </div>
                    )}
                  </div>
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-200 max-w-[80px] truncate">{user.name}</span>
                </button>
              ) : (
                <button onClick={onLoginClick} className="flex items-center gap-1 text-sm font-bold text-primary hover:text-indigo-700 transition">
                  <LogIn size={16} /> {t.login}
                </button>
              )}
            </div>

            {/* Mobile menu button */}
            <div className="md:hidden flex items-center gap-4">
               <button onClick={toggleTheme} className="text-gray-600 dark:text-yellow-400">
                 {theme === 'light' ? <Moon size={22} /> : <Sun size={22} />}
               </button>
               <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="text-gray-600 dark:text-gray-200">
                 {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
               </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden bg-white dark:bg-gray-800 border-t border-gray-100 dark:border-gray-700">
            <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
              <button onClick={() => handleNav('home')} className="block w-full text-left rtl:text-right px-3 py-2 rounded-md text-base font-medium text-gray-700 dark:text-gray-200 hover:text-primary hover:bg-gray-50 dark:hover:bg-gray-700">{t.home}</button>
              <button onClick={() => handleNav('tests')} className="block w-full text-left rtl:text-right px-3 py-2 rounded-md text-base font-medium text-gray-700 dark:text-gray-200 hover:text-primary hover:bg-gray-50 dark:hover:bg-gray-700">{t.tests}</button>
              <button onClick={() => handleNav('fun_zone')} className="block w-full text-left rtl:text-right px-3 py-2 rounded-md text-base font-medium text-gray-700 dark:text-gray-200 hover:text-primary hover:bg-gray-50 dark:hover:bg-gray-700">{t.funZone}</button>
              
              {user ? (
                 <button onClick={() => handleNav('profile')} className="block w-full text-left rtl:text-right px-3 py-2 rounded-md text-base font-medium text-gray-700 dark:text-gray-200 hover:text-primary hover:bg-gray-50 dark:hover:bg-gray-700">{t.profile}</button>
              ) : (
                 <button onClick={() => { onLoginClick(); setIsMenuOpen(false); }} className="block w-full text-left rtl:text-right px-3 py-2 rounded-md text-base font-medium text-primary dark:text-indigo-400 font-bold">{t.login}</button>
              )}

              <div className="border-t border-gray-100 dark:border-gray-700 my-2 pt-2">
                 <div className="grid grid-cols-2 gap-2 px-3">
                    {LANGUAGES.map((lang) => (
                      <button
                        key={lang.code}
                        onClick={() => changeLanguage(lang.code)}
                        className={`flex items-center justify-center gap-2 p-2 rounded-lg border text-sm font-medium transition-colors
                          ${language === lang.code 
                            ? 'bg-indigo-50 dark:bg-gray-700 border-indigo-200 dark:border-gray-600 text-primary dark:text-white' 
                            : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400'
                          }`}
                      >
                         <span>{lang.flag}</span>
                         {lang.label}
                      </button>
                    ))}
                 </div>
              </div>
            </div>
          </div>
        )}
      </header>

      <main className="flex-grow transition-colors duration-300 relative">
        {children}
      </main>

      <footer className="bg-gray-800 dark:bg-gray-950 text-white py-8 mt-12 no-print border-t border-gray-700 dark:border-gray-900 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="mb-4 md:mb-0">
              <span className="font-bold text-lg">PsychoDiscover</span>
              <p className="text-gray-400 text-sm mt-1">{t.footerSlogan}</p>
            </div>
            <div className="flex gap-6">
              <a href="#" className="text-gray-400 hover:text-white transition-colors">{t.privacy}</a>
              <a href="#" className="text-gray-400 hover:text-white transition-colors">{t.terms}</a>
              <a href="#" className="text-gray-400 hover:text-white transition-colors">{t.contact}</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Layout;
