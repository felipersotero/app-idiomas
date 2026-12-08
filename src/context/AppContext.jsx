// src/context/AppContext.jsx
import React, { createContext, useContext, useState, useEffect } from 'react';

const AppContext = createContext();

const SUPPORTED_LANGUAGES = [
  { name: 'Inglês', code: 'en', flag: '🇺🇸', defaultLevel: 'B1' },
  { name: 'Espanhol', code: 'es', flag: '🇪🇸', defaultLevel: 'A2' },
  { name: 'Francês', code: 'fr', flag: '🇫🇷', defaultLevel: 'A1' },
  { name: 'Italiano', code: 'it', flag: '🇮🇹', defaultLevel: 'A1' },
  { name: 'Alemão', code: 'de', flag: '🇩🇪', defaultLevel: 'A1' },
];

const AVAILABLE_LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1'];

// Gera as mensagens iniciais padrão para um idioma e nível
// Função auxiliar que define as saudações iniciais dinâmicas por idioma e nível
const getInitialMessages = (langName, level) => {
  let immersionGreeting = '';

  switch (langName) {
    case 'Inglês':
      immersionGreeting = `Hello! Ready to practice English at level ${level}? What would you like to talk about today?`;
      break;
    case 'Espanhol':
      immersionGreeting = `¡Hola! ¿Listo para practicar español en nivel ${level}? ¿De qué te gustaría hablar hoy?`;
      break;
    case 'Francês':
      immersionGreeting = `Bonjour ! Prêt à pratiquer le français au niveau ${level} ? De quoi aimerais-tu parler aujourd'hui ?`;
      break;
    case 'Italiano':
      immersionGreeting = `Ciao! Pronto a praticare l'italiano al livello ${level}? Di cosa vorresti parlare oggi?`;
      break;
    case 'Alemão':
      immersionGreeting = `Hallo! Bist du bereit, Deutsch auf Niveau ${level} zu üben? Worüber möchtest du heute sprechen?`;
      break;
    default:
      immersionGreeting = `Hello! Ready to practice ${langName} at level ${level}?`;
  }

  return {
    immersion: [
      {
        sender: 'ai',
        text: immersionGreeting
      }
    ],
    tutor: [
      {
        sender: 'ai',
        text: `Olá! Sou seu tutor de ${langName} (Nível ${level}). Pode me perguntar sobre regras gramaticais, traduções ou tirar qualquer dúvida!`
      }
    ]
  };
};

export function AppProvider({ children }) {
  const [currentLang, setCurrentLang] = useState(() => {
    const saved = localStorage.getItem('lingua_app_lang');
    return saved ? JSON.parse(saved) : SUPPORTED_LANGUAGES[0];
  });

  const [languageLevels, setLanguageLevels] = useState(() => {
    const saved = localStorage.getItem('lingua_app_language_levels');
    if (saved) return JSON.parse(saved);
    const initialLevels = {};
    SUPPORTED_LANGUAGES.forEach(lang => {
      initialLevels[lang.name] = lang.defaultLevel;
    });
    return initialLevels;
  });

  const [aiModelMode, setAiModelMode] = useState(() => {
    return localStorage.getItem('lingua_app_ai_model') || 'advanced';
  });

  // Histórico de chats salvo por idioma e modo
  const [chatHistories, setChatHistories] = useState(() => {
    const saved = localStorage.getItem('lingua_app_chat_histories');
    return saved ? JSON.parse(saved) : {};
  });

  const [streak, setStreak] = useState(() => {
    const saved = localStorage.getItem('lingua_app_streak');
    return saved ? JSON.parse(saved) : 5;
  });

  const [savedWordsCount, setSavedWordsCount] = useState(() => {
    const saved = localStorage.getItem('lingua_app_words');
    return saved ? JSON.parse(saved) : 142;
  });

  useEffect(() => {
    localStorage.setItem('lingua_app_lang', JSON.stringify(currentLang));
  }, [currentLang]);

  useEffect(() => {
    localStorage.setItem('lingua_app_language_levels', JSON.stringify(languageLevels));
  }, [languageLevels]);

  useEffect(() => {
    localStorage.setItem('lingua_app_ai_model', aiModelMode);
  }, [aiModelMode]);

  useEffect(() => {
    localStorage.setItem('lingua_app_chat_histories', JSON.stringify(chatHistories));
  }, [chatHistories]);

  useEffect(() => {
    localStorage.setItem('lingua_app_streak', JSON.stringify(streak));
  }, [streak]);

  useEffect(() => {
    localStorage.setItem('lingua_app_words', JSON.stringify(savedWordsCount));
  }, [savedWordsCount]);

  const changeLanguage = (langName) => {
    const found = SUPPORTED_LANGUAGES.find((l) => l.name === langName);
    if (found) setCurrentLang(found);
  };

  const setCurrentLevel = (newLevel) => {
    setLanguageLevels((prev) => ({
      ...prev,
      [currentLang.name]: newLevel,
    }));
  };

  const currentLevel = languageLevels[currentLang.name] || currentLang.defaultLevel;

  // Retorna as mensagens do idioma atual e modo ('immersion' ou 'tutor')
  const getMessages = (mode) => {
    const langData = chatHistories[currentLang.name];
    if (langData && langData[mode] && langData[mode].length > 0) {
      return langData[mode];
    }
    return getInitialMessages(currentLang.name, currentLevel)[mode];
  };

  // Atualiza as mensagens do idioma atual e modo
  const updateMessages = (mode, newMessages) => {
    setChatHistories((prev) => {
      const currentLangData = prev[currentLang.name] || getInitialMessages(currentLang.name, currentLevel);
      return {
        ...prev,
        [currentLang.name]: {
          ...currentLangData,
          [mode]: newMessages
        }
      };
    });
  };

  // Limpa o histórico do modo atual no idioma selecionado
  const clearChatHistory = (mode) => {
    const defaultMsgs = getInitialMessages(currentLang.name, currentLevel)[mode];
    updateMessages(mode, defaultMsgs);
  };

  return (
    <AppContext.Provider
      value={{
        currentLang,
        changeLanguage,
        SUPPORTED_LANGUAGES,
        currentLevel,
        setCurrentLevel,
        AVAILABLE_LEVELS,
        aiModelMode,
        setAiModelMode,
        getMessages,
        updateMessages,
        clearChatHistory,
        streak,
        savedWordsCount,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  return useContext(AppContext);
}