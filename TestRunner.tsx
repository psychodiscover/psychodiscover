
import React, { useState } from 'react';
import { TestConfig, LanguageCode, Translation } from '../types';
import { ArrowRight, ArrowLeft, CheckCircle } from 'lucide-react';
import { soundService } from '../services/appServices';

interface TestRunnerProps {
  test: TestConfig;
  onComplete: (answers: Record<number, string>) => void;
  language: LanguageCode;
  translations: Translation;
}

const TestRunner: React.FC<TestRunnerProps> = ({ test, onComplete, language, translations }) => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  
  const currentQuestion = test.questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex) / test.questions.length) * 100;

  const handleAnswer = (value: string) => {
    soundService.playClick();
    setAnswers(prev => ({ ...prev, [currentQuestion.id]: value }));
  };

  const handleNext = () => {
    soundService.playClick();
    if (currentQuestionIndex < test.questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      soundService.playSuccess();
      onComplete(answers);
    }
  };

  const handlePrev = () => {
    soundService.playClick();
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-12 animate-fade-in">
      {/* Progress Bar */}
      <div className="mb-8">
        <div className="flex justify-between text-sm text-gray-500 dark:text-gray-400 mb-2">
          <span>{translations.question} {currentQuestionIndex + 1} / {test.questions.length}</span>
          <span>{Math.round(progress)}%</span>
        </div>
        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5">
          <div 
            className={`h-2.5 rounded-full transition-all duration-500 ease-out ${test.color}`} 
            style={{ width: `${progress}%` }}
          ></div>
        </div>
      </div>

      {/* Question Card */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 min-h-[400px] flex flex-col justify-between relative overflow-hidden transition-colors duration-300 border border-gray-100 dark:border-gray-700">
        
        <div className="animate-fade-in-up">
           <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-6 leading-relaxed">
             {currentQuestion.text}
           </h2>

           <div className="space-y-3">
             {currentQuestion.options.map((option) => (
               <button
                 key={option.value}
                 onClick={() => handleAnswer(option.value)}
                 className={`w-full text-left rtl:text-right p-4 rounded-xl border-2 transition-all duration-200 flex items-center justify-between group
                   ${answers[currentQuestion.id] === option.value 
                     ? `border-${test.color.replace('bg-', '')} bg-gray-50 dark:bg-gray-700 scale-[1.02] shadow-sm` 
                     : 'border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500 hover:bg-gray-50 dark:hover:bg-gray-700/50'
                   }`}
               >
                 <span className={`font-medium ${answers[currentQuestion.id] === option.value ? 'text-gray-900 dark:text-white' : 'text-gray-600 dark:text-gray-300'}`}>
                   {option.label}
                 </span>
                 {answers[currentQuestion.id] === option.value && (
                   <CheckCircle className={`w-5 h-5 ${test.color.replace('bg-', 'text-')}`} />
                 )}
               </button>
             ))}
           </div>
        </div>

        {/* Navigation */}
        <div className="flex justify-between mt-8 pt-6 border-t border-gray-100 dark:border-gray-700">
          <button
            onClick={handlePrev}
            disabled={currentQuestionIndex === 0}
            className={`flex items-center px-4 py-2 rounded-lg text-sm font-medium transition-colors
              ${currentQuestionIndex === 0 
                ? 'text-gray-300 dark:text-gray-600 cursor-not-allowed' 
                : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'}`}
          >
             {language === 'ar' ? <ArrowRight className="w-4 h-4 ml-2" /> : <ArrowLeft className="w-4 h-4 mr-2" />}
            {translations.previous}
          </button>

          <button
            onClick={handleNext}
            disabled={!answers[currentQuestion.id]}
            className={`flex items-center px-6 py-2 rounded-lg text-sm font-bold text-white shadow-md transition-all
              ${!answers[currentQuestion.id]
                ? 'bg-gray-300 dark:bg-gray-600 cursor-not-allowed'
                : `${test.color} hover:opacity-90 transform hover:scale-105 active:scale-95`}`}
          >
            {currentQuestionIndex === test.questions.length - 1 ? translations.finish : translations.next}
             {language === 'ar' ? <ArrowLeft className="w-4 h-4 mr-2" /> : <ArrowRight className="w-4 h-4 ml-2" />}
          </button>
        </div>
      </div>
    </div>
  );
};

export default TestRunner;
