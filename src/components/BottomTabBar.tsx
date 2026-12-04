'use client';

import React from 'react';
import { Home, History, Video, Settings, User } from 'lucide-react';

interface BottomTabBarProps {
  activeTab: 'home' | 'history' | 'settings' | 'profile';
  onGoHome: () => void;
  onOpenHistory: () => void;
  onCreatePost: () => void;
  onOpenSettings: () => void;
  onOpenProfile: () => void;
}

export const BottomTabBar: React.FC<BottomTabBarProps> = ({
  activeTab,
  onGoHome,
  onOpenHistory,
  onCreatePost,
  onOpenSettings,
  onOpenProfile,
}) => {
  const itemClass = (isActive: boolean) =>
    `flex flex-col items-center space-y-1 transition-colors ${
      isActive ? 'text-[#FF4800]' : 'text-slate-400 hover:text-white'
    }`;

  return (
    <nav className="relative z-10 shrink-0 bg-[#0A0E18]/95 backdrop-blur-md border-t border-white/10 px-4 py-2.5">
      <div className="max-w-lg w-full mx-auto flex items-center justify-around">
        <button
          type="button"
          onClick={onGoHome}
          className={itemClass(activeTab === 'home')}
          aria-label="Home"
        >
          <Home className="w-5 h-5" />
          <span className="text-[10px] font-bold">Home</span>
        </button>

        <button
          type="button"
          onClick={onOpenHistory}
          className={itemClass(activeTab === 'history')}
          aria-label="History"
        >
          <History className="w-5 h-5" />
          <span className="text-[10px] font-bold">History</span>
        </button>

        <button
          type="button"
          onClick={onCreatePost}
          className="flex flex-col items-center space-y-1 text-slate-400 hover:text-[#FF4800] transition-colors"
          aria-label="Create"
        >
          <Video className="w-5 h-5" />
          <span className="text-[10px] font-bold">Create</span>
        </button>

        <button
          type="button"
          onClick={onOpenSettings}
          className={itemClass(activeTab === 'settings')}
          aria-label="Settings"
        >
          <Settings className="w-5 h-5" />
          <span className="text-[10px] font-bold">Settings</span>
        </button>

        <button
          type="button"
          onClick={onOpenProfile}
          className={itemClass(activeTab === 'profile')}
          aria-label="Profile"
        >
          <User className="w-5 h-5" />
          <span className="text-[10px] font-bold">Profile</span>
        </button>
      </div>
    </nav>
  );
};
