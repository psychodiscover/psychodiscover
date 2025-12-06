
import React from 'react';
import { UserProfile, LanguageCode, Translation } from '../types';
import { BADGES } from '../constants';
import { Calendar, Award, User as UserIcon, Lock, Camera } from 'lucide-react';

interface ProfileViewProps {
  user: UserProfile;
  translations: Translation;
  language: LanguageCode;
  onUpdateUser: (user: UserProfile) => void;
}

const ProfileView: React.FC<ProfileViewProps> = ({ user, translations, language, onUpdateUser }) => {
  
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        onUpdateUser({ ...user, avatar: base64String });
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 animate-fade-in">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 rounded-3xl p-8 shadow-xl mb-8 flex flex-col md:flex-row items-center gap-6 border border-gray-100 dark:border-gray-700">
        
        <div className="relative group">
          <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-white dark:border-gray-700 shadow-lg bg-gray-100 dark:bg-gray-900">
             {user.avatar ? (
               <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
             ) : (
               <div className="w-full h-full bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-white text-3xl font-bold">
                 {user.name.charAt(0).toUpperCase()}
               </div>
             )}
          </div>
          <label className="absolute bottom-0 right-0 bg-gray-900 text-white p-2 rounded-full cursor-pointer hover:bg-gray-700 transition shadow-md transform hover:scale-110">
              <Camera size={16} />
              <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
          </label>
        </div>

        <div className="text-center md:text-left rtl:md:text-right flex-grow">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">{user.name}</h1>
          <p className="text-gray-500 dark:text-gray-400 flex items-center justify-center md:justify-start rtl:md:justify-end gap-2">
            <Calendar size={16} /> {translations.welcomeBack} {new Date(user.joinDate).toLocaleDateString()}
          </p>
        </div>
        <div className="flex gap-4 text-center">
           <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-xl">
              <span className="block text-2xl font-bold text-primary">{user.results.length}</span>
              <span className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide">Tests</span>
           </div>
           <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-xl">
              <span className="block text-2xl font-bold text-secondary">{user.badges.length}</span>
              <span className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide">{translations.badges}</span>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Badges Section */}
        <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 shadow-lg border border-gray-100 dark:border-gray-700">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
            <Award className="text-yellow-500" /> {translations.badges}
          </h2>
          <div className="grid grid-cols-3 gap-4">
            {BADGES.map(badge => {
              const isUnlocked = user.badges.includes(badge.id);
              return (
                <div key={badge.id} className={`flex flex-col items-center p-3 rounded-xl text-center transition-all ${isUnlocked ? 'bg-yellow-50 dark:bg-yellow-900/20' : 'bg-gray-50 dark:bg-gray-700 opacity-50 grayscale'}`}>
                  <span className="text-3xl mb-2 drop-shadow-sm">{isUnlocked ? badge.icon : '🔒'}</span>
                  <span className="text-xs font-bold text-gray-800 dark:text-gray-200 line-clamp-2">{badge.title[language]}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* History Section */}
        <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 shadow-lg border border-gray-100 dark:border-gray-700 h-[400px] overflow-y-auto">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
            <UserIcon className="text-primary" /> {translations.history}
          </h2>
          <div className="space-y-4">
            {user.results.length === 0 ? (
              <p className="text-gray-500 text-center py-8">{translations.noNotifications}</p>
            ) : (
              user.results.map((res, idx) => (
                <div key={idx} className="p-4 rounded-xl border border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition flex justify-between items-center">
                   <div>
                     <h3 className="font-bold text-gray-800 dark:text-gray-200">{res.testTitle || res.testId}</h3>
                     <p className="text-xs text-gray-500">{new Date(res.timestamp).toLocaleDateString()}</p>
                   </div>
                   <span className="text-green-500 text-sm font-bold">Completed</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileView;
