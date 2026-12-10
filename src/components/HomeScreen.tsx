'use client';

import React, { useState } from 'react';
import {
  Flame,
  History,
  ChevronRight,
  Settings,
  User,
  X,
  Video,
  QrCode,
  Instagram,
  Music2,
} from 'lucide-react';
import { BottomTabBar } from './BottomTabBar';
import { CreatorProfile, PostHistoryItem } from '@/types';

interface HomeScreenProps {
  profile: CreatorProfile;
  postHistory: PostHistoryItem[];
  onCreatePost: () => void;
  onOpenHistory: () => void;
  onOpenProfile: () => void;
  onOpenSettings: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  profile,
  postHistory,
  onCreatePost,
  onOpenHistory,
  onOpenProfile,
  onOpenSettings,
}) => {
  const [showMenu, setShowMenu] = useState(false);

  const totalSaves = postHistory.reduce((acc, item) => acc + item.saves, 0);
  const promoShort = profile.promoCode.split('•')[0].trim() || 'ALEX15';

  return (
    <div className="relative h-full w-full bg-gradient-to-b from-[#080B12] via-[#0E1422] to-[#06080D] text-white flex flex-col overflow-hidden select-none safe-bottom">
      {/* Dark Athletic Carbon Grid + Radial Spotlight Background */}
      <div
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.06) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      />
      <div
        className="pointer-events-none absolute inset-0 opacity-30"
        style={{
          backgroundImage:
            'repeating-linear-gradient(-45deg, transparent, transparent 18px, rgba(255,72,0,0.04) 18px, rgba(255,72,0,0.04) 19px)',
        }}
      />
      <div className="pointer-events-none absolute -top-28 -right-20 w-80 h-80 rounded-full bg-[#FF4800]/25 blur-[95px]" />
      <div className="pointer-events-none absolute bottom-12 -left-24 w-72 h-72 rounded-full bg-amber-500/15 blur-[95px]" />

      {/* Main Scrollable App-Themed Hero + 3-Step Cards */}
      <main
        className="relative z-10 flex-1 min-h-0 overflow-y-auto scrollbar-none px-4 pb-3 max-w-lg w-full mx-auto flex flex-col justify-between gap-3"
        style={{ paddingTop: 'max(1.75rem, env(safe-area-inset-top))' }}
      >
        {/* Centered Hero Header + Progress Bar */}
        <section className="text-center space-y-2.5 pt-2">
          <div className="inline-flex items-center justify-center space-x-2">
            <h1 className="text-4xl font-black tracking-tight text-white leading-none">
              Allmax <span className="text-[#FF4800]">Studio</span>
            </h1>
            <Flame className="w-8 h-8 text-[#FF4800] fill-[#FF4800] drop-shadow-[0_0_14px_rgba(255,72,0,0.85)]" />
          </div>

          <p className="text-xs text-slate-200/90 leading-relaxed max-w-[310px] mx-auto font-medium">
            Three fast steps turn raw gym footage into search-indexed Instagram Reels &amp; TikTok
            videos.
          </p>

          {/* Analog Chronograph Clock 60-Second Card */}
          <div className="pt-0.5">
            <div className="w-full rounded-2xl px-3.5 py-2.5 bg-gradient-to-r from-[#131B2E]/95 via-[#0E1525]/95 to-[#1A1315]/95 border border-white/15 shadow-[0_10px_28px_-10px_rgba(0,0,0,0.8)] flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                {/* 48x48 Analog Clock Dial */}
                <div className="relative w-12 h-12 shrink-0 flex items-center justify-center">
                  <svg viewBox="0 0 48 48" className="w-full h-full">
                    {/* Outer Bezel */}
                    <circle
                      cx="24"
                      cy="24"
                      r="21"
                      fill="#080C16"
                      stroke="rgba(255,255,255,0.16)"
                      strokeWidth="1.5"
                    />
                    {/* 12 Clock Hour Ticks */}
                    {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => {
                      const isMajor = deg % 90 === 0;
                      return (
                        <line
                          key={deg}
                          x1="24"
                          y1={isMajor ? '5.5' : '6.5'}
                          x2="24"
                          y2={isMajor ? '9.5' : '8.5'}
                          stroke={isMajor ? '#FF6A2B' : 'rgba(255,255,255,0.35)'}
                          strokeWidth={isMajor ? '1.6' : '1'}
                          strokeLinecap="round"
                          transform={`rotate(${deg} 24 24)`}
                        />
                      );
                    })}
                    {/* Sweeping 60s Arc */}
                    <circle
                      cx="24"
                      cy="24"
                      r="19"
                      fill="none"
                      stroke="#FF4800"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeDasharray="119.4"
                      transform="rotate(-90 24 24)"
                      className="animate-clock-arc"
                    />
                  </svg>
                  {/* Rotating Analog Second Hand */}
                  <span className="pointer-events-none absolute inset-0 flex items-center justify-center animate-clock-hand">
                    <span className="w-[2px] h-4 bg-[#FF4800] rounded-full -translate-y-2 shadow-[0_0_6px_#FF4800]" />
                  </span>
                  {/* Center Clock Pivot */}
                  <span className="pointer-events-none absolute w-2 h-2 rounded-full bg-white border-[1.5px] border-[#FF4800]" />
                </div>

                <div className="text-left min-w-0">
                  <p className="text-[13px] font-black text-white tracking-tight leading-tight">
                    Reel Ready in <span className="text-[#FF6A2B]">60 Seconds</span>
                  </p>
                  <p className="text-[10px] font-semibold text-slate-400 mt-0.5">
                    Record · Package · Post
                  </p>
                </div>
              </div>

              {/* Crisp Digital Clock Readout */}
              <div className="shrink-0 px-2.5 py-1 rounded-xl bg-black/55 border border-[#FF4800]/45">
                <span className="font-mono text-xs font-black text-[#FF6A2B] tabular-nums">
                  00:60
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* 3 Sleek Glassmorphic Step Cards */}
        <section className="space-y-3">
          {/* Card 1: Create */}
          <div className="w-full rounded-2xl p-4 bg-gradient-to-r from-[#FF4800]/20 via-white/[0.07] to-white/[0.03] border border-[#FF4800]/50 shadow-[0_10px_28px_-10px_rgba(255,72,0,0.45)] flex items-center justify-between gap-3">
            <div className="space-y-2">
              <h2 className="text-lg font-black text-white tracking-tight leading-none">
                1. Create
              </h2>
              <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-[#FF4800]/15 border border-[#FF4800]/40 text-[11px] font-bold text-orange-200">
                <span className="w-2 h-2 rounded-full bg-[#FF4800] animate-pulse" />
                <span>Live Feed</span>
              </span>
            </div>

            <div className="w-10 h-10 rounded-xl bg-[#FF4800]/20 border border-[#FF4800]/50 flex items-center justify-center shrink-0 shadow-[0_0_16px_-4px_rgba(255,72,0,0.55)]">
              <Video className="w-5 h-5 text-[#FF6A2B]" />
            </div>
          </div>

          {/* Card 2: Package */}
          <div className="w-full rounded-2xl p-4 bg-gradient-to-r from-white/[0.08] via-white/[0.04] to-white/[0.02] border border-white/15 shadow-[0_8px_24px_-10px_rgba(0,0,0,0.7)] flex items-center justify-between gap-3">
            <div className="space-y-2">
              <h2 className="text-lg font-black text-white tracking-tight leading-none">
                2. Package
              </h2>
              <div className="flex items-center gap-1.5">
                <span className="px-2.5 py-1 rounded-full bg-[#FF4800]/15 border border-[#FF4800]/40 text-[10px] font-black text-[#FF6A2B] uppercase tracking-wider">
                  AI STUDIO
                </span>
                <span className="px-2.5 py-1 rounded-full bg-white/10 border border-white/15 text-[10px] font-mono font-bold text-slate-200">
                  {promoShort}
                </span>
              </div>
            </div>

            <div className="flex items-center space-x-1.5 shrink-0">
              <div className="w-9 h-9 rounded-xl bg-white/10 border border-[#FF4800]/45 flex items-center justify-center shadow-[0_0_12px_-4px_rgba(255,72,0,0.45)]">
                <QrCode className="w-5 h-5 text-[#FF6A2B]" />
              </div>
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#F58529] via-[#DD2A7B] to-[#8134AF] flex items-center justify-center shadow-md">
                <Instagram className="w-5 h-5 text-white" />
              </div>
              <div className="w-9 h-9 rounded-xl bg-black border border-white/25 flex items-center justify-center shadow-md">
                <Music2 className="w-5 h-5 text-white" />
              </div>
            </div>
          </div>

          {/* Card 3: Post */}
          <div className="w-full rounded-2xl p-4 bg-gradient-to-r from-white/[0.08] via-white/[0.04] to-white/[0.02] border border-white/15 shadow-[0_8px_24px_-10px_rgba(0,0,0,0.7)] flex items-center justify-between gap-3">
            <div className="space-y-2">
              <h2 className="text-lg font-black text-white tracking-tight leading-none">
                3. Post
              </h2>
              <span className="inline-block px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-bold text-slate-200">
                QR &amp; Card
              </span>
            </div>

            <div className="flex items-center space-x-1.5 shrink-0">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#F58529] via-[#DD2A7B] to-[#8134AF] flex items-center justify-center shadow-md">
                <Instagram className="w-5 h-5 text-white" />
              </div>
              <div className="w-9 h-9 rounded-xl bg-black border border-white/25 flex items-center justify-center shadow-md">
                <Music2 className="w-5 h-5 text-white" />
              </div>
            </div>
          </div>
        </section>

        {/* Metallic / Glowing App-Theme Start Here CTA */}
        <section className="pb-1">
          <button
            type="button"
            onClick={onCreatePost}
            className="relative w-full py-4 px-6 rounded-2xl bg-gradient-to-b from-[#1E2638] via-[#121826] to-[#0A0E18] border border-[#FF4800]/65 hover:border-[#FF4800] text-white font-black text-lg tracking-tight shadow-[0_10px_30px_-8px_rgba(255,72,0,0.55)] active:scale-[0.98] transition-all flex items-center justify-center space-x-2 overflow-hidden"
          >
            <span className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-[#FF6A2B] to-transparent" />
            <span>Start Here</span>
            <ChevronRight className="w-6 h-6 text-[#FF4800] stroke-[3]" />
          </button>
        </section>
      </main>

      {/* Shared Mobile Bottom Navigation Bar */}
      <BottomTabBar
        activeTab="home"
        onGoHome={() => {}}
        onOpenHistory={onOpenHistory}
        onCreatePost={onCreatePost}
        onOpenSettings={onOpenSettings}
        onOpenProfile={onOpenProfile}
      />

      {/* Proper Right-Side Mobile Sidebar Drawer */}
      {showMenu && (
        <div
          onClick={() => setShowMenu(false)}
          className="absolute inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex justify-end"
        >
          <aside
            onClick={(e) => e.stopPropagation()}
            className="h-full w-64 max-w-[82%] bg-gradient-to-b from-[#111827] to-[#0B101B] border-l border-white/15 shadow-2xl flex flex-col justify-between p-4"
          >
            <div className="space-y-4">
              {/* Sidebar Header */}
              <div className="flex items-center justify-between pb-3 border-b border-white/10">
                <div className="flex items-center space-x-2">
                  <div className="w-8 h-8 rounded-full bg-[#FF4800] flex items-center justify-center shadow-md shadow-[#FF4800]/30">
                    <Flame className="w-4 h-4 text-white fill-white" />
                  </div>
                  <div className="text-xs font-black tracking-wide uppercase">
                    <span className="text-white">ALLMAX</span>{' '}
                    <span className="text-[#FF4800]">STUDIO</span>
                  </div>
                </div>
                <button
                  onClick={() => setShowMenu(false)}
                  className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/15 flex items-center justify-center text-slate-300 active:scale-95 transition-all"
                  aria-label="Close Menu"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Creator Profile Card */}
              <div className="rounded-xl bg-white/[0.05] border border-white/10 px-3 py-2.5">
                <div className="text-xs font-black text-white truncate">{profile.studioName}</div>
                <div className="text-[11px] font-mono text-slate-400 truncate mt-0.5">
                  {profile.handle}
                </div>
              </div>

              {/* Navigation Items */}
              <nav className="space-y-2">
                <button
                  onClick={() => {
                    setShowMenu(false);
                    onCreatePost();
                  }}
                  className="w-full text-left rounded-xl bg-[#FF4800]/15 hover:bg-[#FF4800]/25 border border-[#FF4800]/40 p-3 flex items-center justify-between gap-2 active:scale-[0.98] transition-all"
                >
                  <div className="flex items-center space-x-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-[#FF4800] flex items-center justify-center shrink-0">
                      <Video className="w-4 h-4 text-white" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-black text-white">Create Reel</div>
                      <div className="text-[10px] text-orange-200/80 truncate">
                        Step 1: Choose SKU
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-orange-200 shrink-0" />
                </button>

                <button
                  onClick={() => {
                    setShowMenu(false);
                    onOpenProfile();
                  }}
                  className="w-full text-left rounded-xl bg-white/[0.05] hover:bg-white/[0.12] border border-white/10 p-3 flex items-center justify-between gap-2 active:scale-[0.98] transition-all"
                >
                  <div className="flex items-center space-x-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-emerald-500/15 border border-emerald-400/25 flex items-center justify-center shrink-0">
                      <User className="w-4 h-4 text-emerald-400" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-black text-white">Profile</div>
                      <div className="text-[10px] text-slate-400 truncate">
                        Edit name, handle &amp; code
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                </button>

                <button
                  onClick={() => {
                    setShowMenu(false);
                    onOpenHistory();
                  }}
                  className="w-full text-left rounded-xl bg-white/[0.05] hover:bg-white/[0.12] border border-white/10 p-3 flex items-center justify-between gap-2 active:scale-[0.98] transition-all"
                >
                  <div className="flex items-center space-x-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-sky-500/15 border border-sky-400/25 flex items-center justify-center shrink-0">
                      <History className="w-4 h-4 text-sky-400" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-black text-white">Post History</div>
                      <div className="text-[10px] text-slate-400 truncate">
                        Reels table &amp; saves
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                </button>

                <button
                  onClick={() => {
                    setShowMenu(false);
                    onOpenSettings();
                  }}
                  className="w-full text-left rounded-xl bg-white/[0.05] hover:bg-white/[0.12] border border-white/10 p-3 flex items-center justify-between gap-2 active:scale-[0.98] transition-all"
                >
                  <div className="flex items-center space-x-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
                      <Settings className="w-4 h-4 text-[#FF4800]" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-black text-white">Studio Settings</div>
                      <div className="text-[10px] text-slate-400 truncate">
                        Code, handle &amp; app
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                </button>
              </nav>
            </div>

            {/* Sidebar Footer */}
            <div className="pt-3 border-t border-white/10 space-y-2">
              <div className="flex items-center justify-between text-[11px] font-mono">
                <span className="text-slate-400">Active Code</span>
                <span className="px-2 py-0.5 rounded bg-[#FF4800]/15 border border-[#FF4800]/40 text-[#FF6A2B] font-bold">
                  {promoShort}
                </span>
              </div>
              <div className="flex items-center justify-between text-[10px] text-slate-500">
                <span>{postHistory.length} Posts</span>
                <span>{totalSaves.toLocaleString()} Saves</span>
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
};
