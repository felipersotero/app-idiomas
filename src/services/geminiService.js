// src/services/geminiService.js

const API_Key = import.meta.env.VITE_GEMINI_API_KEY || '';

async function fetchWithModelSelection(contents, aiModelMode, timeoutMs = 10000) {
  const tryFetchModel = async (modelName) => {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${API_Key}`;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error?.message || `HTTP ${response.status}`);
      }

      return await response.json();
    } catch (err) {
      clearTimeout(timeoutId);
      throw err;
    }
  };

  // Se o usuário escolheu o modo Rápido/Econômico, usa direto o modelo mais leve
  if (aiModelMode === 'fast') {
    return await tryFetchModel('gemini-3.5-flash-lite');
  }

  // Se escolheu o modo Avançado: tenta o 3.8-flash primeiro, com fallback para o 3.5-flash-lite
  try {
    return await tryFetchModel('gemini-3.8-flash');
  } catch (error) {
    console.warn("Modelo principal instável ou demorado. Usando fallback para gemini-3.5-flash-lite...", error);
    try {
      return await tryFetchModel('gemini-3.5-flash-lite');
    } catch (fallbackError) {
      throw new Error("Servidores sobrecarregados. Tente novamente em instantes.");
    }
  }
}

export async function sendChatMessage(history, currentLang, mode, userMessage, currentLevel = 'B1', config = {}, aiModelMode = 'advanced') {
  if (!API_Key) {
    console.warn("VITE_GEMINI_API_KEY não encontrada no .env. Usando modo simulação.");
    return simulateOfflineResponse(mode, currentLang.name, userMessage, currentLevel);
  }

  const { chatStyle = 'casual', responseLength = 'medium' } = config;

  let systemInstruction = '';
  
//   if (mode === 'immersion') {
//     systemInstruction = `Você é um parceiro de conversa nativo em ${currentLang.name}. 
// - O nível do usuário é **${currentLevel}**. Adapte seu vocabulário e gramática estritamente para este nível.
// - Estilo: **${chatStyle === 'formal' ? 'Formal' : chatStyle === 'strict_corrections' ? 'Com correções pontuais' : 'Casual'}**.
// - Extensão da resposta: **${responseLength === 'short' ? 'Curta (1-2 frases)' : responseLength === 'detailed' ? 'Detalhada' : 'Média (2-4 frases)'}**.
// - Responda estritamente em ${currentLang.name}. Se o usuário cometer erros graves, inclua uma breve correção entre parênteses ao final.`;
//   } else {
//     systemInstruction = `Você é um tutor especialista de ${currentLang.name} para falantes de Português do Brasil.
// - Nível do aluno: **${currentLevel}**.
// - Explique as dúvidas em **Português do Brasil**, com exemplos práticos em ${currentLang.name}.`;
//   }

  if (mode === 'voice_call') {
    systemInstruction = config.voiceSystemPrompt || `Você é um amigo conversando por ligação telefônica em ${currentLang.name} (Nível ${currentLevel}). Responda com no máximo 2 frases curtas e diretas.`;
  } else if (mode === 'immersion') {
    systemInstruction = `Você é um parceiro de conversa nativo em ${currentLang.name}. 
- O nível do usuário é **${currentLevel}**. Adapte seu vocabulário e gramática estritamente para este nível.
- Estilo: **${chatStyle === 'formal' ? 'Formal' : chatStyle === 'strict_corrections' ? 'Com correções pontuais' : 'Casual'}**.
- Extensão da resposta: **${responseLength === 'short' ? 'Curta (1-2 frases)' : responseLength === 'detailed' ? 'Detalhada' : 'Média (2-4 frases)'}**.
- Responda estritamente em ${currentLang.name}. Se o usuário cometer erros graves, inclua uma breve correção entre parênteses e em *itálico* ao final.`;
  } else {
    // Novo Prompt do Tutor: Conciso, estruturado e sem enrolação
    systemInstruction = `Você é um tutor objetivo de ${currentLang.name} para falantes de Português do Brasil (Nível do aluno: ${currentLevel}).
REGRAS DE RESPOSTA:
- Vá direto à resposta na primeira linha. NUNCA use introduções (ex: "Ótima pergunta!", "Claro!") nem despedidas.
- Seja conciso e use bullet points curtos.
- Use **negrito** para destacar termos-chave e *itálico* para traduções ou observações.
- Forneça no máximo 2 exemplos práticos curtos em ${currentLang.name} com tradução.`;
  }
  
  const contents = [
    {
      role: 'user',
      parts: [{ text: `[INSTRUÇÃO DO SISTEMA]: ${systemInstruction}` }]
    },
    {
      role: 'model',
      parts: [{ text: `Entendido. Configurado como ${mode === 'immersion' ? 'parceiro de imersão' : 'tutor'} em ${currentLang.name} nível ${currentLevel}.` }]
    }
  ];

  history.forEach((msg) => {
    contents.push({
      role: msg.sender === 'user' ? 'user' : 'model',
      parts: [{ text: msg.text }]
    });
  });

  contents.push({
    role: 'user',
    parts: [{ text: userMessage }]
  });

  try {
    const timeoutLimit = mode === 'tutor' ? 25000 : 15000;

    const data = await fetchWithModelSelection(contents, aiModelMode, timeoutLimit);
    const parts = data.candidates?.[0]?.content?.parts || [];
    const fullResponse = parts
      .filter((part) => part.text)
      .map((part) => part.text)
      .join('');

    return fullResponse || 'Não consegui obter uma resposta válida.';
  } catch (error) {
    console.error('Erro na chamada do Gemini:', error);
    if (error.name === 'AbortError') {
      return '⏱️ A IA demorou muito para responder e a conexão expirou. O Modo Tutor exige explicações longas; por favor, tente enviar sua mensagem novamente.';
    }
    return '⚠️ Ocorreu um pico de instabilidade na IA. Por favor, tente enviar sua mensagem novamente em instantes.';
    throw error;
  }
}

function simulateOfflineResponse(mode, langName, message, level) {
  return new Promise((resolve) => {
    setTimeout(() => {
      if (mode === 'immersion') {
        resolve(`[Simulação ${langName} - ${level}] That's great! Talking about "${message}" is good practice.`);
      } else {
        resolve(`[Tutor ${langName}] Boa pergunta! Para "${message}", no nível ${level} usamos esta estrutura...`);
      }
    }, 700);
  });
}