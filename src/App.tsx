import React, { useState } from 'react';
import { ChatProvider, useChat } from './context/ChatContext';
import { UserSwitcher } from './components/UserSwitcher';
import { Sidebar } from './components/Sidebar';
import { ChatWindow } from './components/ChatWindow';
import { ProfileModal } from './components/ProfileModal';
import { CadenceModal } from './components/CadenceModal';
import { AddContactModal } from './components/AddContactModal';
import { Flame } from 'lucide-react';

const MainApp: React.FC = () => {
  const { isLoading } = useChat();
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isCadenceOpen, setIsCadenceOpen] = useState(false);
  const [isAddContactOpen, setIsAddContactOpen] = useState(false);

  if (isLoading) {
    return (
      <div className="h-screen w-screen bg-[#0c0f17] flex flex-col items-center justify-center">
        <div className="w-16 h-16 rounded-2xl bg-brand-500/20 border border-brand-500/30 flex items-center justify-center mb-4">
          <Flame className="w-8 h-8 text-brand-500 animate-flame-pulse" />
        </div>
        <div className="text-base font-bold text-slate-100 font-['Outfit']">
          Kindling Bondfire...
        </div>
        <div className="text-xs text-slate-400 mt-1">Connecting without the awkwardness</div>
      </div>
    );
  }

  return (
    <div className="h-screen w-screen flex flex-col bg-[#0c0f17] overflow-hidden">
      {/* Top Bar with Demo Persona Switcher */}
      <UserSwitcher onOpenProfile={() => setIsProfileOpen(true)} />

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
