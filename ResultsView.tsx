import React from 'react';
import { TestResult, LanguageCode, Translation, TestConfig } from '../types';
import { Share2, Download, RefreshCw, ChevronRight, Globe } from 'lucide-react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts';
import ReactMarkdown from 'react-markdown';

interface ResultsViewProps {
  result: TestResult;
  testConfig: TestConfig;
  translations: Translation;
  onRetry: () => void;
  theme: 'light' | 'dark';
  onRegenerate: () => void;
  language: LanguageCode;
}

const ResultsView: React.FC<ResultsViewProps> = ({ 
  result, 
  testConfig, 
  translations, 
  onRetry, 
  theme,
  onRegenerate,
  language
}) => {
  const handlePrint = () => {
    window.print();
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: 'My Personality Result',
        text: `I just took the ${testConfig.title} on PsychoDiscover!`,
        url: window.location.href
      }).catch(console.error);
    } else {
      alert("Sharing is not supported on this browser context, but you can copy the URL!");
    }
  };

  const chartStrokeColor = theme === 'dark' ? '#e5e7eb' : '#374151'; 
  const gridColor = theme === 'dark' ? '#4b5563' : '#d1d5db'; 
  
  // Check if result language differs from current interface language
  const isLanguageMismatch = result.language && result.language !== language;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 animate-fade-in">
      {/* Header */}
      <div className="text-center mb-12">
        <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold tracking-wide uppercase text-white mb-4 ${testConfig.color}`}>
          {testConfig.title}
        </span>
        <h1 className="text-4xl font-extrabold text-gray-900 dark:text-white mb-4">{translations.results}</h1>
        <p className="text-gray-600 dark:text-gray-300 max-w-xl mx-auto">
          {translations.aiAnalysisDesc}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
        {/* Main Analysis Card */}
        <div className="lg:col-span-2 flex flex-col gap-4">
          {isLanguageMismatch && (
            <div className="bg-yellow-50 dark:bg-yellow-900/30 border border-yellow-200 dark:border-yellow-700 p-4 rounded-xl flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Globe className="text-yellow-600 dark:text-yellow-400" size={24} />
                <p className="text-sm text-yellow-800 dark:text-yellow-200">
                  This analysis was generated in a different language. 
                </p>
              </div>
              <button 
                onClick={onRegenerate}
                className="text-sm font-bold text-yellow-700 dark:text-yellow-300 hover:underline shrink-0"
              >
                Regenerate
              </button>
            </div>
          )}
          
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 print-break transition-colors duration-300 border border-gray-100 dark:border-gray-700">
            <div className="prose prose-indigo max-w-none rtl:text-right dark:text-gray-300 dark:prose-headings:text-white dark:prose-strong:text-white">
               <ReactMarkdown>{result.analysis || ''}</ReactMarkdown>
            </div>
          </div>
        </div>

        {/* Sidebar / Charts */}
        <div className="space-y-6">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 flex flex-col items-center justify-center min-h-[300px] transition-colors duration-300 border border-gray-100 dark:border-gray-700">
            <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-4">{translations.traitProfile}</h3>
            {result.scores && result.scores.length > 0 ? (
              <div className="w-full h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart cx="50%" cy="50%" outerRadius="80%" data={result.scores}>
                    <PolarGrid stroke={gridColor} />
                    <PolarAngleAxis dataKey="name" tick={{ fontSize: 10, fill: chartStrokeColor }} />
                    <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                    <Radar
                      name="Score"
                      dataKey="value"
                      stroke="#8884d8"
                      fill="#8884d8"
                      fillOpacity={0.6}
                    />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-gray-400 dark:text-gray-500">
                <p>No numerical data available</p>
              </div>
            )}
          </div>

          <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl shadow-lg p-6 text-white text-center">
            <h3 className="font-bold text-xl mb-2">{translations.devTipTitle}</h3>
            <p className="text-indigo-100 text-sm italic">
              "Understanding yourself is the beginning of all wisdom." - Aristotle
            </p>
            <div className="mt-4 pt-4 border-t border-indigo-400/30">
              <p className="text-sm font-medium">{translations.devTipDesc}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row justify-center gap-4 mb-16 no-print">
        <button 
          onClick={handleShare}
          className="flex items-center justify-center px-6 py-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-700 dark:text-gray-200 font-medium hover:bg-gray-50 dark:hover:bg-gray-700 shadow-sm transition-all"
        >
          <Share2 className="w-5 h-5 mr-2 rtl:ml-2 rtl:mr-0" />
          {translations.share}
        </button>
        <button 
          onClick={handlePrint}
          className="flex items-center justify-center px-6 py-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-700 dark:text-gray-200 font-medium hover:bg-gray-50 dark:hover:bg-gray-700 shadow-sm transition-all"
        >
          <Download className="w-5 h-5 mr-2 rtl:ml-2 rtl:mr-0" />
          {translations.savePdf}
        </button>
        <button 
          onClick={onRetry}
          className="flex items-center justify-center px-6 py-3 bg-gray-900 dark:bg-indigo-600 text-white rounded-xl font-medium hover:bg-gray-800 dark:hover:bg-indigo-500 shadow-lg hover:shadow-xl transition-all"
        >
          <RefreshCw className="w-5 h-5 mr-2 rtl:ml-2 rtl:mr-0" />
          {translations.tryAnother}
        </button>
      </div>

       {/* Recommended Tests */}
       <div className="border-t border-gray-200 dark:border-gray-700 pt-12 no-print">
         <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 text-center">{translations.continueJourney}</h3>
       </div>
    </div>
  );
};

export default ResultsView;