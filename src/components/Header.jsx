import React from 'react';
import { useApp } from '../context/AppContext';

export default function Header() {
  const { currentLang, currentLevel } = useApp();

  return (
    <header className="bg-white border-b border-slate-100 px-4 py-3 flex justify-between items-center shadow-xs flex-shrink-0">
      <div className="flex items-center gap-2">
        <span className="text-xl">{currentLang.flag}</span>
        <div>
          <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block">Estudando</span>
          <h2 className="text-xs font-bold text-slate-800">{currentLang.name} ({currentLevel})</h2>
        </div>
      </div>
      <div className="bg-indigo-50 text-indigo-700 text-[10px] font-bold px-2.5 py-1 rounded-full border border-indigo-100">
        Modo Gratuito ⚡
      </div>
    </header>
  );
}