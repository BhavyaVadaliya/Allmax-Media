'use client';

import React, { useState } from 'react';
import { Flame, Lock, Home, PlusCircle, CheckCircle2, Copy, Check } from 'lucide-react';
import { CreatorProfile, PostHistoryItem } from '@/types';

interface PostHistoryScreenProps {
  profile: CreatorProfile;
  postHistory: PostHistoryItem[];
  onNewPost: () => void;
  onGoHome: () => void;
}

export const PostHistoryScreen: React.FC<PostHistoryScreenProps> = ({
  profile,
  postHistory,
  onNewPost,
  onGoHome,
}) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const promoShort = profile.promoCode.split('•')[0].trim() || 'ALEX15';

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
    <div className="h-full w-full bg-[#F8FAFC] text-slate-900 flex flex-col overflow-hidden select-none">
      {/* Unified Top Header */}
      <header className="shrink-0 bg-white border-b border-slate-200 safe-top">
        <div className="px-4 py-3 flex items-center justify-between max-w-lg w-full mx-auto">
          <div className="flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-full bg-[#FF4800] flex items-center justify-center shadow-md shadow-orange-500/25">
              <Flame className="w-5 h-5 text-white fill-white" />
            </div>
            <div>
              <div className="flex items-center space-x-1 text-sm font-black tracking-wide uppercase">
                <span className="text-slate-900">ALLMAX</span>
                <span className="text-[#FF4800]">STUDIO</span>
              </div>
              <div className="flex items-center space-x-1 text-[11px] font-mono text-slate-500">
                <Lock className="w-3 h-3 text-emerald-600" />
                <span className="truncate max-w-[160px]">{profile.handle}</span>
              </div>
            </div>
          </div>

          <button
            onClick={onGoHome}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 border border-slate-200 text-xs font-bold text-slate-800 active:scale-95 transition-all"
            title="Back to Home"
          >
            <Home className="w-3.5 h-3.5 text-[#FF4800]" />
            <span>Home</span>
          </button>
        </div>
      </header>

      {/* Main Full-Screen Post History List */}
      <main className="flex-1 min-h-0 overflow-y-auto scrollbar-none px-4 py-4 max-w-lg w-full mx-auto space-y-3.5">
        {/* Title Row + New Post CTA */}
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Post History
            </h1>
            <p className="text-xs text-slate-500 truncate mt-0.5">
              Past packaged posts for {profile.handle}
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

        {/* Post History Table */}
        <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[760px]">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-black uppercase tracking-wider text-slate-500">
                  <th className="py-2.5 px-3 w-8">#</th>
                  <th className="py-2.5 px-3">Reel Hook</th>
                  <th className="py-2.5 px-3">Product</th>
                  <th className="py-2.5 px-3">Media</th>
                  <th className="py-2.5 px-3">Platforms</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3">Date</th>
                  <th className="py-2.5 px-3 text-right">Saves</th>
                  <th className="py-2.5 px-3 text-right">Code Uses</th>
                  <th className="py-2.5 px-3 text-right">Caption</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {postHistory.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="py-8 px-4 text-center text-slate-400 font-medium">
                      No reels in history yet. Tap &ldquo;New Post&rdquo; to create one.
                    </td>
                  </tr>
                ) : (
                  postHistory.map((item, idx) => {
                    const isCopied = copiedId === item.id;
                    const platforms = item.platforms || ['Instagram Reels', 'TikTok'];
                    return (
                      <tr
                        key={item.id}
                        className="hover:bg-slate-50/80 transition-colors align-middle"
                      >
                        <td className="py-2.5 px-3 font-mono text-[11px] font-bold text-slate-400">
                          {idx + 1}
                        </td>
                        <td className="py-2.5 px-3 max-w-[180px]">
                          <div className="font-bold text-slate-900 uppercase tracking-tight truncate" title={item.hookTitle || `${item.productName} WORKOUT REEL`}>
                            &ldquo;{item.hookTitle || `${item.productName} WORKOUT REEL`}&rdquo;
                          </div>
                        </td>
                        <td className="py-2.5 px-3 whitespace-nowrap">
                          <span className="px-2 py-0.5 rounded-md bg-orange-50 border border-[#FF4800]/30 text-[10px] font-black text-[#FF4800] uppercase tracking-wider">
                            {item.productName}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 whitespace-nowrap">
                          <span className="px-2 py-0.5 rounded-md bg-slate-100 text-[10px] font-bold text-slate-700 uppercase">
                            {item.mediaType}
                          </span>
                        </td>
                        <td className="py-2.5 px-3">
                          <div className="flex flex-wrap gap-1 min-w-[130px]">
                            {platforms.map((platform) => (
                              <span
                                key={platform}
                                className="px-2 py-0.5 rounded-md bg-slate-100 border border-slate-200/80 text-[10px] font-bold text-slate-700 whitespace-nowrap"
                              >
                                {platform}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="py-2.5 px-3 whitespace-nowrap">
                          <span className="inline-flex items-center space-x-1 text-[11px] font-bold text-emerald-600">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Published</span>
                          </span>
                        </td>
                        <td className="py-2.5 px-3 whitespace-nowrap text-[11px] text-slate-500 font-medium">
                          {item.createdAt}
                        </td>
                        <td className="py-2.5 px-3 whitespace-nowrap text-right font-mono font-bold text-slate-700">
                          {item.saves.toLocaleString()}
                        </td>
                        <td className="py-2.5 px-3 whitespace-nowrap text-right font-mono font-bold text-slate-700">
                          {item.codeUses.toLocaleString()}
                        </td>
                        <td className="py-2.5 px-3 whitespace-nowrap text-right">
                          <button
                            onClick={() => handleCopyCaption(item)}
                            className="inline-flex items-center space-x-1 px-2.5 py-1.5 rounded-lg bg-[#F8FAFC] hover:bg-slate-100 border border-slate-200 text-[11px] font-bold text-slate-800 active:scale-95 transition-all"
                          >
                            {isCopied ? (
                              <>
                                <Check className="w-3 h-3 text-emerald-600 stroke-[3]" />
                                <span className="text-emerald-700">Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3 h-3 text-slate-500" />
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
          {postHistory.length > 0 && (
            <div className="px-3 py-1.5 bg-slate-50 border-t border-slate-100 text-[10px] font-medium text-slate-400 text-right">
              Swipe horizontally to view all columns &rarr;
            </div>
          )}
        </div>
      </main>

      {/* Sticky Bottom Back to Home Bar */}
      <div className="shrink-0 bg-white border-t border-slate-200 p-3 safe-bottom max-w-lg w-full mx-auto">
        <button
          onClick={onGoHome}
          className="w-full py-3.5 px-4 rounded-2xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-800 font-black text-xs uppercase tracking-wider shadow-sm active:scale-95 transition-all flex items-center justify-center space-x-2"
        >
          <Home className="w-4 h-4 text-[#FF4800]" />
          <span>Back to Home</span>
        </button>
      </div>
    </div>
  );
};
