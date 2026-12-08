// src/pages/ChatVoice.jsx
import React, { useState, useEffect, useRef } from 'react';
import { Phone, PhoneOff, Mic, MicOff, Volume2, Sliders, X, Check, Square } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { VOICE_CHARACTERS, getGreetingForLanguage } from '../data/characters';
import { sendChatMessage } from '../services/geminiService';

export default function ChatVoice() {
  const { currentLang, currentLevel } = useApp();

  const [selectedChar, setSelectedChar] = useState(VOICE_CHARACTERS[0]);
  const [inCall, setInCall] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isAiSpeaking, setIsAiSpeaking] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [statusMessage, setStatusMessage] = useState('Toque no microfone para falar');
  
  const [transcript, setTranscript] = useState([]);
  const [turnCount, setTurnCount] = useState(0);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [speechSpeed, setSpeechSpeed] = useState(1.0);
  const [maxTurns, setMaxTurns] = useState(10);

  const recognitionRef = useRef(null);
  const synthRef = window.speechSynthesis;
  const [availableVoices, setAvailableVoices] = useState([]);

  // Carrega as vozes disponíveis no navegador do usuário
  useEffect(() => {
    const updateVoices = () => {
      if (synthRef) {
        setAvailableVoices(synthRef.getVoices());
      }
    };
    updateVoices();
    if (synthRef && synthRef.onvoiceschanged !== undefined) {
      synthRef.onvoiceschanged = updateVoices;
    }
  }, []);

  const getSpeechLangCode = (langName) => {
    switch (langName) {
      case 'Inglês': return 'en-US';
      case 'Espanhol': return 'es-ES';
      case 'Francês': return 'fr-FR';
      case 'Italiano': return 'it-IT';
      case 'Alemão': return 'de-DE';
      default: return 'en-US';
    }
  };

  // Seleciona a voz adequada com base no gênero do personagem e idioma
  const getCharacterVoice = (charId, langCode) => {
    if (!availableVoices.length) return null;

    // Filtra vozes que correspondem ao idioma (ex: 'en-US', 'es-ES')
    const langVoices = availableVoices.filter(v => v.lang.startsWith(langCode.slice(0, 2)));
    if (!langVoices.length) return null;

    // Define gênero com base no ID do personagem (Alex, Lucas, Mateus = Masculino; Clara, Elena = Feminino)
    const isMale = ['alex', 'lucas', 'mateus'].includes(charId);

    // Tenta encontrar uma voz que contenha dicas de gênero no nome
    const matchedVoice = langVoices.find(v => {
      const name = v.name.toLowerCase();
      if (isMale) {
        return name.includes('male') || name.includes('david') || name.includes('george') || name.includes('oliver') || name.includes('pablo') || name.includes('thomas');
      } else {
        return name.includes('female') || name.includes('zira') || name.includes('samantha') || name.includes('victoria') || name.includes('monica') || name.includes('amelie');
      }
    });

    // Retorna a voz encontrada ou a primeira disponível para o idioma
    return matchedVoice || langVoices[0];
  };

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = getSpeechLangCode(currentLang.name);

      recognition.onstart = () => {
        setIsRecording(true);
        setStatusMessage('Ouvindo você... Fale agora!');
      };

      recognition.onresult = (event) => {
        let interimText = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          interimText += event.results[i][0].transcript;
        }
        if (interimText) {
          setStatusMessage(`Ouvindo: "${interimText}"`);
        }
      };

      recognition.onend = () => {
        setIsRecording(false);
      };

      recognition.onerror = () => {
        setIsRecording(false);
        setStatusMessage('Não reconhecemos o áudio. Tente novamente.');
      };

      recognitionRef.current = recognition;
    }
  }, [currentLang.name]);

  const speakText = (text) => {
    if (!synthRef) return;
    synthRef.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    const langCode = getSpeechLangCode(currentLang.name);
    utterance.lang = langCode;
    utterance.rate = speechSpeed;

    // Atribui a voz específica do personagem (Masculina/Feminina)
    const voice = getCharacterVoice(selectedChar.id, langCode);
    if (voice) {
      utterance.voice = voice;
    }

    utterance.onstart = () => {
      setIsAiSpeaking(true);
      setStatusMessage(`${selectedChar.name} está falando...`);
    };

    utterance.onend = () => {
      setIsAiSpeaking(false);
      setStatusMessage('Toque no microfone para responder');
    };

    utterance.onerror = () => {
      setIsAiSpeaking(false);
      setStatusMessage('Toque no microfone para responder');
    };

    synthRef.speak(utterance);
  };

  const toggleRecording = () => {
    if (!recognitionRef.current || isAiSpeaking || isMuted) return;

    if (isRecording) {
      recognitionRef.current.stop();
    } else {
      synthRef.cancel();
      try {
        recognitionRef.current.start();
        recognitionRef.current.onresult = (event) => {
          const spokenText = event.results[0][0].transcript;
          if (spokenText) {
            handleUserSpokenInput(spokenText);
          }
        };
      } catch (e) {
        console.error(e);
      }
    }
  };

  const handleUserSpokenInput = async (spokenText) => {
    if (!spokenText.trim()) return;

    const newTurn = turnCount + 1;
    setTurnCount(newTurn);

    const updatedTranscript = [...transcript, { sender: 'user', text: spokenText }];
    setTranscript(updatedTranscript);
    setStatusMessage('Processando resposta...');

    if (newTurn >= maxTurns) {
      speakText("Hey, I need to go now! Let's talk again soon. Bye!");
      setTimeout(() => handleEndCall(), 4000);
      return;
    }

    try {
      const voiceSystemPrompt = selectedChar.getSystemPrompt(currentLang.name, currentLevel);
      const historyForAI = updatedTranscript.map(t => ({
        sender: t.sender === 'user' ? 'user' : 'ai',
        text: t.text
      }));

      // Força o modelo 'fast' (gemini-3.5-flash-lite) garantindo máxima velocidade na chamada de voz
      const aiReply = await sendChatMessage(
        historyForAI,
        currentLang,
        'voice_call',
        spokenText,
        currentLevel,
        { voiceSystemPrompt },
        'fast' 
      );

      setTranscript(prev => [...prev, { sender: 'ai', text: aiReply }]);
      speakText(aiReply);

    } catch (error) {
      console.error('Erro na chamada de voz:', error);
      speakText("Sorry, I didn't catch that. Could you repeat?");
    }
  };

  const handleStartCall = () => {
    setInCall(true);
    setTurnCount(0);
    const greeting = getGreetingForLanguage(currentLang.name);
    setTranscript([{ sender: 'ai', text: greeting }]);
    speakText(greeting);
  };

  const handleEndCall = () => {
    if (recognitionRef.current) recognitionRef.current.stop();
    if (synthRef) synthRef.cancel();
    setInCall(false);
    setIsRecording(false);
    setIsAiSpeaking(false);
  };

  const toggleMute = () => {
    if (isMuted) {
      setIsMuted(false);
      setStatusMessage('Toque no microfone para falar');
    } else {
      setIsMuted(true);
      if (isRecording) recognitionRef.current?.stop();
      setStatusMessage('Microfone silenciado');
    }
  };

  if (!inCall) {
    return (
      <div className="p-4 space-y-5 pb-24">
        <div>
          <span className="text-[10px] text-indigo-600 font-bold tracking-wider uppercase">Conversação por Áudio</span>
          <h1 className="text-xl font-bold text-slate-800">Chamada com Amigos</h1>
          <p className="text-xs text-slate-400 mt-0.5">Escolha um amigo para ligar e colocar o papo em dia em {currentLang.name}.</p>
        </div>

        <div className="flex justify-between items-center bg-white p-3 rounded-2xl border border-slate-100 shadow-xs">
          <div className="flex items-center gap-2">
            <span className="text-lg">⚙️</span>
            <div>
              <h4 className="text-xs font-bold text-slate-800">Ajustes da Chamada</h4>
              <p className="text-[10px] text-slate-400">Velocidade: {speechSpeed}x | Limite: {maxTurns} trocas</p>
            </div>
          </div>
          <button
            onClick={() => setIsModalOpen(true)}
            className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition-colors flex items-center gap-1"
          >
            <Sliders size={14} /> Configurar
          </button>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-semibold text-slate-600">Escolha com quem vai falar:</label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {VOICE_CHARACTERS.map((char) => (
              <div
                key={char.id}
                onClick={() => setSelectedChar(char)}
                className={`p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between relative ${
                  selectedChar.id === char.id
                    ? 'border-indigo-600 bg-indigo-50/40 shadow-sm ring-1 ring-indigo-600'
                    : 'border-slate-100 bg-white hover:border-slate-200'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-indigo-100 text-indigo-600 flex items-center justify-center text-2xl flex-shrink-0 shadow-2xs">
                    {char.avatar}
                  </div>
                  <div className="space-y-0.5 flex-1">
                    <div className="flex justify-between items-center">
                      <h3 className="text-xs font-bold text-slate-800">{char.name}</h3>
                      {selectedChar.id === char.id && (
                        <span className="w-2 h-2 rounded-full bg-indigo-600"></span>
                      )}
                    </div>
                    <p className="text-[10px] font-semibold text-indigo-600">{char.role}</p>
                    <p className="text-[11px] text-slate-500 leading-tight pt-1">{char.description}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <button
          onClick={handleStartCall}
          className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-4 rounded-2xl shadow-lg shadow-emerald-600/20 flex items-center justify-center gap-2 transition-all text-xs"
        >
          <Phone size={16} /> Ligar para {selectedChar.name} ({currentLang.name})
        </button>

        {isModalOpen && (
          <div className="absolute inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-2xs">
            <div className="bg-white w-full max-w-sm rounded-2xl p-5 space-y-5 shadow-2xl border border-slate-100">
              <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                  <Sliders size={16} className="text-indigo-600" /> Configurações da Chamada
                </h3>
                <button onClick={() => setIsModalOpen(false)} className="p-1 text-slate-400 hover:text-slate-600 rounded-full">
                  <X size={18} />
                </button>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-xs font-semibold text-slate-600">
                  <span>Velocidade da Voz (TTS)</span>
                  <span className="text-indigo-600">{speechSpeed}x</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { val: 0.8, label: 'Lenta (0.8x)' },
                    { val: 1.0, label: 'Normal (1.0x)' },
                    { val: 1.2, label: 'Rápida (1.2x)' }
                  ].map((s) => (
                    <button
                      key={s.val}
                      type="button"
                      onClick={() => setSpeechSpeed(s.val)}
                      className={`py-2 px-2 rounded-xl text-[11px] font-bold border transition-all ${
                        speechSpeed === s.val ? 'bg-indigo-50 text-indigo-700 border-indigo-300' : 'bg-slate-50 text-slate-600 border-slate-200'
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-xs font-semibold text-slate-600">
                  <span>Duração (Trocas de Mensagem)</span>
                  <span className="text-indigo-600">{maxTurns} turnos</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { val: 6, label: 'Curta (6)' },
                    { val: 10, label: 'Média (10)' },
                    { val: 16, label: 'Longa (16)' }
                  ].map((t) => (
                    <button
                      key={t.val}
                      type="button"
                      onClick={() => setMaxTurns(t.val)}
                      className={`py-2 px-2 rounded-xl text-[11px] font-bold border transition-all ${
                        maxTurns === t.val ? 'bg-indigo-50 text-indigo-700 border-indigo-300' : 'bg-slate-50 text-slate-600 border-slate-200'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={() => setIsModalOpen(false)}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 rounded-xl text-xs transition-all shadow-md flex items-center justify-center gap-1.5"
              >
                <Check size={16} /> Salvar Configurações
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] bg-slate-900 text-white p-6 justify-between items-center text-center relative overflow-hidden">
      
      <div className="pt-4 space-y-1 w-full flex flex-col items-center">
        <span className="text-[10px] uppercase tracking-widest text-emerald-400 font-bold animate-pulse flex items-center gap-1">
          ● Ligação em Andamento ({turnCount}/{maxTurns})
        </span>
        <h2 className="text-lg font-bold flex items-center gap-2 mt-1">
          <span>{selectedChar.avatar}</span> {selectedChar.name}
        </h2>
        <p className="text-[11px] text-slate-400">Idioma: {currentLang.name} ({currentLevel})</p>
      </div>

      <div className="my-auto space-y-4 w-full max-w-xs flex flex-col items-center">
        <div className="bg-slate-800/90 px-4 py-3 rounded-2xl border border-slate-700/50 w-full space-y-2 shadow-lg">
          <span className={`text-xs font-semibold block ${isRecording ? 'text-emerald-400 animate-pulse' : isAiSpeaking ? 'text-indigo-400 animate-pulse' : 'text-slate-300'}`}>
            {statusMessage}
          </span>
          
          {(isRecording || isAiSpeaking) && (
            <div className="flex items-center justify-center gap-1 pt-1">
              <div className={`w-1.5 h-6 rounded-full animate-bounce ${isRecording ? 'bg-emerald-400' : 'bg-indigo-400'}`}></div>
              <div className={`w-1.5 h-10 rounded-full animate-bounce delay-75 ${isRecording ? 'bg-emerald-500' : 'bg-indigo-300'}`}></div>
              <div className={`w-1.5 h-8 rounded-full animate-bounce delay-150 ${isRecording ? 'bg-emerald-400' : 'bg-indigo-500'}`}></div>
            </div>
          )}
        </div>

        {transcript.length > 0 && (
          <div className="bg-slate-800/60 p-3 rounded-2xl border border-slate-700/30 text-xs text-slate-300 max-w-xs w-full">
            <span className="text-[10px] text-slate-400 block font-semibold mb-0.5">
              {transcript[transcript.length - 1].sender === 'ai' ? selectedChar.name : 'Você'}:
            </span>
            <p className="italic">"{transcript[transcript.length - 1].text}"</p>
          </div>
        )}
      </div>

      <div className="w-full pb-4 flex flex-col items-center gap-4">
        <button
          onClick={toggleRecording}
          disabled={isAiSpeaking || isMuted}
          className={`px-6 py-4 rounded-full font-bold text-xs flex items-center gap-2 transition-all shadow-xl disabled:opacity-50 ${
            isRecording 
              ? 'bg-emerald-500 text-slate-900 animate-pulse ring-4 ring-emerald-500/30' 
              : 'bg-indigo-600 hover:bg-indigo-700 text-white'
          }`}
        >
          {isRecording ? <Square size={18} /> : <Mic size={18} />}
          {isRecording ? 'Parar e Enviar' : 'Toque para Falar'}
        </button>

        <div className="flex justify-center items-center gap-6 pt-2">
          <button 
            onClick={toggleMute}
            className={`p-3 rounded-full transition-colors ${isMuted ? 'bg-amber-500 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}`}
            title="Mutar"
          >
            {isMuted ? <MicOff size={18} /> : <Mic size={18} />}
          </button>

          <button 
            onClick={handleEndCall}
            className="p-4 rounded-full bg-rose-600 text-white shadow-lg hover:bg-rose-700 transition-colors"
            title="Encerrar ligação"
          >
            <Phone size={22} className="rotate-[135deg]" />
          </button>

          <button 
            onClick={() => speakText(transcript[transcript.length - 1]?.text || "Hello!")}
            className="p-3 rounded-full bg-slate-800 text-slate-300 hover:bg-slate-700 transition-colors"
            title="Repetir áudio"
          >
            <Volume2 size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}