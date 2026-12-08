'use client';

import React, {
  useState,
  useRef,
  useEffect,
  useCallback,
  forwardRef,
  useImperativeHandle,
} from 'react';
import {
  AllmaxProduct,
  MediaItem,
  OverlayConfig,
  RenderResult,
  SearchIntentHook,
} from '@/types';
import { ALLMAX_PRODUCTS, EMPTY_PRODUCT_FALLBACK } from '@/data/allmaxProducts';
import { renderMockupMedia } from '@/lib/videoRenderer';
import { computeHookBoxLayout, computeSubtitleBoxLayout, computePromoBoxLayout } from '@/lib/hookLayout';
import QRCode from 'qrcode';
import {
  Play,
  Pause,
  Loader2,
  Volume2,
  VolumeX,
  Eye,
  RotateCcw,
  Layers,
  Copy,
  Check,
  ArrowRight,
  ChevronLeft,
  QrCode,
  Flame,
  ShieldCheck,
  AlertTriangle,
  Tag,
  Sparkles,
  Captions,
} from 'lucide-react';

export interface ProductOverlayStudioRef {
  generateMockup: () => void;
}

interface ProductOverlayStudioProps {
  media: MediaItem;
  initialProduct?: AllmaxProduct;
  selectedHook?: SearchIntentHook | null;
  promoCode?: string;
  creatorHandle?: string;
  onMockupGenerated: (result: RenderResult, product: AllmaxProduct) => void;
  onBackToMedia: () => void;
  onRenderingChange?: (isRendering: boolean, progress: number) => void;
}

export const ProductOverlayStudio = forwardRef<
  ProductOverlayStudioRef,
  ProductOverlayStudioProps
>(
  (
    {
      media,
      initialProduct,
      selectedHook,
      promoCode = 'ALEX15 • 20% OFF',
      creatorHandle = '@alex_lifts_allmax',
      onMockupGenerated,
      onBackToMedia,
      onRenderingChange,
    },
    ref
  ) => {
    const [selectedProduct] = useState<AllmaxProduct>(
      initialProduct || ALLMAX_PRODUCTS[0] || EMPTY_PRODUCT_FALLBACK
    );
    const [previewTab, setPreviewTab] = useState<'reel' | 'endcard'>('reel');
    const [showSafeZones, setShowSafeZones] = useState<boolean>(false);
    const [seoTab, setSeoTab] = useState<'instagram' | 'tiktok'>('instagram');
    const [copiedSeo, setCopiedSeo] = useState<boolean>(false);
    const [copiedAlt, setCopiedAlt] = useState<boolean>(false);
    const [qrDataUrl, setQrDataUrl] = useState<string>('');
    const [animKey, setAnimKey] = useState<number>(0);
    const [showDiscount, setShowDiscount] = useState<boolean>(false);
    const [showSubtitles, setShowSubtitles] = useState<boolean>(false);
    const [selectedPromoCode, setSelectedPromoCode] = useState<string>(promoCode);

    const discountOptions = ['10% OFF', '15% OFF', '20% OFF', '25% OFF', 'FREE SHAKER', 'BOGO 50%'];

    useEffect(() => {
      QRCode.toDataURL(selectedProduct.allmaxUrl || 'https://www.allmaxnutrition.com', {
        width: 240,
        margin: 1,
        color: { dark: '#0A0D16', light: '#FFFFFF' },
      })
        .then(setQrDataUrl)
        .catch(() => {});
    }, [selectedProduct.allmaxUrl]);

    const [isPlaying, setIsPlaying] = useState<boolean>(true);
    const [isMuted, setIsMuted] = useState<boolean>(true);
    const [reelTime, setReelTime] = useState<number>(0);
    const videoRef = useRef<HTMLVideoElement | null>(null);
    const containerRef = useRef<HTMLDivElement | null>(null);
    const promoRef = useRef<HTMLDivElement | null>(null);
    const subtitleRef = useRef<HTMLDivElement | null>(null);
    const captionRef = useRef<HTMLTextAreaElement | null>(null);

    const hookTitle = selectedHook?.title || 'POST-WORKOUT RECOVERY HACK!';
    const kineticLine =
      media.transcript ||
      selectedHook?.highlightPhrase ||
      selectedProduct.specs.map((s) => `${s.value} ${s.label}`).join(', ');
    const [subtitleText, setSubtitleText] = useState<string>(kineticLine);
    const promoShort = selectedPromoCode.split('•')[0].trim() || 'ALEX15';

    // Default SEO Caption & Alt Text
    const [igCaption, setIgCaption] = useState<string>(
      `The cleanest ${selectedProduct.category.toLowerCase()} I've found for fast recovery. 🏆\n\n${
        selectedHook?.script ||
        `Switching to Allmax ${selectedProduct.shortName} (${selectedProduct.tagline}) changes everything. Use code ${promoShort} at checkout!`
      }\n\n#AllmaxNutrition #${selectedProduct.shortName.replace(/\s+/g, '')} #GymTok #FitnessReels`
    );

    const [tiktokCaption, setTiktokCaption] = useState<string>(
      `${hookTitle} 🔥 ${selectedProduct.shortName} (${selectedProduct.tagline}) — Use code ${promoShort} for 20% OFF! #Allmax #GymTok #WorkoutFuel`
    );

    const activeCaptionText = seoTab === 'instagram' ? igCaption : tiktokCaption;
    const restrictedClaimRegex = /\b(cure|cures|treat|treats|prevent|prevents|diagnose|miracle|steroid|steroids)\b/i;
    const restrictedMatch = activeCaptionText.match(restrictedClaimRegex);
    const isClaimCompliant = !restrictedMatch;

    useEffect(() => {
      const el = captionRef.current;
      if (el) {
        el.style.height = 'auto';
        el.style.height = `${el.scrollHeight}px`;
      }
    }, [seoTab, igCaption, tiktokCaption]);

    const altText = `Fitness athlete ${creatorHandle} in gym featuring Allmax ${selectedProduct.shortName} with code ${promoShort}`;

    const [config, setConfig] = useState<OverlayConfig>({
      productId: (initialProduct || ALLMAX_PRODUCTS[0] || EMPTY_PRODUCT_FALLBACK).id,
      x: initialProduct?.overlayX ?? 17,
      y: initialProduct?.overlayY ?? 76,
      scale: initialProduct?.overlayScale ?? 0.50,
      rotation: 0,
      opacity: 1.0,
      hasDropShadow: true,
      hasGlow: false,
      preset: 'bottom-left',
      badgeText: '',
      showBadge: false,
      ctaText: '',
      showCta: false,
      ocrBannerTitle: hookTitle,
      kineticSubtitle: kineticLine,
      promoCodeText: showDiscount ? selectedPromoCode : '',
      creatorHandle,
    });

    const hookPos = {
      x: initialProduct?.hookX ?? 50,
      y: initialProduct?.hookY ?? 5.3,
    };
    const hookScale = initialProduct?.hookScale ?? 1;
    const [previewWidth, setPreviewWidth] = useState<number>(240);
    const getMeasuredHalfPct = (el: HTMLDivElement | null, fallbackW: number, fallbackH: number) => {
      const container = containerRef.current;
      if (!el || !container || container.clientWidth === 0 || container.clientHeight === 0) {
        return { halfW: fallbackW, halfH: fallbackH };
      }
      const cRect = container.getBoundingClientRect();
      const eRect = el.getBoundingClientRect();
      return {
        halfW: Math.min(46, (eRect.width / cRect.width) * 50),
        halfH: Math.min(44, (eRect.height / cRect.height) * 50),
      };
    };

    const getPromoPresetPos = useCallback(
      (
        corner: 'Top-L' | 'Top-R' | 'Center' | 'Bot-L' | 'Bot-R',
        scale: number
      ): { x: number; y: number } => {
        const { halfW, halfH } = getMeasuredHalfPct(
          promoRef.current,
          Math.min(44, 21 * scale),
          2.2 * scale
        );
        const padX = 3;
        const padY = 2.5;
        switch (corner) {
          case 'Top-L':
            return { x: +Math.min(50, halfW + padX).toFixed(1), y: +Math.min(50, halfH + padY).toFixed(1) };
          case 'Top-R':
            return { x: +Math.max(50, 100 - halfW - padX).toFixed(1), y: +Math.min(50, halfH + padY).toFixed(1) };
          case 'Center':
            return { x: 50, y: 50 };
          case 'Bot-L':
            return { x: +Math.min(50, halfW + padX).toFixed(1), y: +Math.max(50, 100 - halfH - padY).toFixed(1) };
          case 'Bot-R':
            return { x: +Math.max(50, 100 - halfW - padX).toFixed(1), y: +Math.max(50, 100 - halfH - padY).toFixed(1) };
        }
      },
      []
    );

    const getSubtitlePresetY = useCallback(
      (preset: 'Top' | 'Middle' | 'Bottom', scale: number): number => {
        const { halfH } = getMeasuredHalfPct(subtitleRef.current, 44, 3.2 * scale);
        const padY = 2.5;
        switch (preset) {
          case 'Top':
            return +Math.min(50, halfH + padY).toFixed(1);
          case 'Middle':
            return 50;
          case 'Bottom':
            return +Math.max(50, 100 - halfH - padY).toFixed(1);
        }
      },
      []
    );

    const [promoPos, setPromoPos] = useState<{ x: number; y: number }>({ x: 74, y: 94 });
    const [promoScale, setPromoScale] = useState<number>(1);
    const [activePromoPreset, setActivePromoPreset] = useState<
      'Top-L' | 'Top-R' | 'Center' | 'Bot-L' | 'Bot-R' | null
    >('Bot-R');
    const [subtitlePos, setSubtitlePos] = useState<{ x: number; y: number }>({
      x: 50,
      y: 94,
    });
    const [subtitleScale, setSubtitleScale] = useState<number>(1);
    const [activeSubtitlePreset, setActiveSubtitlePreset] = useState<
      'Top' | 'Middle' | 'Bottom' | null
    >('Bottom');

    useEffect(() => {
      const el = containerRef.current;
      if (!el) return;
      const updateWidth = () => {
        if (el.clientWidth > 0) setPreviewWidth(el.clientWidth);
      };
      updateWidth();
      const ro = new ResizeObserver(updateWidth);
      ro.observe(el);
      return () => ro.disconnect();
    }, [previewTab]);

    useEffect(() => {
      if (!showDiscount || !activePromoPreset) return;
      const raf = requestAnimationFrame(() => {
        setPromoPos(getPromoPresetPos(activePromoPreset, promoScale));
      });
      return () => cancelAnimationFrame(raf);
    }, [showDiscount, selectedPromoCode, promoScale, previewWidth, activePromoPreset, getPromoPresetPos]);

    useEffect(() => {
      if (!showSubtitles || !activeSubtitlePreset) return;
      const raf = requestAnimationFrame(() => {
        setSubtitlePos({ x: 50, y: getSubtitlePresetY(activeSubtitlePreset, subtitleScale) });
      });
      return () => cancelAnimationFrame(raf);
    }, [showSubtitles, subtitleText, reelTime, subtitleScale, previewWidth, activeSubtitlePreset, getSubtitlePresetY]);

    useEffect(() => {
      setConfig((prev) => ({
        ...prev,
        promoCodeText: showDiscount ? selectedPromoCode : '',
        kineticSubtitle: showSubtitles ? subtitleText : '',
        hookX: hookPos.x,
        hookY: hookPos.y,
        hookScale,
        subtitleX: subtitlePos.x,
        subtitleY: subtitlePos.y,
        subtitleScale,
        promoX: promoPos.x,
        promoY: promoPos.y,
        promoScale,
      }));
    }, [
      showDiscount,
      selectedPromoCode,
      showSubtitles,
      subtitleText,
      hookPos.x,
      hookPos.y,
      hookScale,
      subtitlePos.x,
      subtitlePos.y,
      subtitleScale,
      promoPos.x,
      promoPos.y,
      promoScale,
    ]);

    const [dragTarget, setDragTarget] = useState<'promo' | 'subtitle' | null>(null);
    const dragStartRef = useRef<{
      clientX: number;
      clientY: number;
      startX: number;
      startY: number;
      target: 'promo' | 'subtitle';
    }>({
      clientX: 0,
      clientY: 0,
      startX: 0,
      startY: 0,
      target: 'promo',
    });

    const [isRendering, setIsRendering] = useState<boolean>(false);
    const [renderProgress, setRenderProgress] = useState<number>(0);
    const [renderStatus, setRenderStatus] = useState<string>('');
    const [renderError, setRenderError] = useState<string | null>(null);

    const handleDragStart = (
      clientX: number,
      clientY: number,
      target: 'promo' | 'subtitle'
    ) => {
      const origin = target === 'promo' ? promoPos : subtitlePos;
      setDragTarget(target);
      dragStartRef.current = {
        clientX,
        clientY,
        startX: origin.x,
        startY: origin.y,
        target,
      };
    };

    const handleDragMove = useCallback(
      (clientX: number, clientY: number) => {
        if (!dragTarget || !containerRef.current) return;
        const rect = containerRef.current.getBoundingClientRect();
        const deltaX = ((clientX - dragStartRef.current.clientX) / rect.width) * 100;
        const deltaY = ((clientY - dragStartRef.current.clientY) / rect.height) * 100;
        const target = dragStartRef.current.target;
        const { halfW, halfH } =
          target === 'promo'
            ? getMeasuredHalfPct(promoRef.current, 21, 2.2)
            : getMeasuredHalfPct(subtitleRef.current, 44, 3.2);
        const minX = Math.min(48, halfW + 1.5);
        const minY = Math.min(46, halfH + 1.5);
        const nx = Math.max(minX, Math.min(100 - minX, dragStartRef.current.startX + deltaX));
        const ny = Math.max(minY, Math.min(100 - minY, dragStartRef.current.startY + deltaY));

        if (target === 'promo') {
          setActivePromoPreset(null);
          setPromoPos({ x: +nx.toFixed(1), y: +ny.toFixed(1) });
        } else {
          setActiveSubtitlePreset(null);
          setSubtitlePos({ x: +nx.toFixed(1), y: +ny.toFixed(1) });
        }
      },
      [dragTarget]
    );

    const handleDragEnd = useCallback(() => {
      setDragTarget(null);
    }, []);

    useEffect(() => {
      const onMouseMove = (e: MouseEvent) => handleDragMove(e.clientX, e.clientY);
      const onTouchMove = (e: TouchEvent) => {
        if (e.touches.length === 1) {
          handleDragMove(e.touches[0].clientX, e.touches[0].clientY);
        }
      };

      if (dragTarget) {
        window.addEventListener('mousemove', onMouseMove);
        window.addEventListener('mouseup', handleDragEnd);
        window.addEventListener('touchmove', onTouchMove, { passive: false });
        window.addEventListener('touchend', handleDragEnd);
      }

      return () => {
        window.removeEventListener('mousemove', onMouseMove);
        window.removeEventListener('mouseup', handleDragEnd);
        window.removeEventListener('touchmove', onTouchMove);
        window.removeEventListener('touchend', handleDragEnd);
      };
    }, [dragTarget, handleDragMove, handleDragEnd]);

    const handleResetLayout = () => {
      if (videoRef.current) {
        videoRef.current.currentTime = 0;
        videoRef.current.play().catch(() => {});
        setIsPlaying(true);
      }
      setAnimKey((k) => k + 1);
    };

    const togglePlay = () => {
      if (!videoRef.current) return;
      if (isPlaying) {
        videoRef.current.pause();
        setIsPlaying(false);
      } else {
        videoRef.current.play();
        setIsPlaying(true);
      }
    };

    const handleCopySeo = () => {
      const text = seoTab === 'instagram' ? igCaption : tiktokCaption;
      navigator.clipboard.writeText(text);
      setCopiedSeo(true);
      setTimeout(() => setCopiedSeo(false), 2000);
    };

    const handleCopyAlt = () => {
      navigator.clipboard.writeText(altText);
      setCopiedAlt(true);
      setTimeout(() => setCopiedAlt(false), 2000);
    };

    const handleGenerate = useCallback(async () => {
      setRenderError(null);
      setIsRendering(true);
      setRenderProgress(10);
      setRenderStatus('Preparing Allmax AI layers...');
      onRenderingChange?.(true, 10);

      try {
        let mediaElement: HTMLVideoElement | HTMLImageElement;

        if (media.type === 'video') {
          const vid = document.createElement('video');
          vid.crossOrigin = 'anonymous';
          vid.src = media.url;
          vid.muted = true;
          vid.playsInline = true;
          await new Promise<void>((resolve, reject) => {
            vid.onloadeddata = () => resolve();
            vid.onerror = () => reject(new Error('Failed to load video stream for rendering.'));
            setTimeout(() => resolve(), 3000);
          });
          mediaElement = vid;
        } else {
          const img = new Image();
          img.crossOrigin = 'anonymous';
          img.src = media.url;
          await new Promise<void>((resolve, reject) => {
            img.onload = () => resolve();
            img.onerror = () => reject(new Error('Failed to load image for rendering.'));
          });
          mediaElement = img;
        }

        const result = await renderMockupMedia({
          mediaElement,
          mediaItem: media,
          mediaType: media.type,
          product: selectedProduct,
          config,
          aspectRatio: '9:16',
          onProgress: (p, msg) => {
            setRenderProgress(p);
            setRenderStatus(msg);
            onRenderingChange?.(true, p);
          },
        });

        setIsRendering(false);
        onRenderingChange?.(false, 100);
        onMockupGenerated(result, selectedProduct);
      } catch (err: any) {
        console.error('Render failed:', err);
        setRenderError(err.message || 'An error occurred while creating your mockup.');
        setIsRendering(false);
        onRenderingChange?.(false, 0);
      }
    }, [media, selectedProduct, config, onMockupGenerated, onRenderingChange]);

    useImperativeHandle(ref, () => ({
      generateMockup: handleGenerate,
    }));

    return (
      <div className="h-full flex flex-col bg-[#F8FAFC] overflow-hidden select-none">
        {/* Top 3-Step Pill Bar */}
        <div className="shrink-0 bg-white border-b border-slate-200 px-3 py-2">
          <div className="grid grid-cols-3 gap-1.5">
            <button
              onClick={onBackToMedia}
              disabled={isRendering}
              className="py-1.5 px-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-black text-center hover:bg-emerald-100 active:scale-95 transition-all"
            >
              ✓ Step 1: Create
            </button>
            <div className="py-1.5 px-2 rounded-xl bg-[#FF4800] text-white text-[11px] font-black text-center shadow-sm shadow-orange-500/20">
              Step 2: Package
            </div>
            <div className="py-1.5 px-2 rounded-xl bg-slate-100 text-slate-400 text-[11px] font-bold text-center border border-slate-200/70">
              Step 3: Post
            </div>
          </div>
        </div>

        {/* Scrollable Step 2 Body */}
        <div className="flex-1 min-h-0 overflow-y-auto scrollbar-none p-3 space-y-3">
          {/* Preview Toolbar: 9:16 Live Reel | Branded End-Card | Safe Zones | Reset */}
          <div className="rounded-2xl bg-white border border-slate-200 p-1.5 flex items-center justify-between gap-1.5 shadow-sm">
            <div className="flex items-center space-x-1">
              <button
                onClick={() => setPreviewTab('reel')}
                className={`px-2.5 py-1.5 rounded-xl text-[11px] font-black transition-all ${
                  previewTab === 'reel'
                    ? 'bg-[#FF4800] text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                9:16 Live Reel
              </button>
              <button
                onClick={() => setPreviewTab('endcard')}
                className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold transition-all ${
                  previewTab === 'endcard'
                    ? 'bg-[#FF4800] text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                Branded End-Card
              </button>
            </div>

            <div className="flex items-center space-x-1">
              <button
                onClick={() => setShowSafeZones(!showSafeZones)}
                className={`flex items-center space-x-1 px-2.5 py-1.5 rounded-xl text-[10px] font-bold border transition-all ${
                  showSafeZones
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <Eye className="w-3 h-3" />
                <span>Safe Zones</span>
              </button>

              <button
                onClick={handleResetLayout}
                className="w-7 h-7 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-500 hover:text-[#FF4800] active:scale-95"
                title="Reset Product Position"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Live 9:16 Reel Canvas with the 3 Overlay Layers */}
          <div className="flex justify-center">
            <div
              ref={containerRef}
              className="relative aspect-[9/16] h-[58vh] max-h-[580px] w-auto max-w-full bg-black rounded-3xl overflow-hidden shadow-xl border border-slate-200"
            >
              {previewTab === 'reel' ? (
                <>
                  {/* Base Video / Image */}
                  {media.type === 'video' ? (
                    <video
                      ref={videoRef}
                      src={media.url}
                      autoPlay
                      loop
                      muted={isMuted}
                      playsInline
                      onTimeUpdate={(e) => setReelTime(e.currentTarget.currentTime)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={media.url}
                      alt="Base Media"
                      className="w-full h-full object-cover"
                    />
                  )}

                  {/* LAYER 1: Selected Hook Banner (Locked from Step 1 Preview & Position, auto-avoids product) */}
                  {(() => {
                    const hookLayout = computeHookBoxLayout({
                      hookX: hookPos.x,
                      hookY: hookPos.y,
                      hookScale,
                      productX: config.x,
                      productY: config.y,
                      productScale: config.scale,
                      hasProduct: Boolean(selectedProduct.svgGraphic),
                    });
                    const hookObstacle = {
                      x: hookLayout.centerX,
                      y: hookPos.y,
                      halfW: hookLayout.widthPct / 2,
                      halfH: 3.2 * Math.max(0.8, hookScale),
                    };
                    const subLayout = computeSubtitleBoxLayout({
                      subtitleX: subtitlePos.x,
                      subtitleY: subtitlePos.y,
                      subtitleScale,
                      productX: config.x,
                      productY: config.y,
                      productScale: config.scale,
                      hasProduct: Boolean(selectedProduct.svgGraphic),
                      hookObstacle,
                    });
                    const subtitleWords = (subtitleText || kineticLine)
                      .trim()
                      .split(/\s+/)
                      .filter(Boolean);
                    const subtitleObstacle =
                      showSubtitles && subtitleWords.length > 0
                        ? {
                            x: subLayout.centerX,
                            y: subLayout.centerY,
                            halfW: subLayout.widthPct / 2,
                            halfH: 3.4 * Math.max(0.8, subtitleScale),
                          }
                        : null;
                    const promoLayout = computePromoBoxLayout({
                      promoX: promoPos.x,
                      promoY: promoPos.y,
                      promoScale,
                      promoHalfWPct: getMeasuredHalfPct(
                        promoRef.current,
                        Math.min(44, 21 * promoScale),
                        2.2 * promoScale
                      ).halfW,
                      productX: config.x,
                      productY: config.y,
                      productScale: config.scale,
                      hasProduct: Boolean(selectedProduct.svgGraphic),
                      hookObstacle,
                      subtitleObstacle,
                    });

                    return (
                      <>
                        {/* LAYER 1: Selected Hook Banner */}
                        <div
                          key={`banner-${animKey}`}
                          style={{
                            left: `${hookLayout.centerX}%`,
                            top: `${hookPos.y}%`,
                            width: `${(360 * (hookLayout.widthPct / 100)).toFixed(1)}px`,
                            transform: `translate(-50%, -50%) scale(${previewWidth / 360})`,
                          }}
                          className="pointer-events-none absolute z-20 rounded-[9px] bg-white/95 backdrop-blur-md border-b-[2.5px] border-[#FF4800] px-3 py-2 text-center shadow-xl"
                        >
                          <p className="text-[6px] font-black text-[#FF4800] uppercase tracking-[0.12em] leading-none whitespace-nowrap mb-1">
                            SEARCH-QUERY OCR BANNER
                          </p>
                          <p
                            style={{ fontSize: `${(10 * hookScale).toFixed(2)}px` }}
                            className="font-black text-slate-900 uppercase tracking-tight leading-tight break-words"
                          >
                            {config.ocrBannerTitle || hookTitle}
                          </p>
                        </div>

                        {/* LAYER 2: Draggable Burned-In Kinetic Subtitles */}
                        {showSubtitles &&
                          subtitleWords.length > 0 &&
                          (() => {
                            const activeWordIdx = Math.floor(reelTime * 2.5) % subtitleWords.length;
                            const chunkSize = 5;
                            const chunkStart = Math.floor(activeWordIdx / chunkSize) * chunkSize;
                            const visibleWords = subtitleWords.slice(
                              chunkStart,
                              chunkStart + chunkSize
                            );
                            const localActiveIdx = activeWordIdx - chunkStart;
                            return (
                              <div
                                ref={subtitleRef}
                                key={`sub-${animKey}`}
                                onMouseDown={(e) => {
                                  e.stopPropagation();
                                  handleDragStart(e.clientX, e.clientY, 'subtitle');
                                }}
                                onTouchStart={(e) => {
                                  if (e.touches.length === 1) {
                                    e.stopPropagation();
                                    handleDragStart(
                                      e.touches[0].clientX,
                                      e.touches[0].clientY,
                                      'subtitle'
                                    );
                                  }
                                }}
                                style={{
                                  left: `${subLayout.centerX}%`,
                                  top: `${subLayout.centerY}%`,
                                  width: `${(360 * (subLayout.widthPct / 100)).toFixed(1)}px`,
                                  transform: `translate(-50%, -50%) scale(${previewWidth / 360})`,
                                }}
                                className={`absolute z-20 rounded-[8px] bg-black/80 backdrop-blur-sm border px-2.5 py-1.5 text-center shadow-lg overflow-hidden cursor-grab active:cursor-grabbing touch-none transition-[left,top,width] duration-150 ${
                                  dragTarget === 'subtitle'
                                    ? 'border-[#FF4800] ring-2 ring-[#FF4800]/50'
                                    : 'border-amber-400/60'
                                }`}
                              >
                                <p
                                  style={{ fontSize: `${(10 * subtitleScale).toFixed(2)}px` }}
                                  className="flex flex-wrap items-center justify-center gap-x-1 gap-y-0.5 font-black uppercase tracking-wide leading-snug pointer-events-none"
                                >
                                  {visibleWords.map((word, idx) => (
                                    <span
                                      key={`${word}-${chunkStart + idx}`}
                                      className={
                                        idx === localActiveIdx
                                          ? 'text-[#FF4800] bg-white/95 px-1.5 py-0.5 rounded transition-colors'
                                          : 'text-amber-300'
                                      }
                                    >
                                      {word}
                                    </span>
                                  ))}
                                </p>
                              </div>
                            );
                          })()}

                        {/* LAYER 3A: Selected Product Tub (Locked from Step 1 Position & Size) */}
                        <div
                          key={`tub-${animKey}`}
                          style={{
                            left: `${config.x}%`,
                            top: `${config.y}%`,
                            transform: `translate(-50%, -50%) rotate(${config.rotation}deg)`,
                            width: `${config.scale * 45}%`,
                          }}
                          className="pointer-events-none absolute z-20 select-none animate-reel-tub"
                        >
                          {/* Studio Rim Light Glow Behind Tub */}
                          {config.hasGlow && (
                            <div className="pointer-events-none absolute -inset-2 rounded-full bg-[#FF4800]/30 blur-md" />
                          )}

                          {/* 4 Corner Safe-Zone Framing Brackets (Shown when Safe Zones ON) */}
                          {showSafeZones && (
                            <div className="pointer-events-none absolute -inset-1.5 z-30">
                              <span className="absolute top-0 left-0 w-2.5 h-2.5 border-t-2 border-l-2 border-[#FF4800] rounded-tl" />
                              <span className="absolute top-0 right-0 w-2.5 h-2.5 border-t-2 border-r-2 border-[#FF4800] rounded-tr" />
                              <span className="absolute bottom-0 left-0 w-2.5 h-2.5 border-b-2 border-l-2 border-[#FF4800] rounded-bl" />
                              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 border-b-2 border-r-2 border-[#FF4800] rounded-br" />
                            </div>
                          )}

                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={selectedProduct.svgGraphic}
                            alt={selectedProduct.name}
                            draggable={false}
                            className="relative z-10 w-full h-auto object-contain drop-shadow-[0_12px_20px_rgba(0,0,0,0.8)] select-none pointer-events-none"
                          />
                        </div>

                        {/* LAYER 3B: Draggable Promo Code Badge (Optional) */}
                        {showDiscount && selectedPromoCode.trim() && (
                          <div
                            ref={promoRef}
                            key={`promo-${animKey}-${selectedPromoCode}`}
                            onMouseDown={(e) => {
                              e.stopPropagation();
                              handleDragStart(e.clientX, e.clientY, 'promo');
                            }}
                            onTouchStart={(e) => {
                              if (e.touches.length === 1) {
                                e.stopPropagation();
                                handleDragStart(
                                  e.touches[0].clientX,
                                  e.touches[0].clientY,
                                  'promo'
                                );
                              }
                            }}
                            style={{
                              left: `${promoLayout.centerX}%`,
                              top: `${promoLayout.centerY}%`,
                              maxWidth: `${(360 * (promoLayout.widthPct / 100)).toFixed(1)}px`,
                              transform: `translate(-50%, -50%) scale(${previewWidth / 360})`,
                            }}
                            className={`absolute z-20 rounded-[8px] bg-black/85 backdrop-blur-md border px-2.5 py-1.5 shadow-lg cursor-grab active:cursor-grabbing touch-none transition-[left,top,max-width] duration-150 ${
                              dragTarget === 'promo'
                                ? 'border-[#FF4800] ring-2 ring-[#FF4800]/50'
                                : 'border-white/20'
                            }`}
                          >
                            <p
                              style={{ fontSize: `${(9.5 * promoScale).toFixed(2)}px` }}
                              className="font-mono font-black text-white truncate pointer-events-none"
                            >
                              CODE: <span className="text-[#FF4800]">{selectedPromoCode}</span>
                            </p>
                          </div>
                        )}
                      </>
                    );
                  })()}

                  {/* Safe Zones Overlay */}
                  {showSafeZones && (
                    <div className="absolute inset-0 z-30 pointer-events-none border-[18px] border-red-500/20">
                      <div className="absolute right-1.5 bottom-16 w-8 h-36 rounded-lg border border-dashed border-red-400/70 bg-red-500/10 flex items-center justify-center">
                        <span className="text-[7px] font-black text-red-200 -rotate-90 whitespace-nowrap">
                          IG / TIKTOK UI
                        </span>
                      </div>
                    </div>
                  )}
                </>
              ) : (
                /* Animated 2-Sec Branded End-Card Preview */
                <div
                  key={`endcard-${animKey}`}
                  className="relative w-full h-full bg-gradient-to-b from-[#07090F] via-[#0D121F] to-[#05070B] flex flex-col items-center justify-between py-4 px-4 text-center text-white overflow-hidden"
                >
                  {/* Animated Radial Orange Glow */}
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="w-52 h-52 rounded-full bg-[#FF4800]/25 blur-[65px] animate-intro-glow" />
                  </div>

                  {/* Top Allmax Nutrition Brand Header (Slide-Down) */}
                  <div className="relative z-10 flex items-center justify-center space-x-1.5 animate-reel-banner">
                    <Flame className="w-4 h-4 text-[#FF4800] fill-[#FF4800]" />
                    <span className="text-xs font-black tracking-[0.18em] uppercase">
                      ALLMAX NUTRITION
                    </span>
                  </div>

                  {/* Hero Product Tub (Bounce-In) */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={selectedProduct.svgGraphic}
                    alt={selectedProduct.name}
                    className="relative z-10 h-24 w-auto object-contain drop-shadow-[0_0_24px_rgba(255,72,0,0.45)] animate-intro-tub-center"
                  />

                  {/* Product Details + Specs + Orange Promo Pill (Slide-Up) */}
                  <div className="relative z-10 space-y-1.5 w-full animate-intro-slide-up">
                    <p className="text-xs font-black text-white leading-tight">
                      {showDiscount
                        ? `Fuel Your Recovery • Shop with Code ${promoShort}`
                        : 'Fuel Your Recovery • Official Allmax Store'}
                    </p>
                    <p className="text-[10px] font-semibold text-slate-400">
                      {selectedProduct.specs.map((s) => `${s.value} ${s.label}`).join(' • ')}
                    </p>
                    {showDiscount && (
                      <div className="inline-block px-4 py-1.5 rounded-full bg-[#FF4800] text-white text-[11px] font-black tracking-wide shadow-md shadow-orange-500/30">
                        CODE: {selectedPromoCode}
                      </div>
                    )}
                  </div>

                  {/* Scannable QR Code Card (Pop-In + Scanner Glow) */}
                  <div className="relative z-10 rounded-2xl bg-white p-2 border-2 border-[#FF4800] text-center shadow-lg flex items-center space-x-2.5 animate-intro-fade">
                    <div className="relative">
                      {qrDataUrl ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img src={qrDataUrl} alt="Product QR Code" className="w-14 h-14 rounded" />
                      ) : (
                        <QrCode className="w-14 h-14 text-slate-900" />
                      )}
                    </div>
                    <div className="text-left pr-1">
                      <span className="text-[10px] font-black text-[#FF4800] block leading-tight">
                        SCAN TO SHOP
                      </span>
                      <span className="text-[9px] font-bold text-slate-700 block mt-0.5">
                        {selectedProduct.shortName}
                      </span>
                      <span className="text-[8px] font-medium text-slate-400 block">
                        allmaxnutrition.com
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* 6/6 AI Layers Applied Status Bar + Video Controls */}
          <div className="flex items-center justify-between px-1 text-[11px] font-bold gap-2">
            <span className="flex items-center space-x-1.5 text-emerald-600 font-black">
              <Layers className="w-3.5 h-3.5" />
              <span>6/6 AI Layers Applied</span>
            </span>
            <div className="flex items-center space-x-2">
              {previewTab === 'reel' && media.type === 'video' && (
                <div className="flex items-center space-x-1">
                  <button
                    onClick={togglePlay}
                    className="w-6 h-6 rounded-full bg-slate-900 text-white flex items-center justify-center active:scale-90 transition-transform"
                    title={isPlaying ? 'Pause' : 'Play'}
                  >
                    {isPlaying ? (
                      <Pause className="w-3 h-3" />
                    ) : (
                      <Play className="w-3 h-3 fill-white" />
                    )}
                  </button>
                  <button
                    onClick={() => setIsMuted(!isMuted)}
                    className="w-6 h-6 rounded-full bg-slate-900 text-white flex items-center justify-center active:scale-90 transition-transform"
                    title={isMuted ? 'Unmute' : 'Mute'}
                  >
                    {isMuted ? (
                      <VolumeX className="w-3 h-3 text-slate-300" />
                    ) : (
                      <Volume2 className="w-3 h-3 text-emerald-400" />
                    )}
                  </button>
                </div>
              )}
              <span className="text-slate-400 font-mono text-[10px]">
                720×1280 • 30fps • Compliant
              </span>
            </div>
          </div>

          {/* 1. Add Promo Code Card (Editable + Position Presets + Draggable on Preview) */}
          <div className="rounded-2xl bg-white border border-slate-200 p-3 shadow-sm space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center space-x-1.5 text-[10px] font-black uppercase tracking-wider text-slate-800">
                <Tag className="w-3.5 h-3.5 text-[#FF4800] shrink-0" />
                <span>Add Promo Code</span>
              </span>
              <button
                type="button"
                onClick={() => setShowDiscount((prev) => !prev)}
                className="flex items-center space-x-2 active:scale-95 transition-transform"
                aria-label="Toggle Promo Code"
              >
                <span
                  className={`text-[11px] font-black uppercase tracking-wider ${
                    showDiscount ? 'text-[#FF4800]' : 'text-slate-600'
                  }`}
                >
                  {showDiscount ? 'ON' : 'OFF'}
                </span>
                <span
                  className={`w-11 h-6 rounded-full p-0.5 transition-colors flex items-center shadow-inner ${
                    showDiscount ? 'bg-[#FF4800] justify-end' : 'bg-slate-300 justify-start'
                  }`}
                >
                  <span className="w-5 h-5 rounded-full bg-white shadow-md" />
                </span>
              </button>
            </div>

            <input
              type="text"
              disabled={!showDiscount}
              value={selectedPromoCode}
              onChange={(e) => setSelectedPromoCode(e.target.value)}
              className="w-full rounded-xl bg-[#F8FAFC] border border-slate-200 px-3 py-2 text-xs font-mono font-bold text-slate-900 focus:outline-none focus:border-[#FF4800] disabled:opacity-45"
              placeholder="e.g. ALEX15 • 20% OFF"
            />

            {showDiscount && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[9px] font-black uppercase tracking-wider text-slate-400">
                    Promo Position
                  </span>
                  <span className="text-[9px] font-semibold text-slate-400">
                    or drag on preview
                  </span>
                </div>
                <div className="grid grid-cols-5 gap-1.5">
                  {(['Top-L', 'Top-R', 'Center', 'Bot-L', 'Bot-R'] as const).map((corner) => {
                    const pos = getPromoPresetPos(corner, promoScale);
                    const active =
                      activePromoPreset === corner ||
                      (Math.abs(promoPos.x - pos.x) < 5 && Math.abs(promoPos.y - pos.y) < 5);
                    return (
                      <button
                        key={corner}
                        type="button"
                        onClick={() => {
                          setActivePromoPreset(corner);
                          setPromoPos(pos);
                        }}
                        className={`py-1.5 px-1 rounded-xl text-[10px] font-black border text-center transition-all active:scale-95 ${
                          active
                            ? 'bg-[#FF4800] text-white border-[#FF4800] shadow-sm'
                            : 'bg-[#F8FAFC] text-slate-700 border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        {corner}
                      </button>
                    );
                  })}
                </div>

                {/* Promo Size Adjust Row */}
                <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-slate-100">
                  <span className="text-[10px] font-black uppercase tracking-wider text-slate-700 shrink-0">
                    Promo Size
                  </span>
                  <div className="flex items-center space-x-2 flex-1 justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        const nextScale = Math.max(0.7, +(promoScale - 0.05).toFixed(2));
                        setPromoScale(nextScale);
                        if (activePromoPreset) setPromoPos(getPromoPresetPos(activePromoPreset, nextScale));
                      }}
                      className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-black flex items-center justify-center shrink-0 active:scale-95"
                      title="Decrease Promo Size"
                    >
                      -
                    </button>
                    <input
                      type="range"
                      min={0.7}
                      max={1.5}
                      step={0.05}
                      value={promoScale}
                      onChange={(e) => {
                        const nextScale = +parseFloat(e.target.value).toFixed(2);
                        setPromoScale(nextScale);
                        if (activePromoPreset) setPromoPos(getPromoPresetPos(activePromoPreset, nextScale));
                      }}
                      className="w-full max-w-[110px] accent-[#FF4800] cursor-pointer"
                      aria-label="Promo Size"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const nextScale = Math.min(1.5, +(promoScale + 0.05).toFixed(2));
                        setPromoScale(nextScale);
                        if (activePromoPreset) setPromoPos(getPromoPresetPos(activePromoPreset, nextScale));
                      }}
                      className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-black flex items-center justify-center shrink-0 active:scale-95"
                      title="Increase Promo Size"
                    >
                      +
                    </button>
                    <span className="text-[10px] font-mono font-bold text-slate-600 w-9 text-right shrink-0">
                      {Math.round(promoScale * 100)}%
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* 2. Add Subtitle Card (Editable + Position Presets + Draggable on Preview) */}
          <div className="rounded-2xl bg-white border border-slate-200 p-3 shadow-sm space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center space-x-1.5 text-[10px] font-black uppercase tracking-wider text-slate-800">
                <Captions className="w-3.5 h-3.5 text-[#FF4800] shrink-0" />
                <span>Add Subtitle</span>
              </span>
              <div className="flex items-center space-x-2">
                {showSubtitles && (
                  <button
                    type="button"
                    onClick={() =>
                      setSubtitleText(media.transcript || selectedHook?.script || kineticLine)
                    }
                    className="text-[9px] font-black text-[#FF4800] hover:underline"
                  >
                    Sync Audio
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setShowSubtitles((prev) => !prev)}
                  className="flex items-center space-x-2 active:scale-95 transition-transform"
                  aria-label="Toggle Subtitle"
                >
                  <span
                    className={`text-[11px] font-black uppercase tracking-wider ${
                      showSubtitles ? 'text-[#FF4800]' : 'text-slate-600'
                    }`}
                  >
                    {showSubtitles ? 'ON' : 'OFF'}
                  </span>
                  <span
                    className={`w-11 h-6 rounded-full p-0.5 transition-colors flex items-center shadow-inner ${
                      showSubtitles ? 'bg-[#FF4800] justify-end' : 'bg-slate-300 justify-start'
                    }`}
                  >
                    <span className="w-5 h-5 rounded-full bg-white shadow-md" />
                  </span>
                </button>
              </div>
            </div>

            <input
              type="text"
              disabled={!showSubtitles}
              value={subtitleText}
              onChange={(e) => setSubtitleText(e.target.value)}
              className="w-full rounded-xl bg-[#F8FAFC] border border-slate-200 px-3 py-2 text-xs font-bold text-slate-900 focus:outline-none focus:border-[#FF4800] disabled:opacity-45"
              placeholder="Enter subtitle text..."
            />

            {showSubtitles && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[9px] font-black uppercase tracking-wider text-slate-400">
                    Subtitle Position
                  </span>
                  <span className="text-[9px] font-semibold text-slate-400">
                    or drag on preview
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['Top', 'Middle', 'Bottom'] as const).map((preset) => {
                    const presetY = getSubtitlePresetY(preset, subtitleScale);
                    const active =
                      activeSubtitlePreset === preset || Math.abs(subtitlePos.y - presetY) < 5;
                    return (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => {
                          setActiveSubtitlePreset(preset);
                          setSubtitlePos({ x: 50, y: presetY });
                        }}
                        className={`py-1.5 px-2 rounded-xl text-[10px] font-black border text-center transition-all active:scale-95 ${
                          active
                            ? 'bg-[#FF4800] text-white border-[#FF4800] shadow-sm'
                            : 'bg-[#F8FAFC] text-slate-700 border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        {preset}
                      </button>
                    );
                  })}
                </div>

                {/* Subtitle Size Adjust Row */}
                <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-slate-100">
                  <span className="text-[10px] font-black uppercase tracking-wider text-slate-700 shrink-0">
                    Subtitle Size
                  </span>
                  <div className="flex items-center space-x-2 flex-1 justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        const nextScale = Math.max(0.7, +(subtitleScale - 0.05).toFixed(2));
                        setSubtitleScale(nextScale);
                        if (activeSubtitlePreset) {
                          setSubtitlePos({
                            x: 50,
                            y: getSubtitlePresetY(activeSubtitlePreset, nextScale),
                          });
                        }
                      }}
                      className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-black flex items-center justify-center shrink-0 active:scale-95"
                      title="Decrease Subtitle Size"
                    >
                      -
                    </button>
                    <input
                      type="range"
                      min={0.7}
                      max={1.4}
                      step={0.05}
                      value={subtitleScale}
                      onChange={(e) => {
                        const nextScale = +parseFloat(e.target.value).toFixed(2);
                        setSubtitleScale(nextScale);
                        if (activeSubtitlePreset) {
                          setSubtitlePos({
                            x: 50,
                            y: getSubtitlePresetY(activeSubtitlePreset, nextScale),
                          });
                        }
                      }}
                      className="w-full max-w-[110px] accent-[#FF4800] cursor-pointer"
                      aria-label="Subtitle Size"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const nextScale = Math.min(1.4, +(subtitleScale + 0.05).toFixed(2));
                        setSubtitleScale(nextScale);
                        if (activeSubtitlePreset) {
                          setSubtitlePos({
                            x: 50,
                            y: getSubtitlePresetY(activeSubtitlePreset, nextScale),
                          });
                        }
                      }}
                      className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-black flex items-center justify-center shrink-0 active:scale-95"
                      title="Increase Subtitle Size"
                    >
                      +
                    </button>
                    <span className="text-[10px] font-mono font-bold text-slate-600 w-9 text-right shrink-0">
                      {Math.round(subtitleScale * 100)}%
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* SEO & Alt Text Card (Matches Image 2!) */}
          <div className="rounded-2xl bg-white border border-slate-200 p-3 shadow-sm space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex rounded-xl bg-slate-100 p-0.5 border border-slate-200">
                <button
                  onClick={() => setSeoTab('instagram')}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-black transition-all ${
                    seoTab === 'instagram'
                      ? 'bg-[#FF4800] text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Instagram SEO + Alt Text
                </button>
                <button
                  onClick={() => setSeoTab('tiktok')}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-black transition-all ${
                    seoTab === 'tiktok'
                      ? 'bg-[#FF4800] text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  TikTok Search
                </button>
              </div>

              <button
                onClick={handleCopySeo}
                className="flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-[10px] font-black text-slate-700 active:scale-95"
              >
                {copiedSeo ? (
                  <>
                    <Check className="w-3 h-3 text-emerald-600" />
                    <span className="text-emerald-700">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3 text-[#FF4800]" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>

            <textarea
              ref={captionRef}
              value={seoTab === 'instagram' ? igCaption : tiktokCaption}
              onChange={(e) => {
                if (seoTab === 'instagram') {
                  setIgCaption(e.target.value);
                } else {
                  setTiktokCaption(e.target.value);
                }
                e.target.style.height = 'auto';
                e.target.style.height = `${e.target.scrollHeight}px`;
              }}
              rows={1}
              className="w-full rounded-xl bg-[#F8FAFC] border border-slate-200 p-2.5 text-xs text-slate-800 leading-relaxed font-medium focus:outline-none focus:border-[#FF4800] resize-none overflow-hidden"
            />

            {/* Alt Text Bar */}
            <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 px-2.5 py-2 flex items-center justify-between gap-2 text-[11px]">
              <div className="truncate text-slate-500">
                <strong className="text-slate-700">Alt Text:</strong> {altText}
              </div>
              <button
                onClick={handleCopyAlt}
                className="shrink-0 font-black text-[#FF4800] hover:underline text-[10px]"
              >
                {copiedAlt ? 'Copied!' : 'Copy Alt'}
              </button>
            </div>
          </div>

          {renderError && (
            <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium text-center">
              {renderError}
            </div>
          )}
        </div>

        {/* Bottom Primary CTA: Back + Continue to Step 3: Post → */}
        <div className="shrink-0 bg-white border-t border-slate-200 p-3 safe-bottom flex items-center gap-2">
          <button
            type="button"
            onClick={onBackToMedia}
            disabled={isRendering}
            className="h-11 px-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-[11px] font-black uppercase tracking-wider text-slate-700 active:scale-95 transition-all disabled:opacity-50 flex items-center justify-center gap-1 shrink-0 whitespace-nowrap"
          >
            <ChevronLeft className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>Back</span>
          </button>
          <button
            onClick={handleGenerate}
            disabled={isRendering}
            className="flex-1 min-w-0 h-11 px-3 rounded-xl bg-[#FF4800] hover:bg-[#E63E00] text-white font-black text-[11px] uppercase tracking-wider shadow-lg shadow-orange-500/25 transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-1.5 whitespace-nowrap"
          >
            <span>Continue to Step 3: Post</span>
            <ArrowRight className="w-4 h-4 stroke-[3] shrink-0" />
          </button>
        </div>

        {/* Rendering Overlay Modal */}
        {isRendering && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-md animate-fade-in">
            <div className="bg-white rounded-3xl max-w-xs w-full p-6 space-y-5 shadow-2xl border border-slate-200 text-center">
              <div className="w-12 h-12 mx-auto rounded-2xl bg-orange-50 text-[#FF4800] flex items-center justify-center">
                <Loader2 className="w-6 h-6 animate-spin" />
              </div>

              <div className="space-y-1">
                <h3 className="font-extrabold text-slate-900 text-base">
                  Rendering Allmax Reel
                </h3>
                <p className="text-xs text-slate-500 leading-relaxed min-h-[32px]">
                  {renderStatus || 'Compositing video layers & QR outro...'}
                </p>
              </div>

              <div className="space-y-1.5">
                <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#FF4800] transition-all duration-300 rounded-full"
                    style={{ width: `${renderProgress}%` }}
                  />
                </div>
                <span className="text-xs font-black text-[#FF4800] block">
                  {renderProgress}% Complete
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }
);

ProductOverlayStudio.displayName = 'ProductOverlayStudio';
