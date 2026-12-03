'use client';

import React, { useState, useEffect } from 'react';
import {
  Flame,
  Lock,
  Home,
  Settings,
  Smartphone,
  RotateCcw,
  User,
  Sparkles,
  Check,
  Sliders,
} from 'lucide-react';
import { CreatorProfile } from '@/types';

interface SettingsScreenProps {
  profile: CreatorProfile;
  onOpenMobileModal: () => void;
  onReplayIntro: () => void;
  onOpenProfile: () => void;
  onGoHome: () => void;
}

interface StudioPreferences {
  defaultAspectRatio: '9:16' | '1:1' | '16:9';
  autoIncludePromoBadge: boolean;
  autoCopyCaption: boolean;
  hdExport: boolean;
}

const PREFS_KEY = 'allmax_studio_preferences_v1';

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  profile,
  onOpenMobileModal,
  onReplayIntro,
  onOpenProfile,
  onGoHome,
}) => {
  const [prefs, setPrefs] = useState<StudioPreferences>({
    defaultAspectRatio: '9:16',
    autoIncludePromoBadge: true,
    autoCopyCaption: true,
    hdExport: true,
  });
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(PREFS_KEY);
      if (raw) {
        setPrefs((prev) => ({ ...prev, ...JSON.parse(raw) }));
      }
    } catch {
      // Ignore storage error
    }
  }, []);

  const updatePrefs = (patch: Partial<StudioPreferences>) => {
    setPrefs((prev) => {
      const next = { ...prev, ...patch };
      try {
        localStorage.setItem(PREFS_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage error
      }
      return next;
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 1800);
  };

  return (
    <div className="relative h-full w-full bg-gradient-to-b from-[#080B12] via-[#0E1422] to-[#06080D] text-white flex flex-col overflow-hidden select-none safe-bottom">
      {/* Unified Top Header */}
      <header className="relative z-10 shrink-0 bg-[#0A0E18]/85 backdrop-blur-md border-b border-white/10 safe-top">
        <div className="px-4 py-3 flex items-center justify-between max-w-lg w-full mx-auto">
          <div className="flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-full bg-[#FF4800] flex items-center justify-center shadow-lg shadow-[#FF4800]/35">
              <Flame className="w-5 h-5 text-white fill-white" />
            </div>
            <div>
              <div className="flex items-center space-x-1 text-sm font-black tracking-wide uppercase">
                <span className="text-white">ALLMAX</span>
                <span className="text-[#FF4800]">STUDIO</span>
              </div>
              <div className="flex items-center space-x-1 text-[11px] font-mono text-slate-400">
                <Lock className="w-3 h-3 text-emerald-400" />
                <span className="truncate max-w-[160px]">{profile.handle}</span>
              </div>
            </div>
          </div>

          <button
            onClick={onGoHome}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-bold text-white active:scale-95 transition-all"
            title="Back to Home"
          >
            <Home className="w-3.5 h-3.5 text-[#FF4800]" />
            <span>Home</span>
          </button>
        </div>
      </header>

      {/* Main Scrollable Settings Content */}
      <main className="relative z-10 flex-1 min-h-0 overflow-y-auto scrollbar-none px-4 py-4 max-w-lg w-full mx-auto space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Settings className="w-5 h-5 text-[#FF4800]" />
            <h1 className="text-xl font-black text-white tracking-tight">Studio Settings</h1>
          </div>
          {savedNotice && (
            <span className="inline-flex items-center space-x-1 text-[11px] font-bold text-emerald-400">
              <Check className="w-3.5 h-3.5" />
              <span>Saved</span>
            </span>
          )}
        </div>

        {/* 1. Export & Studio Preferences */}
        <section className="rounded-3xl bg-white/[0.06] backdrop-blur-md border border-white/12 p-4 space-y-4 shadow-lg">
          <div className="flex items-center space-x-2">
            <Sliders className="w-4 h-4 text-[#FF4800]" />
            <h2 className="text-xs font-black text-white uppercase tracking-wider">
              Export &amp; Video Preferences
            </h2>
          </div>

          {/* Default Aspect Ratio */}
          <div className="space-y-2">
            <span className="block text-[10px] font-black uppercase tracking-wider text-slate-400">
              Default Reel Format
            </span>
            <div className="grid grid-cols-3 gap-2">
              {(['9:16', '1:1', '16:9'] as const).map((ratio) => {
                const active = prefs.defaultAspectRatio === ratio;
                return (
                  <button
                    key={ratio}
                    type="button"
                    onClick={() => updatePrefs({ defaultAspectRatio: ratio })}
                    className={`py-2 px-2 rounded-xl text-xs font-black border transition-all active:scale-95 ${
                      active
                        ? 'bg-[#FF4800] border-[#FF4800] text-white shadow-md shadow-[#FF4800]/25'
                        : 'bg-black/30 border-white/15 text-slate-300 hover:bg-white/10'
                    }`}
                  >
                    {ratio}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Toggles */}
          <div className="space-y-2.5 pt-1">
            <button
              type="button"
              onClick={() =>
                updatePrefs({ autoIncludePromoBadge: !prefs.autoIncludePromoBadge })
              }
              className="w-full flex items-center justify-between gap-3 p-3 rounded-2xl bg-black/30 border border-white/10 text-left"
            >
              <div>
                <div className="text-xs font-bold text-white">Promo Code Overlay</div>
                <div className="text-[10px] text-slate-400">
                  Auto-include promo code badge on packaged reels
                </div>
              </div>
              <span
                className={`w-10 h-6 rounded-full p-0.5 transition-colors flex items-center ${
                  prefs.autoIncludePromoBadge ? 'bg-[#FF4800] justify-end' : 'bg-white/15 justify-start'
                }`}
              >
                <span className="w-5 h-5 rounded-full bg-white shadow" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => updatePrefs({ autoCopyCaption: !prefs.autoCopyCaption })}
              className="w-full flex items-center justify-between gap-3 p-3 rounded-2xl bg-black/30 border border-white/10 text-left"
            >
              <div>
                <div className="text-xs font-bold text-white">Auto-Copy SEO Caption</div>
                <div className="text-[10px] text-slate-400">
                  Copy caption to clipboard when exporting reel
                </div>
              </div>
              <span
                className={`w-10 h-6 rounded-full p-0.5 transition-colors flex items-center ${
                  prefs.autoCopyCaption ? 'bg-[#FF4800] justify-end' : 'bg-white/15 justify-start'
                }`}
              >
                <span className="w-5 h-5 rounded-full bg-white shadow" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => updatePrefs({ hdExport: !prefs.hdExport })}
              className="w-full flex items-center justify-between gap-3 p-3 rounded-2xl bg-black/30 border border-white/10 text-left"
            >
              <div>
                <div className="text-xs font-bold text-white">1080p HD Export</div>
                <div className="text-[10px] text-slate-400">
                  Render high-bitrate video for Instagram &amp; TikTok
                </div>
              </div>
              <span
                className={`w-10 h-6 rounded-full p-0.5 transition-colors flex items-center ${
                  prefs.hdExport ? 'bg-[#FF4800] justify-end' : 'bg-white/15 justify-start'
                }`}
              >
                <span className="w-5 h-5 rounded-full bg-white shadow" />
              </span>
            </button>
          </div>
        </section>

        {/* 2. App & Device Tools */}
        <section className="rounded-3xl bg-white/[0.06] backdrop-blur-md border border-white/12 p-4 space-y-3 shadow-lg">
          <div className="flex items-center space-x-2">
            <Sparkles className="w-4 h-4 text-sky-400" />
            <h2 className="text-xs font-black text-white uppercase tracking-wider">
              App &amp; Device
            </h2>
          </div>

          <div className="space-y-2">
            <button
              type="button"
              onClick={onOpenMobileModal}
              className="w-full py-3 px-3.5 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-bold text-white flex items-center justify-between active:scale-[0.98] transition-all"
            >
              <span className="flex items-center space-x-2.5">
                <Smartphone className="w-4 h-4 text-[#FF4800]" />
                <span>Download Android APK</span>
              </span>
              <span className="text-[10px] font-mono text-slate-400">Mobile App</span>
            </button>

            <button
              type="button"
              onClick={onReplayIntro}
              className="w-full py-3 px-3.5 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-bold text-white flex items-center justify-between active:scale-[0.98] transition-all"
            >
              <span className="flex items-center space-x-2.5">
                <RotateCcw className="w-4 h-4 text-slate-300" />
                <span>Replay Intro Animation</span>
              </span>
              <span className="text-[10px] font-mono text-slate-400">Splash</span>
            </button>

            <button
              type="button"
              onClick={onOpenProfile}
              className="w-full py-3 px-3.5 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-bold text-white flex items-center justify-between active:scale-[0.98] transition-all"
            >
              <span className="flex items-center space-x-2.5">
                <User className="w-4 h-4 text-emerald-400" />
                <span>Edit Creator Profile</span>
              </span>
              <span className="text-[10px] font-mono text-slate-400 truncate max-w-[110px]">
                {profile.handle}
              </span>
            </button>
          </div>
        </section>

        <div className="text-center text-[10px] font-mono text-slate-500 pb-2">
          Allmax Studio • v1.0.0
        </div>
      </main>

      {/* Sticky Bottom Back to Home Bar */}
      <div className="relative z-10 shrink-0 bg-[#0A0E18]/90 backdrop-blur-md border-t border-white/10 p-3 max-w-lg w-full mx-auto">
        <button
          onClick={onGoHome}
          className="w-full py-3.5 px-4 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-black text-xs uppercase tracking-wider shadow-sm active:scale-95 transition-all flex items-center justify-center space-x-2"
        >
          <Home className="w-4 h-4 text-[#FF4800]" />
          <span>Back to Home</span>
        </button>
      </div>
    </div>
  );
};
