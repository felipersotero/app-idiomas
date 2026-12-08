import React, { useState } from 'react';
import { BookOpen, ChevronRight, Search } from 'lucide-react';

export default function Grammar() {
  const [tab, setTab] = useState('grammar'); // 'grammar' ou 'vocabulary'

  const grammarTopics = [
    { title: 'Present Simple vs. Continuous', level: 'A2', desc: 'Entenda quando usar hábitos vs. ações em andamento.' },
    { title: 'Past Perfect Tense', level: 'B1', desc: 'Como estruturar ações que ocorreram antes de outra no passado.' },
    { title: 'Modal Verbs (Should, Could, Must)', level: 'B1', desc: 'Expressando obrigações, conselhos e possibilidades.' }
  ];

  const vocabularyList = [
    { word: 'To catch up', translation: 'Atualizar-se / Colocar o papo em dia', category: 'Phrasal Verbs' },
    { word: 'Straightforward', translation: 'Direto ao ponto / Simples', category: 'Adjetivos' },
    { word: 'To figure out', translation: 'Descobrir / Solucionar', category: 'Phrasal Verbs' }
  ];

  return (
    <div className="p-4 space-y-4">
      <div>
        <h1 className="text-xl font-bold text-slate-800">Banco de Estudos</h1>
        <p className="text-xs text-slate-400 mt-1">Tópicos de gramática e expressões curadas para consulta.</p>
      </div>

      {/* Abas Internas */}
      <div className="flex bg-slate-200/60 p-1 rounded-xl">
        <button
          onClick={() => setTab('grammar')}
          className={`flex-1 py-2 rounded-lg text-xs font-semibold transition-all ${
            tab === 'grammar' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500'
          }`}
        >
          Gramática
        </button>
        <button
          onClick={() => setTab('vocabulary')}
          className={`flex-1 py-2 rounded-lg text-xs font-semibold transition-all ${
            tab === 'vocabulary' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500'
          }`}
        >
          Vocabulário & Expressões
        </button>
      </div>

      {/* Conteúdo dinâmico baseado na aba */}
      {tab === 'grammar' ? (
        <div className="space-y-3">
          {grammarTopics.map((item, index) => (
            <div key={index} className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex justify-between items-center hover:border-indigo-200 cursor-pointer">
              <div className="space-y-1">
                <span className="text-[10px] font-bold bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-full">{item.level}</span>
                <h3 className="text-sm font-bold text-slate-800">{item.title}</h3>
                <p className="text-xs text-slate-400">{item.desc}</p>
              </div>
              <ChevronRight size={18} className="text-slate-300" />
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {vocabularyList.map((item, index) => (
            <div key={index} className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm space-y-1">
              <div className="flex justify-between items-center">
                <h3 className="text-sm font-bold text-indigo-600">{item.word}</h3>
                <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md font-medium">{item.category}</span>
              </div>
              <p className="text-xs text-slate-600 font-medium">Tradução: <span className="text-slate-800">{item.translation}</span></p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}