'use client';

import React, { useState, useMemo } from 'react';
import { PlusCircle, CheckCircle2, Copy, Check, Calendar, Filter, X } from 'lucide-react';
import { CreatorProfile, PostHistoryItem } from '@/types';
import { BottomTabBar } from './BottomTabBar';

interface PostHistoryScreenProps {
  profile: CreatorProfile;
  postHistory: PostHistoryItem[];
  onNewPost: () => void;
  onGoHome: () => void;
  onOpenSettings: () => void;
  onOpenProfile: () => void;
}

function parseItemDate(createdAt: string): Date | null {
  if (!createdAt || createdAt.toLowerCase() === 'just now') {
    return new Date();
  }
  const parsed = new Date(createdAt);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function toISODateString(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function toMonthLabel(d: Date): string {
  return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

export const PostHistoryScreen: React.FC<PostHistoryScreenProps> = ({
  profile,
  postHistory,
  onNewPost,
  onGoHome,
  onOpenSettings,
  onOpenProfile,
}) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [selectedMonth, setSelectedMonth] = useState<string>('all');
  const [selectedDate, setSelectedDate] = useState<string>('');

  const promoShort = profile.promoCode.split('•')[0].trim() || 'ALEX15';

  const availableMonths = useMemo(() => {
    const set = new Set<string>();
    for (const item of postHistory) {
      const d = parseItemDate(item.createdAt);
      if (d) set.add(toMonthLabel(d));
    }
    return Array.from(set);
  }, [postHistory]);

  const filteredHistory = useMemo(() => {
    return postHistory.filter((item) => {
      const d = parseItemDate(item.createdAt);
      if (selectedMonth !== 'all') {
        if (!d || toMonthLabel(d) !== selectedMonth) return false;
      }
      if (selectedDate) {
        if (!d || toISODateString(d) !== selectedDate) return false;
      }
      return true;
    });
  }, [postHistory, selectedMonth, selectedDate]);

  const hasActiveFilter = selectedMonth !== 'all' || selectedDate !== '';

  const clearFilters = () => {
    setSelectedMonth('all');
    setSelectedDate('');
  };

  const handleCopyCaption = async (item: PostHistoryItem) => {
    const fallbackCaption = `${item.hookTitle || 'ALLMAX WORKOUT FUEL'} 🔥\n\nFueling my session with Allmax ${item.productName}. Use my code ${promoShort} at checkout for 20% off!\n\n#AllmaxNutrition #GymTok #FitnessReels`;
    const textToCopy = item.caption || fallbackCaption;
    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopiedId(item.id);
      setTimeout(() => setCopiedId(null), 2200);
    } catch {
      // Ignore clipboard failure
    }
  };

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

      {/* Main Full-Screen Post History List */}
      <main
        className="relative z-10 flex-1 min-h-0 overflow-y-auto scrollbar-none px-4 pb-4 max-w-lg w-full mx-auto space-y-3.5"
        style={{ paddingTop: 'max(1.5rem, env(safe-area-inset-top))' }}
      >
        {/* Title Row + New Post CTA */}
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <h1 className="text-2xl font-black text-white tracking-tight">
              Post <span className="text-[#FF4800]">History</span>
            </h1>
            <p className="text-xs text-slate-400 truncate mt-0.5">
              {filteredHistory.length} of {postHistory.length} reels for {profile.handle}
            </p>
          </div>

          <button
            onClick={onNewPost}
            className="shrink-0 flex items-center space-x-1.5 px-3.5 py-2 rounded-full bg-[#FF4800] hover:bg-[#E63E00] text-white text-xs font-black shadow-md shadow-orange-500/25 active:scale-95 transition-all"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>New Post</span>
          </button>
        </div>

        {/* Date, Month & Type Filters */}
        <section className="rounded-2xl bg-white/[0.06] backdrop-blur-md border border-white/12 p-3 space-y-2.5 shadow-md">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center space-x-1.5 text-[10px] font-black uppercase tracking-wider text-slate-300">
              <Filter className="w-3 h-3 text-[#FF4800]" />
              <span>Filter Reels</span>
            </span>

            {hasActiveFilter && (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center space-x-1 text-[10px] font-black text-[#FF6A2B] hover:underline"
              >
                <X className="w-3 h-3" />
                <span>Clear</span>
              </button>
            )}
          </div>

          {/* Month + Date Row */}
          <div className="grid grid-cols-2 gap-2">
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              aria-label="Filter by Month"
              className="w-full px-2.5 py-2 rounded-xl bg-black/35 border border-white/15 text-[11px] font-bold text-white focus:outline-none focus:border-[#FF4800]"
            >
              <option value="all" className="bg-[#0E1422] text-white">
                All Months
              </option>
              {availableMonths.map((month) => (
                <option key={month} value={month} className="bg-[#0E1422] text-white">
                  {month}
                </option>
              ))}
            </select>

            <div className="relative">
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                aria-label="Filter by Date"
                className="w-full px-2.5 py-1.5 rounded-xl bg-black/35 border border-white/15 text-[11px] font-bold text-white focus:outline-none focus:border-[#FF4800] [color-scheme:dark]"
              />
            </div>
          </div>
        </section>

        {/* Dark Glassmorphic Multi-Column Table */}
        <div className="rounded-2xl bg-white/[0.06] backdrop-blur-md border border-white/12 shadow-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[780px]">
              <thead>
                <tr className="bg-white/[0.05] border-b border-white/10 text-[10px] font-black uppercase tracking-wider text-slate-400">
                  <th className="py-2.5 px-3 w-8">#</th>
                  <th className="py-2.5 px-3">Date</th>
                  <th className="py-2.5 px-3">Reel Hook</th>
                  <th className="py-2.5 px-3">Product</th>
                  <th className="py-2.5 px-3">Type</th>
                  <th className="py-2.5 px-3">Platforms</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3 text-right">Saves</th>
                  <th className="py-2.5 px-3 text-right">Code Uses</th>
                  <th className="py-2.5 px-3 text-right">Caption</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10 text-xs">
                {filteredHistory.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="py-8 px-4 text-center text-slate-400 font-medium">
                      {postHistory.length === 0
                        ? 'No reels in history yet. Tap "New Post" to create one.'
                        : 'No reels match the selected date, month, or type filter.'}
                    </td>
                  </tr>
                ) : (
                  filteredHistory.map((item, idx) => {
                    const isCopied = copiedId === item.id;
                    const platforms = item.platforms || ['Instagram Reels', 'TikTok'];
                    const parsedDate = parseItemDate(item.createdAt);
                    const displayDate = parsedDate
                      ? parsedDate.toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })
                      : item.createdAt;
                    return (
                      <tr
                        key={item.id}
                        className="hover:bg-white/[0.04] transition-colors align-middle"
                      >
                        <td className="py-2.5 px-3 font-mono text-[11px] font-bold text-slate-500">
                          {idx + 1}
                        </td>
                        <td className="py-2.5 px-3 whitespace-nowrap text-[11px] font-semibold text-slate-300">
                          <span className="inline-flex items-center space-x-1">
                            <Calendar className="w-3 h-3 text-[#FF6A2B]" />
                            <span>{displayDate}</span>
                          </span>
                        </td>
                        <td className="py-2.5 px-3 max-w-[180px]">
                          <div
                            className="font-bold text-white uppercase tracking-tight truncate"
                            title={item.hookTitle || `${item.productName} WORKOUT REEL`}
                          >
                            &ldquo;{item.hookTitle || `${item.productName} WORKOUT REEL`}&rdquo;
                          </div>
                        </td>
                        <td className="py-2.5 px-3 whitespace-nowrap">
                          <span className="px-2 py-0.5 rounded-md bg-[#FF4800]/15 border border-[#FF4800]/40 text-[10px] font-black text-[#FF6A2B] uppercase tracking-wider">
                            {item.productName}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 whitespace-nowrap">
                          <span className="px-2 py-0.5 rounded-md bg-white/10 text-[10px] font-bold text-slate-200 uppercase">
                            {item.mediaType}
                          </span>
                        </td>
                        <td className="py-2.5 px-3">
                          <div className="flex flex-wrap gap-1 min-w-[130px]">
                            {platforms.map((platform) => (
                              <span
                                key={platform}
                                className="px-2 py-0.5 rounded-md bg-white/10 border border-white/10 text-[10px] font-bold text-slate-200 whitespace-nowrap"
                              >
                                {platform}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="py-2.5 px-3 whitespace-nowrap">
                          <span className="inline-flex items-center space-x-1 text-[11px] font-bold text-emerald-400">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Published</span>
                          </span>
                        </td>
                        <td className="py-2.5 px-3 whitespace-nowrap text-right font-mono font-bold text-white">
                          {item.saves.toLocaleString()}
                        </td>
                        <td className="py-2.5 px-3 whitespace-nowrap text-right font-mono font-bold text-[#FF6A2B]">
                          {item.codeUses.toLocaleString()}
                        </td>
                        <td className="py-2.5 px-3 whitespace-nowrap text-right">
                          <button
                            onClick={() => handleCopyCaption(item)}
                            className="inline-flex items-center space-x-1 px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 border border-white/15 text-[11px] font-bold text-white active:scale-95 transition-all"
                          >
                            {isCopied ? (
                              <>
                                <Check className="w-3 h-3 text-emerald-400 stroke-[3]" />
                                <span className="text-emerald-400">Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3 h-3 text-slate-300" />
                                <span>Copy</span>
                              </>
                            )}
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
          {filteredHistory.length > 0 && (
            <div className="px-3 py-1.5 bg-white/[0.03] border-t border-white/10 text-[10px] font-medium text-slate-400 text-right">
              Swipe horizontally to view all columns &rarr;
            </div>
          )}
        </div>
      </main>

      {/* Shared Bottom Tab Bar */}
      <BottomTabBar
        activeTab="history"
        onGoHome={onGoHome}
        onOpenHistory={() => {}}
        onCreatePost={onNewPost}
        onOpenSettings={onOpenSettings}
        onOpenProfile={onOpenProfile}
      />
    </div>
  );
};
