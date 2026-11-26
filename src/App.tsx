import React, { useState } from 'react';
import { ChatProvider, useChat } from './context/ChatContext';
import { LandingPage } from './components/LandingPage';
import { UserSwitcher } from './components/UserSwitcher';
import { Sidebar } from './components/Sidebar';
import { ChatWindow } from './components/ChatWindow';
import { ProfileModal } from './components/ProfileModal';
import { CadenceModal } from './components/CadenceModal';
import { AddContactModal } from './components/AddContactModal';
import { Flame } from 'lucide-react';

const MainApp: React.FC = () => {
  const { isLoading } = useChat();
  const [currentView, setCurrentView] = useState<'landing' | 'app'>('landing');
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isCadenceOpen, setIsCadenceOpen] = useState(false);
  const [isAddContactOpen, setIsAddContactOpen] = useState(false);

  // If on landing page, display the landing page
  if (currentView === 'landing') {
    return <LandingPage onEnterApp={() => setCurrentView('app')} />;
  }

  if (isLoading) {
    return (
      <div className="h-screen w-screen bg-pastel-bg flex flex-col items-center justify-center select-none">
        <div className="w-16 h-16 rounded-3xl bg-pastel-peach border border-pastel-peachBorder flex items-center justify-center mb-4 shadow-soft">
          <Flame className="w-8 h-8 text-brand-500 animate-flame-pulse" />
        </div>
        <div className="text-base font-bold text-pastel-textMain font-['Outfit']">
          Kindling Bondfire...
        </div>
        <div className="text-xs text-pastel-textMuted mt-1">Connecting without the awkwardness</div>
      </div>
    );
  }

  return (
    <div className="h-screen w-screen flex flex-col bg-pastel-bg text-pastel-textMain overflow-hidden select-none animate-fade-in">
      {/* Top Bar with Demo Persona Switcher & Back to Landing */}
      <UserSwitcher
        onOpenProfile={() => setIsProfileOpen(true)}
        onBackToLanding={() => setCurrentView('landing')}
      />

      {/* Main Chat Layout */}
      <div className="flex-1 flex overflow-hidden">
        <Sidebar
          onOpenProfile={() => setIsProfileOpen(true)}
          onOpenAddContact={() => setIsAddContactOpen(true)}
        />
        <ChatWindow
          onOpenCadence={() => setIsCadenceOpen(true)}
          onOpenProfile={() => setIsProfileOpen(true)}
        />
      </div>

      {/* Modals */}
      <ProfileModal
        isOpen={isProfileOpen}
        onClose={() => setIsProfileOpen(false)}
      />
      <CadenceModal
        isOpen={isCadenceOpen}
        onClose={() => setIsCadenceOpen(false)}
      />
      <AddContactModal
        isOpen={isAddContactOpen}
        onClose={() => setIsAddContactOpen(false)}
      />
    </div>
  );
};

export default function App() {
  return (
    <ChatProvider>
      <MainApp />
    </ChatProvider>
  );
}
