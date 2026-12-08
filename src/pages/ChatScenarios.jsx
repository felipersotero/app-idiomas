import React, { useState } from 'react';
import { MapPin, CheckCircle, ArrowRight, Play } from 'lucide-react';

export default function ChatScenarios() {
  const [activeScenario, setActiveScenario] = useState(null);

  const scenarios = [
    { id: 1, title: 'Supermercado & Compras', desc: 'Compre itens sem glúten e resolva um problema com o troco.', difficulty: 'A2' },
    { id: 2, title: 'Check-in no Hotel', desc: 'Resolva um problema com a reserva do seu quarto em Paris.', difficulty: 'B1' },
    { id: 3, title: 'Pedindo Informações (Ônibus)', desc: 'Descubra qual linha pegar para chegar ao museu central.', difficulty: 'A1' }
  ];

  if (!activeScenario) {
    return (
      <div className="p-4 space-y-4">
        <div>
          <h1 className="text-xl font-bold text-slate-800">Cenários Práticos</h1>
          <p className="text-xs text-slate-400 mt-1">Resolva missões reais com objetivos gerados dinamicamente.</p>
        </div>

        <div className="space-y-3">
          {scenarios.map((scen) => (
            <div
              key={scen.id}
              className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex justify-between items-center hover:border-indigo-200 transition-all"
            >
              <div className="space-y-1">
                <span className="text-[10px] font-bold bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-full">
                  Nível {scen.difficulty}
                </span>
                <h3 className="text-sm font-bold text-slate-800">{scen.title}</h3>
                <p className="text-xs text-slate-400">{scen.desc}</p>
              </div>
              <button
                onClick={() => setActiveScenario(scen)}
                className="bg-indigo-600 text-white p-2.5 rounded-xl hover:bg-indigo-700 transition-colors flex-shrink-0 ml-3"
              >
                <Play size={16} />
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] p-4 space-y-4">
      {/* Cabeçalho do Cenário */}
      <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex justify-between items-center">
        <div>
          <span className="text-[10px] text-indigo-600 font-bold">MISSÃO ATIVA</span>
          <h2 className="text-sm font-bold text-slate-800">{activeScenario.title}</h2>
        </div>
        <button 
          onClick={() => setActiveScenario(null)}
          className="text-xs text-slate-400 hover:text-slate-600 underline font-medium"
        >
          Sair
        </button>
      </div>

      {/* Caixa de Objetivos */}
      <div className="bg-indigo-50/50 p-3 rounded-xl border border-indigo-100 space-y-2">
        <span className="text-[10px] font-bold text-indigo-700 uppercase tracking-wider">Objetivos da Missão:</span>
        <div className="space-y-1 text-xs text-slate-700">
          <div className="flex items-center gap-2">
            <CheckCircle size={14} className="text-slate-300" /> Perguntar se o sanduíche tem glúten.
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle size={14} className="text-slate-300" /> Pedir a conta e conferir o troco.
          </div>
        </div>
      </div>

      {/* Chat do Cenário */}
      <div className="flex-1 bg-white rounded-2xl border border-slate-100 shadow-sm p-4 flex flex-col justify-between">
        <div className="space-y-3 text-xs">
          <div className="bg-slate-100 p-3 rounded-2xl max-w-[80%] text-slate-800">
            Bonjour! Bienvenue à la boulangerie. Qu'est-ce que je peux vous servir ?
          </div>
        </div>

        <div className="flex gap-2 pt-2">
          <input 
            type="text" 
            placeholder="Responda ao atendente..." 
            className="flex-1 bg-slate-100 border-none rounded-xl px-4 py-2.5 text-xs outline-none"
          />
          <button className="bg-indigo-600 text-white p-2.5 rounded-xl">
            <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}