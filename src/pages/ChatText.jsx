// src/pages/ChatText.jsx
import React, { useState, useEffect, useRef } from 'react';
import { Send, Bot, User, Settings2, X, Check, GraduationCap, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { sendChatMessage } from '../services/geminiService';
import ReactMarkdown from 'react-markdown';

export default function ChatText() {
  const { 
    currentLang, 
    currentLevel, 
    aiModelMode, 
    getMessages, 
    updateMessages, 
    clearChatHistory 
  } = useApp();
  
  const [mode, setMode] = useState('immersion'); // 'immersion' ou 'tutor'
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  // Modal de Configurações
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [chatStyle, setChatStyle] = useState('casual');
  const [responseLength, setResponseLength] = useState('medium');

  // Referência para rolar automaticamente até o final das mensagens
  const messagesEndRef = useRef(null);

  // Obtém as mensagens salvas do idioma e modo atuais
  const activeMessages = getMessages(mode);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [activeMessages, mode, currentLang.name]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessageText = input;
    setInput('');
    
    // 1. Atualiza o histórico salvo com a mensagem do usuário
    const updatedMessages = [...activeMessages, { sender: 'user', text: userMessageText }];
    updateMessages(mode, updatedMessages);
    setLoading(true);

    try {
      // 2. OTIMIZAÇÃO DE TOKENS: Envia apenas as últimas 14 mensagens como contexto para a IA
      const recentHistory = updatedMessages.slice(0, -1).slice(-14);

      const aiResponse = await sendChatMessage(
        recentHistory,
        currentLang,
        mode,
        userMessageText,
        currentLevel,
        { chatStyle, responseLength },
        aiModelMode
      );

      // 3. Salva a resposta da IA no histórico persistente
      updateMessages(mode, [...updatedMessages, { sender: 'ai', text: aiResponse }]);
    } catch (error) {
      updateMessages(mode, [
        ...updatedMessages,
        { sender: 'ai', text: '⚠️ Erro inesperado na aplicação.' }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleClearChat = () => {
    if (window.confirm(`Deseja limpar o histórico deste chat de ${currentLang.name}?`)) {
      clearChatHistory(mode);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] relative overflow-hidden">
      
      {/* 1. Barra Superior: Modos + Limpar + Configurações */}
      <div className="bg-white p-3 border-b border-slate-100 flex justify-between items-center px-4 flex-shrink-0 shadow-2xs">
        <div className="flex gap-1.5">
          <button
            onClick={() => setMode('immersion')}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all flex items-center gap-1.5 ${
              mode === 'immersion' 
                ? 'bg-indigo-600 text-white shadow-xs' 
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <Bot size={14} /> Imersão
          </button>
          <button
            onClick={() => setMode('tutor')}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all flex items-center gap-1.5 ${
              mode === 'tutor' 
                ? 'bg-amber-600 text-white shadow-xs' 
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <GraduationCap size={15} /> Tutor
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          {/* Botão Limpar Conversa */}
          <button
            onClick={handleClearChat}
            className="p-2 bg-slate-100 hover:bg-rose-50 text-slate-500 hover:text-rose-600 rounded-xl transition-colors"
            title="Limpar conversa atual"
          >
            <Trash2 size={15} />
          </button>

          {/* Botão Configurações */}
          <button
            onClick={() => setIsModalOpen(true)}
            className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl transition-colors"
            title="Configurações de conversa"
          >
            <Settings2 size={16} />
          </button>
        </div>
      </div>

      {/* 2. Área de Mensagens com Rolagem Interna */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50">
        {activeMessages.map((msg, index) => (
          <div
            key={index}
            className={`flex items-end gap-2 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {msg.sender === 'ai' && (
              <div 
                className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 shadow-2xs ${
                  mode === 'immersion' 
                    ? 'bg-indigo-100 text-indigo-600' 
                    : 'bg-amber-100 text-amber-700'
                }`}
              >
                {mode === 'immersion' ? <Bot size={15} /> : <GraduationCap size={16} />}
              </div>
            )}

            <div
              className={`max-w-[78%] p-3 rounded-2xl text-xs leading-relaxed ${
                msg.sender === 'user'
                  ? 'bg-indigo-600 text-white rounded-br-none shadow-2xs whitespace-pre-wrap'
                  : 'bg-white text-slate-800 border border-slate-100 rounded-bl-none shadow-2xs'
              }`}
            >
              {msg.sender === 'user' ? (
                msg.text
              ) : (
                <ReactMarkdown
                  components={{
                    p: ({ node, ...props }) => <p className="mb-2 last:mb-0" {...props} />,
                    ul: ({ node, ...props }) => <ul className="list-disc pl-4 mb-2 last:mb-0 space-y-1" {...props} />,
                    ol: ({ node, ...props }) => <ol className="list-decimal pl-4 mb-2 last:mb-0 space-y-1" {...props} />,
                    li: ({ node, ...props }) => <li className="leading-snug" {...props} />,
                    strong: ({ node, ...props }) => <strong className="font-bold text-slate-900" {...props} />,
                    em: ({ node, ...props }) => <em className="italic text-slate-600" {...props} />,
                    code: ({ node, ...props }) => (
                      <code className="bg-slate-100 text-indigo-700 px-1 py-0.5 rounded font-mono text-[11px]" {...props} />
                    ),
                  }}
                >
                  {msg.text}
                </ReactMarkdown>
              )}
            </div>

            {msg.sender === 'user' && (
              <div className="w-7 h-7 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center flex-shrink-0">
                <User size={14} />
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div className="flex items-center gap-2 text-slate-400 text-xs italic">
            {mode === 'immersion' ? (
              <Bot size={15} className="animate-spin text-indigo-600" />
            ) : (
              <GraduationCap size={16} className="animate-bounce text-amber-600" />
            )}
            {mode === 'immersion' ? 'Escrevendo a resposta...' : 'O Tutor está elaborando a explicação...'}
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* 3. Input Fixo na Base */}
      <form onSubmit={handleSend} className="p-3 bg-white border-t border-slate-100 flex gap-2 flex-shrink-0">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={
            mode === 'tutor' 
              ? "Tire uma dúvida ou peça uma tradução..." 
              : `Escreva em ${currentLang.name}...`
          }
          className="flex-1 bg-slate-100 border-none rounded-xl px-4 py-2.5 text-xs focus:ring-2 focus:ring-indigo-500 outline-none"
        />
        <button 
          type="submit" 
          disabled={loading}
          className={`text-white p-2.5 rounded-xl transition-colors disabled:opacity-50 ${
            mode === 'immersion' 
              ? 'bg-indigo-600 hover:bg-indigo-700' 
              : 'bg-amber-600 hover:bg-amber-700'
          }`}
        >
          <Send size={16} />
        </button>
      </form>

      {/* 4. MODAL DE CONFIGURAÇÕES */}
      {isModalOpen && (
        <div className="absolute inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 backdrop-blur-2xs">
          <div className="bg-white w-full max-w-sm rounded-t-3xl sm:rounded-2xl p-5 space-y-5 shadow-2xl border border-slate-100">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                <Settings2 size={16} className="text-indigo-600" /> Preferências da Conversa
              </h3>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-full"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-600">Estilo de Diálogo</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'casual', label: 'Casual' },
                  { id: 'formal', label: 'Formal' },
                  { id: 'strict_corrections', label: 'Foco em Erros' }
                ].map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setChatStyle(s.id)}
                    className={`py-2 px-2 rounded-xl text-[11px] font-bold border transition-all ${
                      chatStyle === s.id
                        ? 'bg-indigo-50 text-indigo-700 border-indigo-300 shadow-2xs'
                        : 'bg-slate-50 text-slate-600 border-slate-200'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-600">Extensão das Respostas</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'short', label: 'Curtas' },
                  { id: 'medium', label: 'Médias' },
                  { id: 'detailed', label: 'Longas' }
                ].map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setResponseLength(r.id)}
                    className={`py-2 px-2 rounded-xl text-[11px] font-bold border transition-all ${
                      responseLength === r.id
                        ? 'bg-indigo-50 text-indigo-700 border-indigo-300 shadow-2xs'
                        : 'bg-slate-50 text-slate-600 border-slate-200'
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={() => setIsModalOpen(false)}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 rounded-xl text-xs transition-all shadow-md shadow-indigo-600/20 flex items-center justify-center gap-1.5"
            >
              <Check size={16} /> Aplicar Ajustes
            </button>
          </div>
        </div>
      )}

    </div>
  );
}