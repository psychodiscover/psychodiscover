
import React, { useState, useRef, useEffect } from 'react';
import { chatWithPersona, generateStorySegment } from '../services/geminiService';
import { LanguageCode, Translation } from '../types';
import { Send, Bot, BookOpen, RefreshCw } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

interface FunZoneProps {
  language: LanguageCode;
  translations: Translation;
}

const FunZone: React.FC<FunZoneProps> = ({ language, translations }) => {
  const [activeTab, setActiveTab] = useState<'chat' | 'story'>('chat');

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex justify-center space-x-4 rtl:space-x-reverse mb-8">
        <button
          onClick={() => setActiveTab('chat')}
          className={`flex items-center px-6 py-3 rounded-full font-bold transition-all ${activeTab === 'chat' ? 'bg-indigo-600 text-white shadow-lg' : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'}`}
        >
          <Bot className="mr-2 rtl:ml-2 rtl:mr-0" /> {translations.chatTitle}
        </button>
        <button
          onClick={() => setActiveTab('story')}
          className={`flex items-center px-6 py-3 rounded-full font-bold transition-all ${activeTab === 'story' ? 'bg-pink-600 text-white shadow-lg' : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'}`}
        >
          <BookOpen className="mr-2 rtl:ml-2 rtl:mr-0" /> {translations.storyTitle}
        </button>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-xl overflow-hidden min-h-[500px] border border-gray-100 dark:border-gray-700 transition-colors duration-300">
        {activeTab === 'chat' ? (
          <ChatBot language={language} translations={translations} />
        ) : (
          <StoryMode language={language} translations={translations} />
        )}
      </div>
    </div>
  );
};

const ChatBot = ({ language, translations }: { language: LanguageCode, translations: Translation }) => {
  // Initial messages for all languages
  const WELCOME_MESSAGES: Record<LanguageCode, string> = {
    en: "Hi! I'm PsychoBot. Ask me anything about personality psychology!",
    ar: "مرحباً! أنا 'سايكوبوت'. اسألني أي شيء عن شخصيتك!",
    fr: "Salut! Je suis PsychoBot. Demandez-moi n'importe quoi sur la psychologie de la personnalité!",
    zh: "你好！我是心理机器人。问我任何关于个性的问题！",
    es: "¡Hola! Soy PsychoBot. ¡Pregúntame cualquier cosa sobre psicología de la personalidad!",
    de: "Hallo! Ich bin PsychoBot. Frag mich alles über Persönlichkeitspsychologie!",
    ru: "Привет! Я ПсихоБот. Спросите меня о чем угодно, касающемся психологии личности!"
  };

  const [messages, setMessages] = useState<{ role: 'user' | 'model'; text: string }[]>([
    { role: 'model', text: WELCOME_MESSAGES[language] || WELCOME_MESSAGES['en'] }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Reset chat when language changes
  useEffect(() => {
    setMessages([{ role: 'model', text: WELCOME_MESSAGES[language] || WELCOME_MESSAGES['en'] }]);
  }, [language]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;
    
    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setIsLoading(true);

    const historyForApi = messages.map(m => ({ role: m.role, parts: [{ text: m.text }] }));
    const response = await chatWithPersona(userMsg, historyForApi, language);
    
    setMessages(prev => [...prev, { role: 'model', text: response || "..." }]);
    setIsLoading(false);
  };

  return (
    <div className="flex flex-col h-[600px]">
      <div className="flex-grow overflow-y-auto p-6 space-y-4 bg-gray-50 dark:bg-gray-900/50">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
             <div className={`max-w-[80%] p-4 rounded-2xl ${msg.role === 'user' ? 'bg-indigo-600 text-white rounded-br-none rtl:rounded-bl-none rtl:rounded-br-2xl' : 'bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 text-gray-800 dark:text-gray-100 rounded-bl-none rtl:rounded-br-none rtl:rounded-bl-2xl shadow-sm'}`}>
                {msg.text}
             </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
             <div className="bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 p-4 rounded-2xl rounded-bl-none shadow-sm text-gray-600 dark:text-gray-300">
               <span className="animate-pulse">{translations.thinking}</span>
             </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>
      <div className="p-4 bg-white dark:bg-gray-800 border-t border-gray-100 dark:border-gray-700 flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder={translations.typeMessage}
          className="flex-grow px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 placeholder-gray-400 dark:placeholder-gray-400"
        />
        <button onClick={handleSend} disabled={isLoading} className="bg-indigo-600 text-white p-3 rounded-xl hover:bg-indigo-700 transition-colors disabled:opacity-50">
          <Send className="rtl:rotate-180" />
        </button>
      </div>
    </div>
  );
};

const StoryMode = ({ language, translations }: { language: LanguageCode, translations: Translation }) => {
  const STORY_STARTERS: Record<LanguageCode, { text: string; choices: string[] }> = {
    en: {
      text: "You are walking through a dense, mystical forest. You see two paths ahead. One is lit by golden sunlight, the other is shrouded in purple mist. Which way do you go?",
      choices: ["Go towards the sunlight", "Enter the mist"]
    },
    ar: {
      text: "أنت تمشي عبر غابة كثيفة وغامضة. ترى طريقين أمامك. أحدهما مضاء بنور الشمس الذهبي، والآخر يكتنفه ضباب أرجواني. أي طريق تسلك؟",
      choices: ["الذهاب نحو ضوء الشمس", "دخول الضباب"]
    },
    fr: {
      text: "Vous marchez à travers une forêt dense et mystique. Vous voyez deux chemins devant vous. L'un est éclairé par une lumière dorée, l'autre est enveloppé d'une brume violette. Quel chemin prenez-vous ?",
      choices: ["Aller vers la lumière", "Entrer dans la brume"]
    },
    zh: {
      text: "你正走在一片茂密而神秘的森林里。你看到前面有两条路。一条被金色的阳光照亮，另一条被紫色的雾气笼罩。你走哪条路？",
      choices: ["走向阳光", "进入雾中"]
    },
    es: {
      text: "Caminas por un bosque denso y místico. Ves dos caminos por delante. Uno está iluminado por la luz dorada del sol, el otro está envuelto en una niebla púrpura. ¿Qué camino tomas?",
      choices: ["Ir hacia la luz del sol", "Entrar en la niebla"]
    },
    de: {
      text: "Du gehst durch einen dichten, mystischen Wald. Du siehst zwei Wege vor dir. Einer wird von goldenem Sonnenlicht erleuchtet, der andere ist in violetten Nebel gehüllt. Welchen Weg gehst du?",
      choices: ["Zum Sonnenlicht gehen", "In den Nebel eintreten"]
    },
    ru: {
      text: "Вы идете через густой мистический лес. Впереди вы видите два пути. Один освещен золотым солнечным светом, другой окутан фиолетовым туманом. Куда вы пойдете?",
      choices: ["Идти к солнечному свету", "Войти в туман"]
    }
  };

  const initialContent = STORY_STARTERS[language] || STORY_STARTERS['en'];

  const [history, setHistory] = useState<string[]>([]);
  const [currentSegment, setCurrentSegment] = useState(initialContent.text);
  const [choices, setChoices] = useState(initialContent.choices);
  const [loading, setLoading] = useState(false);

  // Reset story when language changes
  useEffect(() => {
    const content = STORY_STARTERS[language] || STORY_STARTERS['en'];
    setHistory([]);
    setCurrentSegment(content.text);
    setChoices(content.choices);
  }, [language]);

  const handleChoice = async (choice: string) => {
    setLoading(true);
    const newHistory = [...history, `Current: ${currentSegment}`, `Choice: ${choice}`];
    const context = newHistory.join('\n');
    
    const result = await generateStorySegment(context, choice, language);
    
    setHistory(newHistory);
    setCurrentSegment(result.story_segment);
    setChoices(result.choices || []);
    setLoading(false);
  };

  const reset = () => {
    const content = STORY_STARTERS[language] || STORY_STARTERS['en'];
    setHistory([]);
    setCurrentSegment(content.text);
    setChoices(content.choices);
  }

  return (
    <div className="p-8 h-[600px] flex flex-col items-center justify-center bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-gray-900 dark:to-gray-800 text-center transition-colors duration-300">
      {loading ? (
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 dark:border-indigo-400"></div>
      ) : (
        <>
          <h3 className="text-2xl font-serif text-gray-800 dark:text-gray-100 mb-8 leading-relaxed max-w-2xl animate-fade-in">
            {currentSegment}
          </h3>
          
          {choices.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full max-w-xl">
              {choices.map((choice, idx) => (
                <button
                  key={idx}
                  onClick={() => handleChoice(choice)}
                  className="bg-white dark:bg-gray-700 border-2 border-indigo-100 dark:border-gray-600 hover:border-indigo-500 dark:hover:border-indigo-400 text-indigo-900 dark:text-indigo-100 py-4 px-6 rounded-xl font-medium shadow-sm hover:shadow-md transition-all transform hover:-translate-y-1"
                >
                  {choice}
                </button>
              ))}
            </div>
          ) : (
             <div className="text-center">
               <p className="text-xl font-bold mb-4 text-gray-800 dark:text-gray-100">{translations.theEnd}</p>
               <button onClick={reset} className="bg-indigo-600 text-white px-6 py-2 rounded-lg flex items-center mx-auto hover:bg-indigo-700">
                 <RefreshCw className="mr-2 h-4 w-4 rtl:ml-0 rtl:mr-2"/> {translations.restartStory}
               </button>
             </div>
          )}
        </>
      )}
    </div>
  );
}

export default FunZone;
