import React from 'react';
import { SupportedLanguage } from '../types';

interface Props {
  label: string;
  value: SupportedLanguage;
  onChange: (lang: SupportedLanguage) => void;
}

const LanguageSelector: React.FC<Props> = ({ label, value, onChange }) => {
  return (
    <div className="flex flex-col gap-2 w-full">
      <label className="text-sm font-bold text-gray-500 uppercase tracking-wider">{label}</label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as SupportedLanguage)}
        className="w-full p-4 rounded-xl bg-white border-2 border-gray-200 font-semibold text-lg focus:border-pop-purple focus:outline-none transition-colors appearance-none"
      >
        {Object.values(SupportedLanguage).map((lang) => (
          <option key={lang} value={lang}>
            {lang}
          </option>
        ))}
      </select>
    </div>
  );
};

export default LanguageSelector;