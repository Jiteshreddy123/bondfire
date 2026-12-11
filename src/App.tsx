import React, { useState, useEffect } from 'react';
import { ChatProvider, useChat } from './context/ChatContext';
import { LandingPage } from './components/LandingPage';
import { UserSwitcher } from './components/UserSwitcher';
import { Sidebar } from './components/Sidebar';
import { ChatWindow } from './components/ChatWindow';
import { ProfileModal } from './components/ProfileModal';
import { CadenceModal } from './components/CadenceModal';
import { ConnectModal } from './components/ConnectModal';

const MainApp: React.FC = () => {
  const { isLoading, currentUser, activeConversation } = useChat();
  const [forceLanding, setForceLanding] = useState(false);
  const [mobileShowChat, setMobileShowChat] = useState(false);

  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isCadenceOpen, setIsCadenceOpen] = useState(false);
  const [connectModalTab, setConnectModalTab] = useState<'my-qr' | 'scan' | 'phone' | 'phone-login' | null>(null);

  useEffect(() => {
    if (activeConversation) {
      setMobileShowChat(true);
    }
  }, [activeConversation?.id]);

  if (isLoading) {
    return (
      <div className="h-screen w-screen cozy-paper-dots flex flex-col items-center justify-center select-none">
        <div className="w-16 h-16 rounded-3xl bg-pastel-peach border border-pastel-peachBorder flex items-center justify-center mb-4 shadow-soft text-3xl animate-wiggle-soft">
          🪵
        </div>
        <div className="text-lg font-bold text-pastel-textMain font-['Fraunces']">
          Warming up Bondfire...
        </div>
        <div className="text-xs text-pastel-textMuted mt-1">Just a second ✨</div>
      </div>
    );
  }

  // Show landing/login screen if not signed in yet, or if user clicked Home
  if (!currentUser || forceLanding) {
    return <LandingPage onEnterApp={() => setForceLanding(false)} />;
  }

  const openConnectModal = (tab: 'my-qr' | 'scan' | 'phone' | 'phone-login' = 'my-qr') => {
    setConnectModalTab(tab);
  };

  return (
    <div className="h-screen w-screen flex flex-col bg-pastel-bg text-pastel-textMain overflow-hidden animate-fade-in">
      <UserSwitcher
        onOpenProfile={() => setIsProfileOpen(true)}
        onOpenConnect={openConnectModal}
        onBackToLanding={() => setForceLanding(true)}
      />

      {/* Responsive Split Chat Workspace */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Sidebar (always visible on md+, hidden on mobile when inside a chat) */}
        <div className={`${mobileShowChat && activeConversation ? 'hidden md:flex' : 'flex'} w-full md:w-auto h-full`}>
          <Sidebar
            onOpenProfile={() => setIsProfileOpen(true)}
            onOpenConnect={openConnectModal}
            onSelectConversationMobile={() => setMobileShowChat(true)}
          />
        </div>

        {/* Chat Window (always visible on md+, shown on mobile when a chat is opened) */}
        <div className={`${mobileShowChat && activeConversation ? 'flex' : 'hidden md:flex'} flex-1 h-full min-w-0`}>
          <ChatWindow
            onOpenCadence={() => setIsCadenceOpen(true)}
            onOpenProfile={() => setIsProfileOpen(true)}
            onOpenConnect={openConnectModal}
            onBackMobile={() => setMobileShowChat(false)}
          />
        </div>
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
      <ConnectModal
        isOpen={connectModalTab !== null}
        initialTab={connectModalTab || 'my-qr'}
        onClose={() => setConnectModalTab(null)}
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
