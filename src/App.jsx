import React, { useState } from 'react';
import { Home as HomeIcon, MessageSquare, PhoneCall, MapPin, BookOpen } from 'lucide-react';

import Home from './pages/Home';
import ChatText from './pages/ChatText';
import ChatVoice from './pages/ChatVoice';
import ChatScenarios from './pages/ChatScenarios';
import Grammar from './pages/Grammar';
import Header from './components/Header';

export default function App() {
  const [activeTab, setActiveTab] = useState('home');

  const renderScreen = () => {
    switch (activeTab) {
      case 'home': return <Home />;
      case 'chat': return <ChatText />;
      case 'voice': return <ChatVoice />;
      case 'scenarios': return <ChatScenarios />;
      case 'grammar': return <Grammar />;
      default: return <Home />;
    }
  };

  return (
    <div className="flex flex-col h-screen max-w-md mx-auto bg-slate-50 text-slate-800 shadow-2xl overflow-hidden relative border-x border-slate-200">
      
      {/* Header Fixo com o Idioma Atual */}
      <Header />

      {/* Área Dinâmica da Página Atual */}
      <main className="flex-1 overflow-y-auto pb-20">
        {renderScreen()}
      </main>

      {/* Barra de Navegação Inferior (Bottom Tab) */}
      <nav className="absolute bottom-0 left-0 right-0 h-16 bg-white border-t border-slate-200 flex justify-around items-center px-2 z-50 shadow-lg">
        <TabButton active={activeTab === 'home'} onClick={() => setActiveTab('home')} icon={<HomeIcon size={22} />} label="Início" />
        <TabButton active={activeTab === 'chat'} onClick={() => setActiveTab('chat')} icon={<MessageSquare size={22} />} label="Chat" />
        <TabButton active={activeTab === 'voice'} onClick={() => setActiveTab('voice')} icon={<PhoneCall size={22} />} label="Chamada" />
        <TabButton active={activeTab === 'scenarios'} onClick={() => setActiveTab('scenarios')} icon={<MapPin size={22} />} label="Cenários" />
        <TabButton active={activeTab === 'grammar'} onClick={() => setActiveTab('grammar')} icon={<BookOpen size={22} />} label="Gramática" />
      </nav>
    </div>
  );
}

function TabButton({ active, onClick, icon, label }) {
  return (
    <button 
      onClick={onClick}
      className={`flex flex-col items-center justify-center w-full h-full transition-colors ${
        active ? 'text-indigo-600 font-semibold' : 'text-slate-400 hover:text-slate-600'
      }`}
    >
      {icon}
      <span className="text-[10px] mt-1">{label}</span>
    </button>
  );
}