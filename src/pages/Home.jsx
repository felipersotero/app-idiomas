// src/pages/Home.jsx
import React, { useState } from 'react';
import { Globe, Award, BookOpen, Flame, Sliders, Cpu, Check } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function Home() {
  const { 
    currentLang, 
    changeLanguage, 
    SUPPORTED_LANGUAGES, 
    currentLevel, 
    setCurrentLevel, 
    AVAILABLE_LEVELS, 
    aiModelMode, 
    setAiModelMode,
    streak, 
    savedWordsCount 
  } = useApp();

  // Estado local temporário para o seletor antes de clicar em salvar
  const [selectedModel, setSelectedModel] = useState(aiModelMode);
  const [showSavedFeedback, setShowSavedFeedback] = useState(false);

  const handleSaveSettings = () => {
    setAiModelMode(selectedModel);
    setShowSavedFeedback(true);
    setTimeout(() => setShowSavedFeedback(false), 2000);
  };

  return (
    <div className="p-4 space-y-6">
      {/* Cabeçalho */}
      <div className="flex justify-between items-center bg-white p-4 rounded-2xl shadow-xs border border-slate-100">
        <div>
          <span className="text-[10px] text-slate-400 uppercase font-semibold tracking-wider">Bem-vindo de volta</span>
          <h1 className="text-xl font-bold text-slate-800">Felipe</h1>
        </div>
        <div className="bg-indigo-50 text-indigo-600 px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 border border-indigo-100">
          <Flame size={14} className="text-orange-500 fill-orange-500" /> {streak} Dias de Ofensiva
        </div>
      </div>

      {/* Seletor de Idioma */}
      <div className="bg-gradient-to-r from-indigo-600 to-violet-600 p-5 rounded-2xl text-white shadow-md space-y-4">
        <div className="flex justify-between items-start">
          <div>
            <span className="text-xs text-indigo-200 uppercase font-medium">Idioma em Prática</span>
            <h2 className="text-2xl font-bold flex items-center gap-2">
              <span>{currentLang.flag}</span> {currentLang.name}
            </h2>
          </div>
          <Globe className="text-indigo-200" size={28} />
        </div>
        
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
          {SUPPORTED_LANGUAGES.map((lang) => (
            <button
              key={lang.name}
              onClick={() => changeLanguage(lang.name)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all flex items-center gap-1.5 ${
                currentLang.name === lang.name 
                  ? 'bg-white text-indigo-700 font-bold shadow' 
                  : 'bg-indigo-700/50 text-white hover:bg-indigo-700'
              }`}
            >
              <span>{lang.flag}</span> {lang.name}
            </button>
          ))}
        </div>
      </div>

      {/* Seletor de Nível */}
      <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold text-slate-700 flex items-center gap-2 uppercase tracking-wider">
            <Sliders size={14} className="text-indigo-600" /> Nível de Dificuldade
          </h3>
          <span className="text-[10px] bg-indigo-50 text-indigo-700 font-bold px-2 py-0.5 rounded-full">
            {currentLevel}
          </span>
        </div>
        <div className="grid grid-cols-5 gap-2">
          {AVAILABLE_LEVELS.map((lvl) => (
            <button
              key={lvl}
              onClick={() => setCurrentLevel(lvl)}
              className={`py-2 rounded-xl text-xs font-bold transition-all border ${
                currentLevel === lvl
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>
      </div>

      {/* Configuração do Motor de Inteligência Artificial */}
      <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold text-slate-700 flex items-center gap-2 uppercase tracking-wider">
            <Cpu size={14} className="text-indigo-600" /> Motor de Inteligência Artificial
          </h3>
        </div>

        <div className="space-y-2">
          {/* Opção 1: Avançado */}
          <div
            onClick={() => setSelectedModel('advanced')}
            className={`p-3 rounded-xl border transition-all cursor-pointer ${
              selectedModel === 'advanced'
                ? 'border-indigo-600 bg-indigo-50/40 shadow-2xs'
                : 'border-slate-200 bg-slate-50/50'
            }`}
          >
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold text-slate-800">Modo Avançado (Qualidade + Reserva)</span>
              <span className="text-[10px] bg-indigo-100 text-indigo-700 font-bold px-2 py-0.5 rounded-full">Recomendado</span>
            </div>
            <p className="text-[11px] text-slate-500 mt-1">Usa o Gemini 3.8 Flash e alterna automaticamente para o 3.5 Flash Lite em caso de lentidão.</p>
          </div>

          {/* Opção 2: Rápido / Direto */}
          <div
            onClick={() => setSelectedModel('fast')}
            className={`p-3 rounded-xl border transition-all cursor-pointer ${
              selectedModel === 'fast'
                ? 'border-indigo-600 bg-indigo-50/40 shadow-2xs'
                : 'border-slate-200 bg-slate-50/50'
            }`}
          >
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold text-slate-800">Modo Rápido & Econômico</span>
            </div>
            <p className="text-[11px] text-slate-500 mt-1">Usa diretamente o Gemini 3.5 Flash Lite como padrão fixo.</p>
          </div>
        </div>

        {/* Botão Salvar Configuração */}
        <button
          onClick={handleSaveSettings}
          className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2.5 rounded-xl text-xs transition-all flex items-center justify-center gap-2 shadow-sm"
        >
          {showSavedFeedback ? (
            <>
              <Check size={16} className="text-emerald-300" /> Configuração Salva com Sucesso!
            </>
          ) : (
            'Salvar Configuração de IA'
          )}
        </button>
      </div>

      {/* Estatísticas */}
      <div className="grid grid-cols-2 gap-3 pb-6">
        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-xs flex items-center gap-3">
          <div className="bg-amber-50 text-amber-600 p-3 rounded-xl">
            <Award size={22} />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 block font-medium">STATUS GLOBAL</span>
            <span className="text-xs font-bold text-slate-700">Ativo no PWA</span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-xs flex items-center gap-3">
          <div className="bg-emerald-50 text-emerald-600 p-3 rounded-xl">
            <BookOpen size={22} />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 block font-medium">PALAVRAS VISTAS</span>
            <span className="text-xs font-bold text-slate-700">{savedWordsCount} Salvas</span>
          </div>
        </div>
      </div>
    </div>
  );
}