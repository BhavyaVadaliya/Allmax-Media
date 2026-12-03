'use client';

import React, { useState } from 'react';
import { Flame, Lock, Home, User, Check, Copy } from 'lucide-react';
import { CreatorProfile, PostHistoryItem } from '@/types';

interface ProfileScreenProps {
  profile: CreatorProfile;
  onUpdateProfile: (profile: CreatorProfile) => void;
  postHistory: PostHistoryItem[];
  onGoHome: () => void;
}

export const ProfileScreen: React.FC<ProfileScreenProps> = ({
  profile,
  onUpdateProfile,
  postHistory,
  onGoHome,
}) => {
  const [draftName, setDraftName] = useState(profile.studioName);
  const [draftHandle, setDraftHandle] = useState(profile.handle);
  const [draftCode, setDraftCode] = useState(profile.promoCode);
  const [copiedCode, setCopiedCode] = useState(false);
  const [savedBanner, setSavedBanner] = useState(false);

  const totalSaves = postHistory.reduce((acc, item) => acc + item.saves, 0);
  const totalCodeUses = postHistory.reduce((acc, item) => acc + item.codeUses, 0);

  const handleCopyCode = () => {
    navigator.clipboard.writeText(profile.promoCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile({
      studioName: draftName.trim() || "Alex's Studio",
      handle: draftHandle.trim() || '@alex_lifts_allmax',
      promoCode: draftCode.trim() || 'ALEX15 • 20% OFF',
    });
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 2200);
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

      {/* Main Scrollable Profile Content */}
      <main className="relative z-10 flex-1 min-h-0 overflow-y-auto scrollbar-none px-4 py-4 max-w-lg w-full mx-auto space-y-4">
        <div className="flex items-center space-x-2">
          <User className="w-5 h-5 text-emerald-400" />
          <h1 className="text-xl font-black text-white tracking-tight">Creator Profile</h1>
        </div>

        {/* 1. Private Creator Workspace Card (Moved from Home Screen) */}
        <section className="rounded-3xl bg-white/[0.06] backdrop-blur-md border border-white/12 p-4 space-y-3.5 shadow-lg">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <span className="text-[10px] font-black tracking-[0.14em] text-slate-400 uppercase block">
                PRIVATE CREATOR WORKSPACE
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight mt-0.5 truncate">
                {profile.studioName}
              </h2>
              <p className="text-xs font-mono text-slate-400 mt-0.5 truncate">{profile.handle}</p>
            </div>

            {/* Active Promo Code Pill */}
            <button
              onClick={handleCopyCode}
              className="shrink-0 text-right px-3 py-1.5 rounded-2xl bg-[#FF4800]/15 border border-[#FF4800]/45 hover:bg-[#FF4800]/25 active:scale-95 transition-all"
              title="Tap to copy promo code"
            >
              <span className="text-[9px] font-black tracking-wider text-[#FF6A2B] uppercase block">
                {copiedCode ? '✓ COPIED' : 'ACTIVE CODE'}
              </span>
              <span className="text-xs font-black text-white tracking-wide flex items-center justify-end gap-1 mt-0.5">
                <span>{profile.promoCode}</span>
                {copiedCode ? (
                  <Check className="w-3 h-3 text-emerald-400" />
                ) : (
                  <Copy className="w-2.5 h-2.5 text-slate-300" />
                )}
              </span>
            </button>
          </div>

          {/* 3 Metric Stat Cards */}
          <div className="grid grid-cols-3 gap-2">
            <div className="rounded-2xl bg-black/30 border border-white/10 py-2.5 px-2 text-center">
              <span className="text-lg sm:text-xl font-black text-white block leading-none">
                {postHistory.length}
              </span>
              <span className="text-[10px] font-bold text-slate-400 mt-1 block">
                Posts Created
              </span>
            </div>

            <div className="rounded-2xl bg-black/30 border border-white/10 py-2.5 px-2 text-center">
              <span className="text-lg sm:text-xl font-black text-emerald-400 block leading-none">
                {totalSaves.toLocaleString()}
              </span>
              <span className="text-[10px] font-bold text-slate-400 mt-1 block">Total Saves</span>
            </div>

            <div className="rounded-2xl bg-black/30 border border-white/10 py-2.5 px-2 text-center">
              <span className="text-lg sm:text-xl font-black text-[#FF6A2B] block leading-none">
                {totalCodeUses.toLocaleString()}
              </span>
              <span className="text-[10px] font-bold text-slate-400 mt-1 block">Code Uses</span>
            </div>
          </div>
        </section>

        {/* 2. Edit Profile Form */}
        <section className="rounded-3xl bg-white/[0.06] backdrop-blur-md border border-white/12 p-4 space-y-3.5 shadow-lg">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-black text-white uppercase tracking-wider">
              Edit Profile Details
            </h2>
            {savedBanner && (
              <span className="inline-flex items-center space-x-1 text-[11px] font-bold text-emerald-400">
                <Check className="w-3.5 h-3.5" />
                <span>Saved</span>
              </span>
            )}
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-3">
            <div>
              <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1">
                Studio / Display Name
              </label>
              <input
                type="text"
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-black/35 border border-white/15 text-sm font-bold text-white focus:outline-none focus:border-[#FF4800]"
                placeholder="Alex's Studio"
              />
            </div>

            <div>
              <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1">
                Creator Handle
              </label>
              <input
                type="text"
                value={draftHandle}
                onChange={(e) => setDraftHandle(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-black/35 border border-white/15 text-sm font-mono font-bold text-white focus:outline-none focus:border-[#FF4800]"
                placeholder="@alex_lifts_allmax"
              />
            </div>

            <div>
              <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1">
                Promo Code
              </label>
              <input
                type="text"
                value={draftCode}
                onChange={(e) => setDraftCode(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-black/35 border border-white/15 text-sm font-black text-white focus:outline-none focus:border-[#FF4800]"
                placeholder="ALEX15 • 20% OFF"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-2xl bg-[#FF4800] hover:bg-[#E63E00] text-white font-black text-xs uppercase tracking-wider shadow-md shadow-orange-500/25 active:scale-95 transition-all"
            >
              Save Profile
            </button>
          </form>
        </section>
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
