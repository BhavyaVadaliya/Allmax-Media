'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Camera,
  Video,
  Square,
  AlertCircle,
  Check,
  RefreshCw,
  FolderOpen,
  Volume2,
  VolumeX,
  Play,
  Pause,
  Image as ImageIcon,
  ChevronLeft,
  Search,
  TrendingUp,
  Tv,
  Mic,
  Eye,
  EyeOff,
  SlidersHorizontal,
  Clapperboard,
  Upload,
} from 'lucide-react';
import { AllmaxProduct, MediaItem, SearchIntentHook } from '@/types';
import { computeHookBoxLayout } from '@/lib/hookLayout';
import {
  ALLMAX_PRODUCTS,
  EMPTY_PRODUCT_FALLBACK,
  SAMPLE_CREATOR_MEDIA,
} from '@/data/allmaxProducts';
import {
  getProductCountries,
  getProductSizes,
  getUniqueFlavorsForSizes,
  getMatchingVariants,
  ResolvedVariantItem,
} from '@/data/productCatalog';
import { getSearchHooksForProduct } from '@/data/searchHooks';

interface MediaCaptureStepProps {
  onMediaSelected: (media: MediaItem | null) => void;
  selectedMedia: MediaItem | null;
  selectedProduct: AllmaxProduct;
  onSelectProduct: (product: AllmaxProduct) => void;
  selectedHook: SearchIntentHook | null;
  onSelectHook: (hook: SearchIntentHook) => void;
  promoCode?: string;
  initialSubStep?: 1 | 2 | 3;
  initialHookStage?: 'select-hook' | 'position-hook';
  onProceedToStudio: () => void;
  onGoHome?: () => void;
}

export const MediaCaptureStep: React.FC<MediaCaptureStepProps> = ({
  onMediaSelected,
  selectedMedia,
  selectedProduct,
  onSelectProduct,
  selectedHook,
  onSelectHook,
  promoCode = 'ALEX15 • 20% OFF',
  initialSubStep = 1,
  initialHookStage = 'select-hook',
  onProceedToStudio,
  onGoHome,
}) => {
  // Sub-step state within Step 1 (Create): 1 = Clip, 2 = SKU, 3 = Hook
  const [subStep, setSubStep] = useState<1 | 2 | 3>(initialSubStep);
  const [showGalleryPicker, setShowGalleryPicker] = useState<boolean>(false);
  const [skuPickerStage, setSkuPickerStage] = useState<
    'product-list' | 'variant-images' | 'overlay-preview'
  >(initialSubStep === 3 ? 'overlay-preview' : 'product-list');
  const [hookStage, setHookStage] = useState<'select-hook' | 'position-hook'>(initialHookStage);
  const getHookPresetY = (
    preset: 'Top' | 'Upper-Mid' | 'Center' | 'Bottom',
    scale: number
  ): number => {
    // Banner height in 9:16 is ~5.6% * scale (halfH ~ 2.8% * scale)
    const halfH = 2.8 * scale;
    const padY = 2.5;
    switch (preset) {
      case 'Top':
        return +(halfH + padY).toFixed(1);
      case 'Upper-Mid':
        return 28;
      case 'Center':
        return 50;
      case 'Bottom':
        return +(100 - halfH - padY).toFixed(1);
    }
  };

  const defaultHookScale = selectedProduct.hookScale ?? 1;
  const [hookX, setHookX] = useState<number>(selectedProduct.hookX ?? 50);
  const [hookY, setHookY] = useState<number>(
    selectedProduct.hookY ?? getHookPresetY('Top', defaultHookScale)
  );
  const [hookScale, setHookScale] = useState<number>(defaultHookScale);
  const [activeHookPreset, setActiveHookPreset] = useState<
    'Top' | 'Upper-Mid' | 'Center' | 'Bottom' | null
  >(selectedProduct.hookY == null ? 'Top' : null);
  const [isDraggingHook, setIsDraggingHook] = useState<boolean>(false);
  const hookPreviewRef = useRef<HTMLDivElement | null>(null);
  const [hookPreviewWidth, setHookPreviewWidth] = useState<number>(210);

  useEffect(() => {
    const el = hookPreviewRef.current;
    if (!el) return;
    const updateWidth = () => {
      if (el.clientWidth > 0) setHookPreviewWidth(el.clientWidth);
    };
    updateWidth();
    const ro = new ResizeObserver(updateWidth);
    ro.observe(el);
    return () => ro.disconnect();
  }, [subStep, hookStage]);
  const getCornerPosition = (
    corner: 'Top-L' | 'Top-R' | 'Center' | 'Bot-L' | 'Bot-R',
    scale: number
  ): { x: number; y: number } => {
    // Product width is scale * 45% of 9:16 frame; in height % that is scale * 45 * (9/16) = scale * 25.3125%
    const halfW = scale * 22.5;
    const halfH = scale * 12.66;
    const padX = 3;
    const padY = 2.5;
    switch (corner) {
      case 'Top-L':
        return { x: +(halfW + padX).toFixed(1), y: +(halfH + padY).toFixed(1) };
      case 'Top-R':
        return { x: +(100 - halfW - padX).toFixed(1), y: +(halfH + padY).toFixed(1) };
      case 'Center':
        return { x: 50, y: 50 };
      case 'Bot-L':
        return { x: +(halfW + padX).toFixed(1), y: +(100 - halfH - padY).toFixed(1) };
      case 'Bot-R':
        return { x: +(100 - halfW - padX).toFixed(1), y: +(100 - halfH - padY).toFixed(1) };
    }
  };

  const defaultScale = selectedProduct.overlayScale ?? 0.5;
  const defaultPos = getCornerPosition('Bot-L', defaultScale);
  const [overlayX, setOverlayX] = useState<number>(selectedProduct.overlayX ?? defaultPos.x);
  const [overlayY, setOverlayY] = useState<number>(selectedProduct.overlayY ?? defaultPos.y);
  const [overlayScale, setOverlayScale] = useState<number>(defaultScale);
  const [activeCorner, setActiveCorner] = useState<
    'Top-L' | 'Top-R' | 'Center' | 'Bot-L' | 'Bot-R' | null
  >(selectedProduct.overlayX == null && selectedProduct.overlayY == null ? 'Bot-L' : null);
  const [isDraggingOverlay, setIsDraggingOverlay] = useState<boolean>(false);
  const overlayPreviewRef = useRef<HTMLDivElement | null>(null);
  const [productSearchQuery, setProductSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [pickedProductId, setPickedProductId] = useState<string | null>(null);

  const productCategories = ['All', ...Array.from(new Set(ALLMAX_PRODUCTS.map((p) => p.category)))];
  const filteredProducts = ALLMAX_PRODUCTS.filter((p) => {
    const matchesCat = selectedCategory === 'All' || p.category === selectedCategory;
    const q = productSearchQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.shortName.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.tagline.toLowerCase().includes(q);
    return matchesCat && matchesQuery;
  });

  // Cascading 4-step product variant filter state (Product -> Country -> Sizes -> Flavors)
  const defaultProdId = selectedProduct.id;
  const initialCountry =
    selectedProduct.selectedCountry || getProductCountries(defaultProdId)[0] || 'Canada';

  const [showFilters, setShowFilters] = useState<boolean>(false);
  const [selectedCountry, setSelectedCountry] = useState<string>(initialCountry);
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const [selectedFlavors, setSelectedFlavors] = useState<string[]>([]);

  const availableCountries = getProductCountries(selectedProduct.id);
  const availableSizes = getProductSizes(selectedProduct.id, selectedCountry);
  const availableFlavors = getUniqueFlavorsForSizes(
    selectedProduct.id,
    selectedCountry,
    selectedSizes
  );
  const matchingVariants = getMatchingVariants(
    selectedProduct.id,
    selectedCountry,
    selectedSizes,
    selectedFlavors,
    selectedProduct.svgGraphic
  );

  // Ensure parent selectedProduct has initial variant image/metadata on mount
  useEffect(() => {
    if (!selectedProduct.selectedCountry && matchingVariants.length > 0) {
      const first = matchingVariants[0];
      const base = ALLMAX_PRODUCTS.find((p) => p.id === selectedProduct.id) || selectedProduct;
      onSelectProduct({
        ...base,
        svgGraphic: first.image,
        selectedCountry: first.country,
        selectedSize: first.size,
        selectedFlavor: first.flavor,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selectVariantCard = (variant: ResolvedVariantItem) => {
    const baseProduct =
      ALLMAX_PRODUCTS.find((p) => p.id === variant.productId) ||
      ALLMAX_PRODUCTS[0] ||
      EMPTY_PRODUCT_FALLBACK;
    onSelectProduct({
      ...baseProduct,
      svgGraphic: variant.image,
      selectedCountry: variant.country,
      selectedSize: variant.size,
      selectedFlavor: variant.flavor,
    });
  };

  const handleProductChange = (productId: string) => {
    const nextProd =
      ALLMAX_PRODUCTS.find((p) => p.id === productId) ||
      ALLMAX_PRODUCTS[0] ||
      EMPTY_PRODUCT_FALLBACK;
    const nextCountry = getProductCountries(nextProd.id)[0] || 'Canada';
    setSelectedCountry(nextCountry);
    setSelectedSizes([]);
    setSelectedFlavors([]);
    const first = getMatchingVariants(
      nextProd.id,
      nextCountry,
      [],
      [],
      nextProd.svgGraphic
    )[0];
    onSelectProduct({
      ...nextProd,
      svgGraphic: first?.image || nextProd.svgGraphic,
      selectedCountry: first?.country || nextCountry,
      selectedSize: first?.size,
      selectedFlavor: first?.flavor,
    });
  };

  const handleCountryChange = (country: string) => {
    setSelectedCountry(country);
    setSelectedSizes([]);
    setSelectedFlavors([]);
    const base =
      ALLMAX_PRODUCTS.find((p) => p.id === selectedProduct.id) ||
      ALLMAX_PRODUCTS[0] ||
      EMPTY_PRODUCT_FALLBACK;
    const first = getMatchingVariants(
      selectedProduct.id,
      country,
      [],
      [],
      base.svgGraphic
    )[0];
    if (first) {
      selectVariantCard(first);
    }
  };

  const toggleSizeFilter = (size: string) => {
    const nextSizes = selectedSizes.includes(size)
      ? selectedSizes.filter((s) => s !== size)
      : [...selectedSizes, size];
    const nextAvailFlavors = getUniqueFlavorsForSizes(
      selectedProduct.id,
      selectedCountry,
      nextSizes
    );
    setSelectedSizes(nextSizes);
    setSelectedFlavors((prev) => prev.filter((f) => nextAvailFlavors.includes(f)));
  };

  const toggleFlavorFilter = (flavor: string) => {
    setSelectedFlavors((prev) =>
      prev.includes(flavor) ? prev.filter((f) => f !== flavor) : [...prev, flavor]
    );
  };

  const handleResetFilters = () => {
    setSelectedSizes([]);
    setSelectedFlavors([]);
  };

  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [recordingSeconds, setRecordingSeconds] = useState<number>(0);
  const [liveTranscript, setLiveTranscript] = useState<string>('');
  const [showCamera, setShowCamera] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isMuted, setIsMuted] = useState<boolean>(true);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [showEyeLevelPrompter, setShowEyeLevelPrompter] = useState<boolean>(true);
  const prompterScrollRef = useRef<HTMLDivElement | null>(null);

  const demoVideos = SAMPLE_CREATOR_MEDIA.filter((item) => item.type === 'video');

  const hooks = getSearchHooksForProduct(selectedProduct, promoCode);
  const activeHook =
    (selectedHook && hooks.find((h) => h.id === selectedHook.id)) || hooks[0];

  // Keep parent synced with default hook whenever product changes
  useEffect(() => {
    if (!selectedHook || !hooks.some((h) => h.id === selectedHook.id)) {
      onSelectHook(hooks[0]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedProduct.id]);

  const liveCameraRef = useRef<HTMLVideoElement | null>(null);
  const previewVideoRef = useRef<HTMLVideoElement | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const recognitionRef = useRef<any>(null);
  const liveTranscriptRef = useRef<string>('');

  const stopCameraStream = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore
      }
      recognitionRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
    setShowCamera(false);
    setIsRecording(false);
    setRecordingSeconds(0);
  }, []);

  useEffect(() => {
    return () => {
      stopCameraStream();
    };
  }, [stopCameraStream]);

  // Smoothly auto-scroll the Eye-Level Teleprompter beside the camera lens while recording
  useEffect(() => {
    const el = prompterScrollRef.current;
    if (!showCamera || !showEyeLevelPrompter || !el) return;

    if (!isRecording) {
      el.scrollTop = 0;
      return;
    }

    const interval = setInterval(() => {
      if (el.scrollTop + el.clientHeight < el.scrollHeight) {
        el.scrollTop += 1;
      }
    }, 55);

    return () => clearInterval(interval);
  }, [showCamera, showEyeLevelPrompter, isRecording]);

  const startCamera = async () => {
    setCameraError(null);
    stopCameraStream();
    setShowCamera(true);

    try {
      const constraints: MediaStreamConstraints = {
        video: {
          width: { ideal: 720 },
          height: { ideal: 1280 },
          aspectRatio: { ideal: 9 / 16 },
          facingMode: 'user',
        },
        audio: true,
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      mediaStreamRef.current = stream;

      if (liveCameraRef.current) {
        liveCameraRef.current.srcObject = stream;
        liveCameraRef.current.play();
      }
    } catch (err: any) {
      console.error('Camera access error:', err);
      setCameraError(
        'Camera access denied. Please allow camera permissions or choose from gallery.'
      );
    }
  };

  const startRecording = () => {
    if (!mediaStreamRef.current) return;
    recordedChunksRef.current = [];
    const mimeTypes = ['video/webm;codecs=vp8', 'video/webm', 'video/mp4'];
    const mimeType = mimeTypes.find((t) => MediaRecorder.isTypeSupported(t)) || 'video/webm';

    try {
      const recorder = new MediaRecorder(mediaStreamRef.current, { mimeType });
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          recordedChunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        if (recognitionRef.current) {
          try {
            recognitionRef.current.stop();
          } catch {
            // Ignore
          }
          recognitionRef.current = null;
        }
        const blob = new Blob(recordedChunksRef.current, { type: mimeType });
        const url = URL.createObjectURL(blob);
        const recordedMedia: MediaItem = {
          id: 'recorded-' + Date.now(),
          type: 'video',
          sourceType: 'camera',
          url,
          blob,
          name: 'Camera_Clip.mp4',
          duration: recordingSeconds,
          transcript: liveTranscriptRef.current.trim() || undefined,
        };
        onMediaSelected(recordedMedia);
        stopCameraStream();
      };

      recorder.start(100);
      setIsRecording(true);
      setRecordingSeconds(0);
      setLiveTranscript('');
      liveTranscriptRef.current = '';

      // Start Web Speech API auto-transcription if supported
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRec) {
        try {
          const rec = new SpeechRec();
          rec.continuous = true;
          rec.interimResults = true;
          rec.lang = 'en-US';
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          rec.onresult = (event: any) => {
            let text = '';
            for (let i = 0; i < event.results.length; i++) {
              text += event.results[i][0].transcript + ' ';
            }
            const cleaned = text.trim();
            liveTranscriptRef.current = cleaned;
            setLiveTranscript(cleaned);
          };
          rec.start();
          recognitionRef.current = rec;
        } catch {
          // Fallback silently to hook script
        }
      }

      timerIntervalRef.current = setInterval(() => {
        setRecordingSeconds((prev) => prev + 1);
      }, 1000);
    } catch (err) {
      console.error('Recording error:', err);
      setCameraError('Could not start recording. Please upload a video file instead.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const isVideo = file.type.startsWith('video/');
    const isImage = file.type.startsWith('image/');
    if (!isVideo && !isImage) {
      alert('Please select a valid video (MP4/MOV/WebM) or image (JPG/PNG) file.');
      return;
    }

    const url = URL.createObjectURL(file);
    const media: MediaItem = {
      id: 'upload-' + Date.now(),
      type: isVideo ? 'video' : 'image',
      sourceType: 'upload',
      url,
      blob: file,
      name: file.name,
      fileSize: (file.size / (1024 * 1024)).toFixed(1) + ' MB',
    };
    onMediaSelected(media);
    e.target.value = '';
  };

  const togglePlay = () => {
    if (!previewVideoRef.current) return;
    if (isPlaying) {
      previewVideoRef.current.pause();
      setIsPlaying(false);
    } else {
      previewVideoRef.current.play();
      setIsPlaying(true);
    }
  };

  const handleSubBack = () => {
    if (showCamera) {
      stopCameraStream();
      return;
    }
    if (subStep === 1 && showGalleryPicker && !selectedMedia) {
      setShowGalleryPicker(false);
      return;
    }
    if (subStep === 3) {
      if (hookStage === 'position-hook') {
        setHookStage('select-hook');
      } else {
        setSubStep(2);
        setSkuPickerStage('overlay-preview');
      }
    } else if (subStep === 2) {
      if (skuPickerStage === 'overlay-preview') {
        setSkuPickerStage('variant-images');
      } else if (skuPickerStage === 'variant-images') {
        setSkuPickerStage('product-list');
      } else {
        setSubStep(1);
      }
    } else if (onGoHome) {
      onGoHome();
    }
  };

  // Helper to render teleprompter script with highlighted spec phrase
  const renderHighlightedScript = (hook: SearchIntentHook) => {
    if (!hook.highlightPhrase || !hook.script.includes(hook.highlightPhrase)) {
      return `"${hook.script}"`;
    }
    const parts = hook.script.split(hook.highlightPhrase);
    return (
      <>
        &ldquo;{parts[0]}
        <span className="text-[#FF4800] font-black">{hook.highlightPhrase}</span>
        {parts.slice(1).join(hook.highlightPhrase)}&rdquo;
      </>
    );
  };

  return (
    <div className="h-full flex flex-col bg-[#F8FAFC] overflow-hidden select-none">
      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="video/*,image/*"
        onChange={handleFileUpload}
        className="hidden"
      />

      {/* Top 3-Step Pill Bar + Sub-Step Bar */}
      <div className="shrink-0 bg-white border-b border-slate-200 px-3 pt-2 pb-2 space-y-2">
        <div className="grid grid-cols-3 gap-1.5">
          <div className="py-1.5 px-2 rounded-xl bg-[#FF4800] text-white text-[11px] font-black text-center shadow-sm shadow-orange-500/20">
            Step 1: Create
          </div>
          <div className="py-1.5 px-2 rounded-xl bg-slate-100 text-slate-400 text-[11px] font-bold text-center border border-slate-200/70">
            Step 2: Package
          </div>
          <div className="py-1.5 px-2 rounded-xl bg-slate-100 text-slate-400 text-[11px] font-bold text-center border border-slate-200/70">
            Step 3: Post
          </div>
        </div>

        {/* Step 1 Sub-Step Progress Bar */}
        <div className="grid grid-cols-3 gap-1.5 pt-0.5">
          {[
            {
              step: 1 as const,
              label: 'Upload Video',
              fill: subStep > 1 ? '100%' : subStep === 1 ? (selectedMedia ? '100%' : '50%') : '0%',
            },
            {
              step: 2 as const,
              label: 'Product Image',
              fill:
                subStep > 2
                  ? '100%'
                  : subStep === 2
                    ? skuPickerStage === 'product-list'
                      ? '33%'
                      : skuPickerStage === 'variant-images'
                        ? '66%'
                        : '100%'
                    : '0%',
            },
            {
              step: 3 as const,
              label: 'Hook',
              fill: subStep === 3 ? (hookStage === 'select-hook' ? '50%' : '100%') : '0%',
            },
          ].map((item) => {
            const isDone = subStep > item.step;
            const isActive = subStep === item.step;
            return (
              <button
                key={item.step}
                type="button"
                disabled={item.step > subStep}
                onClick={() => {
                  if (item.step < subStep) {
                    if (item.step === 1) {
                      setSubStep(1);
                    } else if (item.step === 2) {
                      setSubStep(2);
                      setSkuPickerStage('overlay-preview');
                    }
                  }
                }}
                className={`text-left space-y-1 ${item.step < subStep ? 'cursor-pointer' : 'cursor-default'}`}
              >
                <div className="flex items-center justify-between gap-1 px-0.5">
                  <span
                    className={`text-[9px] truncate ${
                      isActive
                        ? 'font-black text-[#FF4800]'
                        : isDone
                          ? 'font-bold text-slate-700'
                          : 'font-semibold text-slate-400'
                    }`}
                  >
                    {isDone ? '✓ ' : `${item.step}. `}
                    {item.label}
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div
                    style={{ width: item.fill }}
                    className={`h-full rounded-full transition-all duration-300 ${
                      isDone || isActive ? 'bg-[#FF4800]' : 'bg-transparent'
                    }`}
                  />
                </div>
              </button>
            );
          })}
        </div>

      </div>

      {/* ================================================================= */}
      {/* SUB-STEP 1.2A: WHITE-THEME PRODUCT LIST                           */}
      {/* ================================================================= */}
      {subStep === 2 && skuPickerStage === 'product-list' && (
        <div className="flex-1 min-h-0 flex flex-col justify-between overflow-hidden bg-[#F8FAFC]">
          <div className="flex-1 min-h-0 overflow-y-auto scrollbar-none p-3.5 space-y-3">
            {/* Title + Selected Count */}
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex items-center space-x-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#FF4800]" />
                  <span className="text-[10px] font-black uppercase tracking-wider text-[#FF4800]">
                    GUIDED WORKFLOW • STEP 1
                  </span>
                </div>
                <h1 className="text-xl font-black text-slate-900 tracking-tight leading-tight mt-0.5">
                  Select Product SKU
                </h1>
                <p className="text-[11px] font-semibold text-slate-500">
                  {filteredProducts.length} of {ALLMAX_PRODUCTS.length} Items
                </p>
              </div>

              <div className="shrink-0 inline-flex items-center space-x-1.5 px-2.5 py-1.5 rounded-xl bg-white border border-slate-200 shadow-sm">
                <span className="text-[11px] font-bold text-slate-600">Selected</span>
                <span className="w-5 h-5 rounded-full bg-[#FF4800] text-white text-[10px] font-black flex items-center justify-center">
                  {pickedProductId ? 1 : 0}
                </span>
              </div>
            </div>

            {/* Search Input */}
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={productSearchQuery}
                onChange={(e) => setProductSearchQuery(e.target.value)}
                placeholder="Search Allmax SKU (e.g., ACUTS, Allwhey)..."
                className="w-full pl-9 pr-3 py-2.5 rounded-2xl bg-white border border-slate-200 text-xs font-semibold text-slate-900 placeholder:text-slate-400 shadow-sm focus:outline-none focus:border-[#FF4800]"
              />
            </div>

            {/* Category Filter Pills */}
            <div className="flex items-center space-x-1.5 overflow-x-auto scrollbar-none pb-0.5">
              {productCategories.map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`shrink-0 px-3 py-1.5 rounded-full text-[11px] font-black border transition-all active:scale-95 ${
                      active
                        ? 'bg-[#FF4800] text-white border-[#FF4800] shadow-sm shadow-orange-500/25'
                        : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            {/* White-Theme Product List Cards */}
            <div className="space-y-2 pb-1">
              {filteredProducts.length === 0 ? (
                <div className="rounded-2xl bg-white border border-dashed border-slate-300 p-6 text-center text-xs font-bold text-slate-500">
                  No matching products found.
                </div>
              ) : (
                filteredProducts.map((product) => {
                  const isPicked = pickedProductId === product.id;
                  return (
                    <button
                      key={product.id}
                      type="button"
                      onClick={() => {
                        setPickedProductId(product.id);
                        handleProductChange(product.id);
                        setShowFilters(false);
                        setSkuPickerStage('variant-images');
                      }}
                      className={`w-full text-left rounded-2xl p-3 transition-all active:translate-y-[1px] active:scale-[0.99] border-2 border-b-[3px] flex items-center justify-between gap-2.5 ${
                        isPicked
                          ? 'bg-gradient-to-r from-orange-50 via-white to-orange-50/40 border-[#FF4800] border-b-[#E63E00] shadow-md shadow-orange-500/15'
                          : 'bg-white border-slate-200 border-b-slate-300 hover:border-[#FF4800]/60 hover:bg-orange-50/20 shadow-sm hover:shadow-md'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <div className="w-14 h-14 rounded-xl bg-[#F8FAFC] border border-slate-200/90 flex items-center justify-center shrink-0 p-1.5 shadow-inner">
                          {product.svgGraphic ? (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img
                              src={product.svgGraphic}
                              alt={product.shortName || product.name}
                              className="h-full w-auto object-contain"
                            />
                          ) : (
                            <span className="text-[10px] font-black text-slate-400">SKU</span>
                          )}
                        </div>

                        <div className="min-w-0 flex-1 space-y-1.5">
                          <h3 className="text-[13px] sm:text-sm font-black text-slate-900 leading-snug break-words">
                            {product.shortName || product.name}
                          </h3>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="px-2 py-0.5 rounded-md bg-orange-50 border border-orange-200 text-[9px] font-black text-[#FF4800]">
                              {product.category}
                            </span>
                            {product.specs[0] && (
                              <span className="text-[10px] font-bold text-slate-600">
                                {product.specs[0].label}: {product.specs[0].value}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <span
                        className={`px-2.5 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-wider shrink-0 flex items-center gap-1 transition-colors ${
                          isPicked
                            ? 'bg-[#FF4800] text-white shadow-sm shadow-orange-500/25'
                            : 'bg-slate-100 border border-slate-200 text-slate-700'
                        }`}
                      >
                        {isPicked ? (
                          <>
                            <span>Selected</span>
                            <Check className="w-3 h-3 stroke-[3]" />
                          </>
                        ) : (
                          <span>Select →</span>
                        )}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Bottom Docked Back + Confirm Selection Bar */}
          <div className="shrink-0 p-3 bg-white border-t border-slate-200 safe-bottom flex items-center gap-2">
            <button
              type="button"
              onClick={handleSubBack}
              className="h-11 px-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-[11px] font-black uppercase tracking-wider text-slate-700 active:scale-95 transition-all flex items-center justify-center gap-1 shrink-0 whitespace-nowrap"
            >
              <ChevronLeft className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>Back</span>
            </button>
            <button
              type="button"
              onClick={() => {
                const targetId = pickedProductId || filteredProducts[0]?.id || selectedProduct.id;
                setPickedProductId(targetId);
                handleProductChange(targetId);
                setShowFilters(false);
                setSkuPickerStage('variant-images');
              }}
              className="flex-1 min-w-0 h-11 px-3 rounded-xl bg-[#FF4800] hover:bg-[#E63E00] text-white font-black text-[11px] uppercase tracking-wider shadow-lg shadow-orange-500/25 transition-all active:scale-95 flex items-center justify-center gap-1.5 whitespace-nowrap"
            >
              <span>Confirm ({pickedProductId ? 1 : 0})</span>
              <span className="text-sm font-bold">→</span>
            </button>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* SUB-STEP 1.2B: COUNTRY -> SIZE -> FLAVORS + MULTI-FLAVOR IMAGES   */}
      {/* ================================================================= */}
      {subStep === 2 && skuPickerStage === 'variant-images' && (
        <div className="flex-1 min-h-0 flex flex-col justify-between overflow-hidden">
          <div className="flex-1 min-h-0 overflow-y-auto scrollbar-none p-3 space-y-2.5">
            {/* Compact Header + Filter Toggle */}
            <div className="flex items-center justify-between gap-2 px-0.5">
              <div>
                <h2 className="text-xs font-black uppercase tracking-wider text-slate-900">
                  {selectedProduct.name} Images ({matchingVariants.length})
                </h2>
                <p className="text-[10px] font-semibold text-slate-500">
                  Tap an image to select
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowFilters((prev) => !prev)}
                className={`px-3 py-1.5 rounded-xl text-[11px] font-black border flex items-center space-x-1.5 transition-all active:scale-95 ${
                  showFilters || selectedSizes.length + selectedFlavors.length > 0
                    ? 'bg-[#FF4800] text-white border-[#FF4800] shadow-sm'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 shadow-sm'
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Filter</span>
                {selectedSizes.length + selectedFlavors.length > 0 && (
                  <span className="px-1.5 rounded-full bg-white/20 text-[10px]">
                    {selectedSizes.length + selectedFlavors.length}
                  </span>
                )}
              </button>
            </div>

            {/* Collapsible Filter Panel (Country, Size, Flavors) */}
            {showFilters && (
              <div className="space-y-2.5">
            {/* 2. SELECT COUNTRY (Radio-style per selected product) */}
            {availableCountries.length > 0 && (
              <div className="rounded-2xl bg-white border border-slate-200 p-2.5 shadow-sm space-y-1.5">
                <div className="flex items-center space-x-2">
                  <span className="w-5 h-5 rounded-md bg-[#FF4800] text-white text-[11px] font-black flex items-center justify-center shrink-0">
                    2
                  </span>
                  <span className="text-[11px] font-black uppercase tracking-wider text-slate-900">
                    Select Country
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {availableCountries.map((country) => {
                    const active = selectedCountry === country;
                    return (
                      <button
                        key={country}
                        type="button"
                        onClick={() => handleCountryChange(country)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-black border flex items-center space-x-1.5 transition-all active:scale-95 ${
                          active
                            ? 'bg-[#FF4800] text-white border-[#FF4800] shadow-sm'
                            : 'bg-[#F8FAFC] text-slate-700 border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <span
                          className={`w-2.5 h-2.5 rounded-full border ${
                            active ? 'bg-white border-white' : 'border-slate-400'
                          }`}
                        />
                        <span>{country}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 3. SELECT SIZE (Multi-select filter per product + country) */}
            {availableSizes.length > 0 && (
              <div className="rounded-2xl bg-white border border-slate-200 p-2.5 shadow-sm space-y-1.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span className="w-5 h-5 rounded-md bg-[#FF4800] text-white text-[11px] font-black flex items-center justify-center shrink-0">
                      3
                    </span>
                    <span className="text-[11px] font-black uppercase tracking-wider text-slate-900">
                      Select Size
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-[10px] font-bold text-slate-400">
                      {selectedSizes.length}/{availableSizes.length}
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedSizes([])}
                      className="text-[10px] font-black text-[#FF4800] hover:underline"
                    >
                      Clear All
                    </button>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {availableSizes.map((size) => {
                    const checked = selectedSizes.includes(size);
                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => toggleSizeFilter(size)}
                        className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold border flex items-center space-x-1.5 transition-all active:scale-95 ${
                          checked
                            ? 'bg-orange-50 text-[#FF4800] border-[#FF4800]/60'
                            : 'bg-[#F8FAFC] text-slate-500 border-slate-200'
                        }`}
                      >
                        <span
                          className={`w-3.5 h-3.5 rounded flex items-center justify-center border ${
                            checked
                              ? 'bg-[#FF4800] border-[#FF4800] text-white'
                              : 'bg-white border-slate-300'
                          }`}
                        >
                          {checked && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                        </span>
                        <span>{size}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 4. CHOOSE FLAVORS (Multi-select filter per product + country + sizes) */}
            {availableFlavors.length > 0 && (
              <div className="rounded-2xl bg-white border border-slate-200 p-2.5 shadow-sm space-y-1.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span className="w-5 h-5 rounded-md bg-[#FF4800] text-white text-[11px] font-black flex items-center justify-center shrink-0">
                      4
                    </span>
                    <span className="text-[11px] font-black uppercase tracking-wider text-slate-900">
                      Choose Flavors
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedFlavors([])}
                    className="text-[10px] font-black text-[#FF4800] hover:underline"
                  >
                    Clear All
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {availableFlavors.map((flavor) => {
                    const checked = selectedFlavors.includes(flavor);
                    return (
                      <button
                        key={flavor}
                        type="button"
                        onClick={() => toggleFlavorFilter(flavor)}
                        className={`px-2 py-1 rounded-lg text-[10px] font-bold border flex items-center space-x-1 transition-all active:scale-95 ${
                          checked
                            ? 'bg-orange-50 text-[#FF4800] border-[#FF4800]/50'
                            : 'bg-[#F8FAFC] text-slate-500 border-slate-200'
                        }`}
                      >
                        <span
                          className={`w-3 h-3 rounded-sm flex items-center justify-center border ${
                            checked
                              ? 'bg-[#FF4800] border-[#FF4800] text-white'
                              : 'bg-white border-slate-300'
                          }`}
                        >
                          {checked && <Check className="w-2 h-2 stroke-[3]" />}
                        </span>
                        <span>{flavor}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
              </div>
            )}

            {/* Matching Available Product Images Grid */}
            <div className="space-y-1.5 pt-0.5 pb-1">
              <div className="flex items-center justify-between px-0.5">
                <span className="text-[11px] font-black uppercase tracking-wider text-slate-700">
                  Available Product Images ({matchingVariants.length})
                </span>
                <span className="text-[10px] font-bold text-slate-400">Tap to select</span>
              </div>

              {matchingVariants.length === 0 ? (
                <div className="rounded-2xl bg-white border border-dashed border-slate-300 p-4 text-center text-xs font-bold text-slate-500">
                  Select at least one size or flavor above to view available images.
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  {matchingVariants.map((item) => {
                    const isPicked =
                      selectedProduct.id === item.productId &&
                      selectedProduct.selectedCountry === item.country &&
                      selectedProduct.selectedSize === item.size &&
                      selectedProduct.selectedFlavor === item.flavor;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => selectVariantCard(item)}
                        className={`text-left rounded-2xl p-2.5 transition-all active:scale-[0.98] border-2 flex flex-col justify-between ${
                          isPicked
                            ? 'bg-orange-50/70 border-[#FF4800] shadow-md shadow-orange-500/10'
                            : 'bg-white border-slate-200 hover:border-slate-300 shadow-sm'
                        }`}
                      >
                        <div className="flex items-center justify-between w-full">
                          <span className="px-1.5 py-0.5 rounded bg-slate-100 border border-slate-200 text-[8px] font-black text-slate-700 uppercase">
                            {item.country} • {item.size}
                          </span>
                          <span
                            className={`w-4 h-4 rounded-full flex items-center justify-center border ${
                              isPicked
                                ? 'bg-[#FF4800] border-[#FF4800] text-white'
                                : 'bg-white border-slate-300'
                            }`}
                          >
                            {isPicked && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                          </span>
                        </div>

                        <div className="my-2 flex items-center justify-center h-20">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={item.image}
                            alt={`${selectedProduct.name} ${item.flavor}`}
                            className="h-full w-auto object-contain drop-shadow"
                          />
                        </div>

                        <div>
                          <p className="text-[11px] font-black text-slate-900 uppercase truncate">
                            {selectedProduct.name}
                          </p>
                          <p className="text-[10px] font-bold text-[#FF4800] truncate">
                            {item.flavor}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Bottom Docked CTA */}
          <div className="shrink-0 p-3 bg-white border-t border-slate-200 safe-bottom flex items-center gap-2">
            <button
              type="button"
              onClick={handleSubBack}
              className="h-11 px-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-[11px] font-black uppercase tracking-wider text-slate-700 active:scale-95 transition-all flex items-center justify-center gap-1 shrink-0 whitespace-nowrap"
            >
              <ChevronLeft className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>Back</span>
            </button>
            <button
              onClick={() => {
                onSelectProduct({
                  ...selectedProduct,
                  overlayX,
                  overlayY,
                  overlayScale,
                });
                setSkuPickerStage('overlay-preview');
              }}
              className="flex-1 min-w-0 h-11 px-3 rounded-xl bg-[#FF4800] hover:bg-[#E63E00] text-white font-black text-[11px] uppercase tracking-wider shadow-lg shadow-orange-500/25 transition-all active:scale-95 flex items-center justify-center gap-1.5 whitespace-nowrap"
            >
              <span>NEXT: POSITION ON VIDEO</span>
              <span className="text-sm font-bold">→</span>
            </button>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* SUB-STEP 1.2C: VIDEO + PRODUCT OVERLAY PREVIEW (DRAG & CORNERS)   */}
      {/* ================================================================= */}
      {subStep === 2 && skuPickerStage === 'overlay-preview' && (
        <div className="flex-1 min-h-0 flex flex-col justify-between overflow-hidden bg-[#F8FAFC]">
          <div className="flex-1 min-h-0 flex flex-col items-center justify-between p-3 gap-2.5 overflow-y-auto scrollbar-none">
            {/* Live 9:16 Video Preview with Direct Finger-Draggable Product */}
            <div className="flex-1 min-h-0 w-full flex items-center justify-center">
              <div
                ref={overlayPreviewRef}
                onPointerMove={(e) => {
                  if (!isDraggingOverlay || !overlayPreviewRef.current) return;
                  const rect = overlayPreviewRef.current.getBoundingClientRect();
                  const minX = Math.max(6, overlayScale * 22.5 + 2);
                  const minY = Math.max(5, overlayScale * 12.66 + 1.5);
                  const nx = Math.max(minX, Math.min(100 - minX, ((e.clientX - rect.left) / rect.width) * 100));
                  const ny = Math.max(minY, Math.min(100 - minY, ((e.clientY - rect.top) / rect.height) * 100));
                  setActiveCorner(null);
                  setOverlayX(+nx.toFixed(1));
                  setOverlayY(+ny.toFixed(1));
                }}
                onPointerUp={() => {
                  if (!isDraggingOverlay) return;
                  setIsDraggingOverlay(false);
                  onSelectProduct({ ...selectedProduct, overlayX, overlayY, overlayScale });
                }}
                onPointerCancel={() => setIsDraggingOverlay(false)}
                className="relative h-full aspect-[9/16] max-h-[48vh] w-auto max-w-full bg-black rounded-3xl overflow-hidden shadow-xl border-2 border-slate-200 touch-none"
              >
                {selectedMedia?.type === 'video' ? (
                  <video
                    key={selectedMedia.url}
                    src={selectedMedia.url}
                    autoPlay
                    loop
                    muted
                    playsInline
                    className="w-full h-full object-cover pointer-events-none"
                  />
                ) : selectedMedia?.url ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={selectedMedia.url}
                    alt="Video preview"
                    className="w-full h-full object-cover pointer-events-none"
                  />
                ) : null}

                {/* Subtle Drag Hint Pill */}
                <div className="pointer-events-none absolute top-2.5 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full bg-black/65 backdrop-blur-sm border border-white/15 text-[9px] font-bold text-white whitespace-nowrap">
                  Drag product with finger to move
                </div>

                {/* Direct Finger-Draggable Product Tub Overlay */}
                {selectedProduct.svgGraphic && (
                  <div
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      overlayPreviewRef.current?.setPointerCapture(e.pointerId);
                      setIsDraggingOverlay(true);
                    }}
                    style={{
                      left: `${overlayX}%`,
                      top: `${overlayY}%`,
                      width: `${overlayScale * 45}%`,
                      transform: 'translate(-50%, -50%)',
                    }}
                    className={`absolute z-20 select-none touch-none cursor-grab active:cursor-grabbing transition-shadow ${
                      isDraggingOverlay ? 'ring-2 ring-[#FF4800] rounded-2xl' : ''
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={selectedProduct.svgGraphic}
                      alt={selectedProduct.name}
                      draggable={false}
                      className="w-full h-auto object-contain drop-shadow-[0_12px_22px_rgba(0,0,0,0.65)] pointer-events-none"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* All Corner Position Presets + Size Adjust + Reset */}
            <div className="w-full rounded-2xl bg-white border border-slate-200 p-2.5 shadow-sm space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black uppercase tracking-wider text-slate-700">
                  Corner Position
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const defScale = 0.5;
                    const { x: defX, y: defY } = getCornerPosition('Bot-L', defScale);
                    setActiveCorner('Bot-L');
                    setOverlayX(defX);
                    setOverlayY(defY);
                    setOverlayScale(defScale);
                    onSelectProduct({
                      ...selectedProduct,
                      overlayX: defX,
                      overlayY: defY,
                      overlayScale: defScale,
                    });
                  }}
                  className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-200 text-[10px] font-black text-slate-700 active:scale-95 transition-all"
                  title="Reset to default position and size"
                >
                  <RefreshCw className="w-3 h-3 text-[#FF4800]" />
                  <span>Reset</span>
                </button>
              </div>

              <div className="grid grid-cols-5 gap-1.5">
                {(['Top-L', 'Top-R', 'Center', 'Bot-L', 'Bot-R'] as const).map((corner) => {
                  const pos = getCornerPosition(corner, overlayScale);
                  const active =
                    activeCorner === corner ||
                    (Math.abs(overlayX - pos.x) < 4 && Math.abs(overlayY - pos.y) < 4);
                  return (
                    <button
                      key={corner}
                      type="button"
                      onClick={() => {
                        setActiveCorner(corner);
                        setOverlayX(pos.x);
                        setOverlayY(pos.y);
                        onSelectProduct({
                          ...selectedProduct,
                          overlayX: pos.x,
                          overlayY: pos.y,
                          overlayScale,
                        });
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

              {/* Product Size Adjust Row */}
              <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-100">
                <span className="text-[10px] font-black uppercase tracking-wider text-slate-700 shrink-0">
                  Product Size
                </span>
                <div className="flex items-center space-x-2 flex-1 justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      const nextScale = Math.max(0.3, +(overlayScale - 0.05).toFixed(2));
                      const nextPos = activeCorner
                        ? getCornerPosition(activeCorner, nextScale)
                        : { x: overlayX, y: overlayY };
                      setOverlayScale(nextScale);
                      setOverlayX(nextPos.x);
                      setOverlayY(nextPos.y);
                      onSelectProduct({
                        ...selectedProduct,
                        overlayX: nextPos.x,
                        overlayY: nextPos.y,
                        overlayScale: nextScale,
                      });
                    }}
                    className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-black flex items-center justify-center shrink-0 active:scale-95"
                    title="Decrease Product Size"
                  >
                    -
                  </button>
                  <input
                    type="range"
                    min={0.3}
                    max={0.85}
                    step={0.02}
                    value={overlayScale}
                    onChange={(e) => {
                      const nextScale = +parseFloat(e.target.value).toFixed(2);
                      const nextPos = activeCorner
                        ? getCornerPosition(activeCorner, nextScale)
                        : { x: overlayX, y: overlayY };
                      setOverlayScale(nextScale);
                      setOverlayX(nextPos.x);
                      setOverlayY(nextPos.y);
                      onSelectProduct({
                        ...selectedProduct,
                        overlayX: nextPos.x,
                        overlayY: nextPos.y,
                        overlayScale: nextScale,
                      });
                    }}
                    className="w-full max-w-[110px] accent-[#FF4800] cursor-pointer"
                    aria-label="Product Size"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const nextScale = Math.min(0.85, +(overlayScale + 0.05).toFixed(2));
                      const nextPos = activeCorner
                        ? getCornerPosition(activeCorner, nextScale)
                        : { x: overlayX, y: overlayY };
                      setOverlayScale(nextScale);
                      setOverlayX(nextPos.x);
                      setOverlayY(nextPos.y);
                      onSelectProduct({
                        ...selectedProduct,
                        overlayX: nextPos.x,
                        overlayY: nextPos.y,
                        overlayScale: nextScale,
                      });
                    }}
                    className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-black flex items-center justify-center shrink-0 active:scale-95"
                    title="Increase Product Size"
                  >
                    +
                  </button>
                  <span className="text-[10px] font-mono font-bold text-slate-600 w-8 text-right shrink-0">
                    {Math.round(overlayScale * 100)}%
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Docked CTA */}
          <div className="shrink-0 p-3 bg-white border-t border-slate-200 safe-bottom flex items-center gap-2">
            <button
              type="button"
              onClick={handleSubBack}
              className="h-11 px-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-[11px] font-black uppercase tracking-wider text-slate-700 active:scale-95 transition-all flex items-center justify-center gap-1 shrink-0 whitespace-nowrap"
            >
              <ChevronLeft className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>Back</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onSelectProduct({ ...selectedProduct, overlayX, overlayY, overlayScale });
                setSubStep(3);
              }}
              className="flex-1 min-w-0 h-11 px-3 rounded-xl bg-[#FF4800] hover:bg-[#E63E00] text-white font-black text-[11px] uppercase tracking-wider shadow-lg shadow-orange-500/25 transition-all active:scale-95 flex items-center justify-center gap-1.5 whitespace-nowrap"
            >
              <span>NEXT: SELECT SEARCH HOOK</span>
              <span className="text-sm font-bold">→</span>
            </button>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* SUB-STEP 1.3A: SELECT SEARCH-INTENT HOOK                          */}
      {/* ================================================================= */}
      {subStep === 3 && hookStage === 'select-hook' && (
        <div className="flex-1 min-h-0 flex flex-col justify-between overflow-hidden bg-[#F8FAFC]">
          <div className="flex-1 min-h-0 overflow-y-auto scrollbar-none p-3.5 space-y-3">
            <div className="space-y-1">
              <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full bg-sky-50 border border-sky-200 text-[10px] font-bold text-sky-700">
                <TrendingUp className="w-3 h-3" />
                <span>AI Search &amp; GEO Signal</span>
              </span>
              <h1 className="text-lg font-black text-slate-900 tracking-tight leading-snug">
                Select Search-Intent Hook
              </h1>
              <p className="text-xs text-slate-500 leading-snug">
                Compliance-checked hooks for{' '}
                <strong className="text-slate-800">{selectedProduct.shortName}</strong>
              </p>
            </div>

            <div className="space-y-2.5 pb-2">
              {hooks.map((hook) => {
                const isSelected = activeHook.id === hook.id;
                return (
                  <button
                    key={hook.id}
                    type="button"
                    onClick={() => onSelectHook(hook)}
                    className={`w-full text-left rounded-2xl p-3.5 transition-all active:scale-[0.99] border-2 space-y-2.5 ${
                      isSelected
                        ? 'bg-white border-[#FF4800] shadow-md shadow-orange-500/10'
                        : 'bg-white border-slate-200 hover:border-slate-300 shadow-sm'
                    }`}
                  >
                    {/* Header Row: Radio + Hook Title + Selected Badge */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start space-x-2 min-w-0">
                        <span
                          className={`mt-0.5 w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                            isSelected
                              ? 'bg-[#FF4800] border-[#FF4800] text-white'
                              : 'bg-white border-slate-300'
                          }`}
                        >
                          {isSelected && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                        </span>
                        <h3 className="text-xs sm:text-sm font-black text-slate-900 tracking-tight leading-snug">
                          {hook.title}
                        </h3>
                      </div>

                      {isSelected && (
                        <span className="shrink-0 px-2 py-0.5 rounded-full bg-orange-50 border border-[#FF4800]/30 text-[#FF4800] text-[9px] font-black uppercase tracking-wider">
                          Selected
                        </span>
                      )}
                    </div>

                    {/* Full Search Query */}
                    <div className="flex items-start gap-1.5 text-[11px] font-semibold text-sky-700 leading-snug bg-sky-50/70 border border-sky-100 rounded-xl px-2.5 py-1.5">
                      <Search className="w-3 h-3 shrink-0 mt-0.5 text-sky-600" />
                      <span>&ldquo;{hook.query}&rdquo;</span>
                    </div>

                    {/* Clean Left-Accented Script Quote */}
                    <div className="border-l-2 border-[#FF4800]/60 pl-3 py-0.5 text-xs text-slate-600 leading-relaxed font-medium">
                      {renderHighlightedScript(hook)}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Bottom Docked CTA */}
          <div className="shrink-0 p-3 bg-white border-t border-slate-200 safe-bottom flex items-center gap-2">
            <button
              type="button"
              onClick={handleSubBack}
              className="h-11 px-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-[11px] font-black uppercase tracking-wider text-slate-700 active:scale-95 transition-all flex items-center justify-center gap-1 shrink-0 whitespace-nowrap"
            >
              <ChevronLeft className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>Back</span>
            </button>
            <button
              type="button"
              onClick={() => setHookStage('position-hook')}
              className="flex-1 min-w-0 h-11 px-3 rounded-xl bg-[#FF4800] hover:bg-[#E63E00] text-white font-black text-[11px] uppercase tracking-wider shadow-lg shadow-orange-500/25 transition-all active:scale-95 flex items-center justify-center gap-1.5 whitespace-nowrap"
            >
              <span>NEXT: POSITION IN PREVIEW</span>
              <span className="text-sm font-bold">→</span>
            </button>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* SUB-STEP 1.3B: POSITION HOOK IN PREVIEW (WITH PRODUCT OVERLAY)    */}
      {/* ================================================================= */}
      {subStep === 3 && hookStage === 'position-hook' && (
        <div className="flex-1 min-h-0 flex flex-col justify-between overflow-hidden bg-[#F8FAFC]">
          <div className="flex-1 min-h-0 flex flex-col items-center justify-between p-3 gap-2.5 overflow-y-auto scrollbar-none">
            {/* Live 9:16 Video Preview with Selected Product (at its position & size) + Draggable Hook */}
            <div className="flex-1 min-h-0 w-full flex items-center justify-center">
              <div
                ref={hookPreviewRef}
                onPointerMove={(e) => {
                  if (!isDraggingHook || !hookPreviewRef.current) return;
                  const rect = hookPreviewRef.current.getBoundingClientRect();
                  const minY = Math.max(4, 2.8 * hookScale + 1.5);
                  const nx = Math.max(20, Math.min(80, ((e.clientX - rect.left) / rect.width) * 100));
                  const ny = Math.max(minY, Math.min(100 - minY, ((e.clientY - rect.top) / rect.height) * 100));
                  setActiveHookPreset(null);
                  setHookX(+nx.toFixed(1));
                  setHookY(+ny.toFixed(1));
                }}
                onPointerUp={() => setIsDraggingHook(false)}
                onPointerCancel={() => setIsDraggingHook(false)}
                className="relative h-full aspect-[9/16] max-h-[48vh] w-auto max-w-full bg-black rounded-3xl overflow-hidden shadow-xl border-2 border-slate-200 touch-none"
              >
                {selectedMedia?.type === 'video' ? (
                  <video
                    key={selectedMedia.url}
                    src={selectedMedia.url}
                    autoPlay
                    loop
                    muted
                    playsInline
                    className="w-full h-full object-cover pointer-events-none"
                  />
                ) : selectedMedia?.url ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={selectedMedia.url}
                    alt="Video preview"
                    className="w-full h-full object-cover pointer-events-none"
                  />
                ) : null}

                {/* Selected Product at Selected Position & Size */}
                {selectedProduct.svgGraphic && (
                  <div
                    style={{
                      left: `${overlayX}%`,
                      top: `${overlayY}%`,
                      width: `${overlayScale * 45}%`,
                      transform: 'translate(-50%, -50%)',
                    }}
                    className="pointer-events-none absolute z-10 select-none"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={selectedProduct.svgGraphic}
                      alt={selectedProduct.name}
                      draggable={false}
                      className="w-full h-auto object-contain drop-shadow-[0_12px_22px_rgba(0,0,0,0.65)]"
                    />
                  </div>
                )}

                {/* Draggable Hook Banner Overlay */}
                {(() => {
                  const hookLayout = computeHookBoxLayout({
                    hookX,
                    hookY,
                    hookScale,
                    productX: overlayX,
                    productY: overlayY,
                    productScale: overlayScale,
                    hasProduct: Boolean(selectedProduct.svgGraphic),
                  });
                  return (
                    <div
                      onPointerDown={(e) => {
                        e.stopPropagation();
                        hookPreviewRef.current?.setPointerCapture(e.pointerId);
                        setIsDraggingHook(true);
                      }}
                      style={{
                        left: `${hookLayout.centerX}%`,
                        top: `${hookY}%`,
                        width: `${(360 * (hookLayout.widthPct / 100)).toFixed(1)}px`,
                        transform: `translate(-50%, -50%) scale(${hookPreviewWidth / 360})`,
                      }}
                      className={`absolute z-20 select-none touch-none cursor-grab active:cursor-grabbing rounded-[9px] bg-white/95 backdrop-blur-md border-b-[2.5px] border-[#FF4800] px-3 py-2 text-center shadow-xl ${
                        isDraggingHook ? 'ring-2 ring-[#FF4800]' : ''
                      }`}
                    >
                      <p className="text-[6px] font-black text-[#FF4800] uppercase tracking-[0.12em] leading-none whitespace-nowrap mb-1">
                        SEARCH-QUERY OCR BANNER
                      </p>
                      <p
                        style={{ fontSize: `${(10 * hookScale).toFixed(2)}px` }}
                        className="font-black text-slate-900 uppercase tracking-tight leading-tight break-words"
                      >
                        {activeHook.title}
                      </p>
                    </div>
                  );
                })()}
              </div>
            </div>

            {/* Hook Position Controls */}
            <div className="w-full rounded-2xl bg-white border border-slate-200 p-2.5 shadow-sm space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black uppercase tracking-wider text-slate-700">
                  Hook Position
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setActiveHookPreset('Top');
                    setHookX(50);
                    setHookScale(1);
                    setHookY(getHookPresetY('Top', 1));
                  }}
                  className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-200 text-[10px] font-black text-slate-700 active:scale-95 transition-all"
                >
                  <RefreshCw className="w-3 h-3 text-[#FF4800]" />
                  <span>Reset</span>
                </button>
              </div>

              <div className="grid grid-cols-4 gap-1.5">
                {(['Top', 'Upper-Mid', 'Center', 'Bottom'] as const).map((preset) => {
                  const presetY = getHookPresetY(preset, hookScale);
                  const active =
                    activeHookPreset === preset || Math.abs(hookY - presetY) < 4;
                  return (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => {
                        setActiveHookPreset(preset);
                        setHookX(50);
                        setHookY(presetY);
                      }}
                      className={`py-1.5 px-1 rounded-xl text-[10px] font-black border text-center transition-all active:scale-95 ${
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

              {/* Hook Size Adjust Row */}
              <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-slate-100">
                <span className="text-[10px] font-black uppercase tracking-wider text-slate-700 shrink-0">
                  Hook Size
                </span>
                <div className="flex items-center space-x-2 flex-1 justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      const nextScale = Math.max(0.65, +(hookScale - 0.05).toFixed(2));
                      setHookScale(nextScale);
                      if (activeHookPreset) setHookY(getHookPresetY(activeHookPreset, nextScale));
                    }}
                    className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-black flex items-center justify-center shrink-0 active:scale-95"
                    title="Decrease Hook Size"
                  >
                    -
                  </button>
                  <input
                    type="range"
                    min={0.65}
                    max={1.35}
                    step={0.05}
                    value={hookScale}
                    onChange={(e) => {
                      const nextScale = +parseFloat(e.target.value).toFixed(2);
                      setHookScale(nextScale);
                      if (activeHookPreset) setHookY(getHookPresetY(activeHookPreset, nextScale));
                    }}
                    className="w-full max-w-[110px] accent-[#FF4800] cursor-pointer"
                    aria-label="Hook Size"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const nextScale = Math.min(1.35, +(hookScale + 0.05).toFixed(2));
                      setHookScale(nextScale);
                      if (activeHookPreset) setHookY(getHookPresetY(activeHookPreset, nextScale));
                    }}
                    className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-black flex items-center justify-center shrink-0 active:scale-95"
                    title="Increase Hook Size"
                  >
                    +
                  </button>
                  <span className="text-[10px] font-mono font-bold text-slate-600 w-9 text-right shrink-0">
                    {Math.round(hookScale * 100)}%
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Docked CTA */}
          <div className="shrink-0 p-3 bg-white border-t border-slate-200 safe-bottom flex items-center gap-2">
            <button
              type="button"
              onClick={handleSubBack}
              className="h-11 px-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-[11px] font-black uppercase tracking-wider text-slate-700 active:scale-95 transition-all flex items-center justify-center gap-1 shrink-0 whitespace-nowrap"
            >
              <ChevronLeft className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>Back</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onSelectProduct({
                  ...selectedProduct,
                  overlayX,
                  overlayY,
                  overlayScale,
                  hookX,
                  hookY,
                  hookScale,
                });
                onProceedToStudio();
              }}
              className="flex-1 min-w-0 h-11 px-3 rounded-xl bg-[#FF4800] hover:bg-[#E63E00] text-white font-black text-[11px] uppercase tracking-wider shadow-lg shadow-orange-500/25 transition-all active:scale-95 flex items-center justify-center gap-1.5 whitespace-nowrap"
            >
              <span>NEXT: PACKAGE (STEP 2)</span>
              <span className="text-sm font-bold">→</span>
            </button>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* SUB-STEP 1.1: RECORD, UPLOAD OR DEMO CLIP                         */}
      {/* ================================================================= */}
      {subStep === 1 && (
        <>
          {showCamera ? (
            /* Live 9:16 Camera Recording with Eye-Level Teleprompter Overlay */
            <div className="flex-1 min-h-0 flex items-center justify-center p-3 overflow-hidden">
              <div className="relative h-full aspect-[9/16] max-h-[74vh] w-auto max-w-full bg-black rounded-3xl overflow-hidden shadow-2xl border border-slate-200">
                <video
                  ref={liveCameraRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover scale-x-[-1]"
                />

                {/* Eye-Level Teleprompter Floating Directly Beside Camera Lens */}
                {showEyeLevelPrompter && (
                  <div className="absolute top-2.5 left-2.5 right-2.5 z-20 rounded-2xl bg-black/75 backdrop-blur-md border border-white/15 px-3 py-2.5 shadow-lg">
                    <div
                      ref={prompterScrollRef}
                      className="max-h-[72px] overflow-y-auto scrollbar-none"
                    >
                      <p className="text-[11px] text-white leading-relaxed font-semibold text-center">
                        {renderHighlightedScript(activeHook)}
                      </p>
                    </div>
                  </div>
                )}

                {/* Clean Face & Eye Alignment Silhouette Guide (Preview Only — Not Recorded) */}
                {showEyeLevelPrompter && (
                  <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
                    <svg
                      viewBox="0 0 200 320"
                      className="w-[64%] h-auto max-h-[62%] opacity-65 drop-shadow-[0_1px_6px_rgba(0,0,0,0.6)]"
                      fill="none"
                    >
                      {/* Face Oval */}
                      <ellipse
                        cx="100"
                        cy="120"
                        rx="54"
                        ry="72"
                        stroke="white"
                        strokeWidth="1.75"
                        strokeDasharray="6 5"
                        strokeOpacity="0.75"
                      />
                      {/* Subtle Eye-Level Side Ticks */}
                      <line
                        x1="34"
                        y1="112"
                        x2="46"
                        y2="112"
                        stroke="#FF4800"
                        strokeWidth="2"
                        strokeLinecap="round"
                      />
                      <line
                        x1="154"
                        y1="112"
                        x2="166"
                        y2="112"
                        stroke="#FF4800"
                        strokeWidth="2"
                        strokeLinecap="round"
                      />
                      {/* Subtle Shoulders Arc */}
                      <path
                        d="M28 265 C36 220, 66 205, 100 205 C134 205, 164 220, 172 265"
                        stroke="white"
                        strokeWidth="1.5"
                        strokeDasharray="6 6"
                        strokeOpacity="0.45"
                        strokeLinecap="round"
                      />
                    </svg>
                  </div>
                )}

                {/* Recording Timer + Live Auto-Transcript Pill */}
                {isRecording && (
                  <div className="absolute bottom-24 left-3 right-3 z-20 flex flex-col items-center space-y-1.5">
                    {liveTranscript && (
                      <div className="max-w-[90%] px-3 py-1 rounded-xl bg-black/75 backdrop-blur-md border border-amber-400/40 text-[10px] font-bold text-amber-300 text-center line-clamp-2">
                        &ldquo;{liveTranscript}&rdquo;
                      </div>
                    )}
                    <div className="flex items-center space-x-1.5 bg-red-600/95 px-3 py-1 rounded-full text-xs text-white font-bold shadow-lg">
                      <span className="w-2 h-2 rounded-full bg-white animate-ping" />
                      <span>REC 00:{String(recordingSeconds).padStart(2, '0')}</span>
                    </div>
                  </div>
                )}

                {/* Bottom Controls */}
                <div className="absolute bottom-4 left-2 right-2 z-20 flex items-center justify-center space-x-4">
                  <button
                    onClick={stopCameraStream}
                    className="px-3.5 py-2 rounded-full bg-black/65 backdrop-blur-md text-white text-[11px] font-bold border border-white/20 active:scale-95 transition-transform"
                  >
                    Cancel
                  </button>

                  {!isRecording ? (
                    <button
                      onClick={startRecording}
                      className="w-15 h-15 w-14 h-14 rounded-full bg-white p-1 shadow-xl active:scale-95 transition-transform flex items-center justify-center shrink-0"
                    >
                      <div className="w-full h-full rounded-full bg-[#FF4800] border-2 border-white flex items-center justify-center">
                        <Video className="w-5 h-5 text-white" />
                      </div>
                    </button>
                  ) : (
                    <button
                      onClick={stopRecording}
                      className="w-14 h-14 rounded-full bg-white p-1 shadow-xl active:scale-95 transition-transform flex items-center justify-center shrink-0"
                    >
                      <div className="w-full h-full rounded-full bg-red-600 flex items-center justify-center">
                        <Square className="w-5 h-5 text-white fill-white" />
                      </div>
                    </button>
                  )}

                  <button
                    onClick={() => setShowEyeLevelPrompter((prev) => !prev)}
                    className={`px-3 py-2 rounded-full backdrop-blur-md text-[11px] font-bold border active:scale-95 transition-all flex items-center space-x-1 ${showEyeLevelPrompter
                      ? 'bg-[#FF4800]/90 text-white border-[#FF4800]'
                      : 'bg-black/65 text-slate-300 border-white/20'
                      }`}
                    title="Toggle Eye-Level Teleprompter"
                  >
                    {showEyeLevelPrompter ? (
                      <Eye className="w-3.5 h-3.5" />
                    ) : (
                      <EyeOff className="w-3.5 h-3.5" />
                    )}
                    <span>Eye-Level</span>
                  </button>
                </div>

                {cameraError && (
                  <div className="absolute inset-0 z-30 bg-black/85 p-6 flex flex-col items-center justify-center text-center space-y-3">
                    <AlertCircle className="w-10 h-10 text-red-500" />
                    <p className="text-xs text-white/90">{cameraError}</p>
                    <button
                      onClick={() => setShowCamera(false)}
                      className="px-4 py-2 bg-white text-slate-900 rounded-xl text-xs font-bold"
                    >
                      Back
                    </button>
                  </div>
                )}
              </div>
            </div>
          ) : !selectedMedia && showGalleryPicker ? (
            /* SELECT VIDEO Gallery Screen (6 Demo Videos + Upload Video) */
            <div className="flex-1 min-h-0 flex flex-col justify-between p-4 overflow-y-auto scrollbar-none bg-white space-y-4">
              <div className="space-y-4">
                <h1 className="text-xl font-black text-slate-900 tracking-tight text-center uppercase pt-1">
                  SELECT VIDEO
                </h1>

                <div className="grid grid-cols-3 gap-2.5">
                  {demoVideos.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setShowGalleryPicker(false);
                        onMediaSelected(item);
                      }}
                      className="relative w-full aspect-[9/13] rounded-2xl overflow-hidden bg-slate-900 border border-slate-200 shadow-sm group active:scale-95 transition-transform"
                    >
                      {item.thumbnail ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={item.thumbnail}
                          alt={item.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <video
                          src={item.url}
                          muted
                          playsInline
                          className="w-full h-full object-cover"
                        />
                      )}

                      <div className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-black/60 backdrop-blur-sm flex items-center justify-center">
                        {item.type === 'video' ? (
                          <Play className="w-2.5 h-2.5 text-white fill-white" />
                        ) : (
                          <ImageIcon className="w-2.5 h-2.5 text-white" />
                        )}
                      </div>

                      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent flex items-end p-2">
                        <span className="text-[9px] font-black text-white leading-tight line-clamp-2 text-left">
                          {item.name}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full py-4 px-5 rounded-2xl bg-[#F8FAFC] hover:bg-orange-50/60 border-2 border-slate-300 hover:border-[#FF4800] text-slate-900 flex items-center justify-between gap-4 shadow-sm active:scale-[0.98] transition-all"
              >
                <span className="text-sm font-black uppercase tracking-wider text-left leading-tight">
                  Upload
                  <br />
                  Video
                </span>
                <div className="w-11 h-11 rounded-xl bg-white border border-slate-200 flex items-center justify-center shadow-sm shrink-0">
                  <Upload className="w-5 h-5 text-[#FF4800] stroke-[2.5]" />
                </div>
              </button>
            </div>
          ) : !selectedMedia ? (
            /* Clean Simple Add Video Screen: Record Video or Select From Gallery */
            <div className="flex-1 min-h-0 flex flex-col items-center justify-center p-6 bg-white">
              <div className="w-full max-w-xs space-y-8 text-center">
                <div className="space-y-1.5">
                  <h1 className="text-2xl font-black text-slate-900 tracking-tight">
                    Add Video
                  </h1>
                  <p className="text-xs font-medium text-slate-500">
                    Record a new clip or choose from your gallery
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={startCamera}
                    className="rounded-3xl bg-[#F8FAFC] hover:bg-orange-50/60 border-2 border-slate-200 hover:border-[#FF4800] p-5 shadow-sm flex flex-col items-center justify-center space-y-3.5 active:scale-95 transition-all"
                  >
                    <span className="text-[11px] font-black uppercase tracking-wider text-[#FF4800] leading-tight">
                      Record
                      <br />
                      Video
                    </span>
                    <div className="w-14 h-14 rounded-2xl bg-white border border-slate-200 flex items-center justify-center shadow-sm">
                      <Video className="w-8 h-8 text-slate-900 fill-slate-900" />
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowGalleryPicker(true)}
                    className="rounded-3xl bg-[#F8FAFC] hover:bg-orange-50/60 border-2 border-slate-200 hover:border-[#FF4800] p-5 shadow-sm flex flex-col items-center justify-center space-y-3.5 active:scale-95 transition-all"
                  >
                    <span className="text-[11px] font-black uppercase tracking-wider text-[#FF4800] leading-tight">
                      Select From
                      <br />
                      Gallery
                    </span>
                    <div className="w-14 h-14 rounded-2xl bg-white border border-slate-200 flex items-center justify-center shadow-sm">
                      <Clapperboard className="w-8 h-8 text-slate-900" />
                    </div>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            /* Media Selected State */
            <div className="flex-1 min-h-0 flex flex-col justify-between overflow-hidden">
              <div className="flex-1 min-h-0 relative flex items-center justify-center p-2">
                <div className="relative h-full aspect-[9/16] max-h-[65vh] w-auto max-w-full bg-black rounded-3xl overflow-hidden shadow-2xl border border-slate-200">
                  {selectedMedia.type === 'video' ? (
                    <video
                      key={selectedMedia.url}
                      ref={previewVideoRef}
                      src={selectedMedia.url}
                      autoPlay
                      loop
                      muted={isMuted}
                      playsInline
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={selectedMedia.url}
                      alt="Selected Media"
                      className="w-full h-full object-cover"
                    />
                  )}

                  {/* Floating Top Left: Pause / Play & Mute / Unmute */}
                  <div className="absolute top-3.5 left-3.5 z-30 flex items-center space-x-2">
                    {selectedMedia.type === 'video' && (
                      <button
                        onClick={togglePlay}
                        className="w-8 h-8 rounded-full bg-black/60 backdrop-blur-md text-white flex items-center justify-center border border-white/20 active:scale-90 transition-transform shadow-lg"
                        title={isPlaying ? 'Pause' : 'Play'}
                      >
                        {isPlaying ? (
                          <Pause className="w-3.5 h-3.5" />
                        ) : (
                          <Play className="w-3.5 h-3.5 fill-white" />
                        )}
                      </button>
                    )}

                    {selectedMedia.type === 'video' && (
                      <button
                        onClick={() => setIsMuted(!isMuted)}
                        className="w-8 h-8 rounded-full bg-black/60 backdrop-blur-md text-white flex items-center justify-center border border-white/20 active:scale-90 transition-transform shadow-lg"
                        title={isMuted ? 'Unmute' : 'Mute'}
                      >
                        {isMuted ? (
                          <VolumeX className="w-3.5 h-3.5 text-slate-400" />
                        ) : (
                          <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
                        )}
                      </button>
                    )}
                  </div>

                  {/* Floating Top Right: Selected Badge */}
                  <div className="absolute top-3.5 right-3.5 z-30 bg-black/65 backdrop-blur-md px-3.5 py-1.5 rounded-full text-[11px] text-white font-extrabold flex items-center space-x-1.5 border border-white/20 shadow-lg">
                    <Check className="w-3.5 h-3.5 text-emerald-400 stroke-[3]" />
                    <span>Selected</span>
                  </div>
                </div>
              </div>

              {/* Clean Bottom Tray */}
              <div className="bg-white border-t border-slate-200 p-3 sm:p-4 shadow-xl safe-bottom space-y-2.5 rounded-t-3xl">
                <div className="flex justify-center">
                  <button
                    onClick={() => onMediaSelected(null)}
                    className="px-5 py-2 rounded-full bg-slate-100 text-slate-800 text-xs font-bold border border-slate-200 shadow-sm hover:bg-slate-200 active:scale-95 transition-all flex items-center space-x-2"
                  >
                    <RefreshCw className="w-3.5 h-3.5 text-[#FF4800]" />
                    <span>{selectedMedia.type === 'video' ? 'Replace Video' : 'Replace Image'}</span>
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleSubBack}
                    className="h-11 px-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-[11px] font-black uppercase tracking-wider text-slate-700 active:scale-95 transition-all flex items-center justify-center gap-1 shrink-0 whitespace-nowrap"
                  >
                    <ChevronLeft className="w-3.5 h-3.5 stroke-[2.5]" />
                    <span>Back</span>
                  </button>
                  <button
                    onClick={() => setSubStep(2)}
                    className="flex-1 min-w-0 h-11 px-3 rounded-xl bg-[#FF4800] hover:bg-[#E63E00] text-white font-black text-[11px] uppercase tracking-wider shadow-lg shadow-orange-500/25 transition-all active:scale-95 flex items-center justify-center gap-1.5 whitespace-nowrap"
                  >
                    <span>NEXT: SELECT PRODUCT</span>
                    <span className="text-sm font-bold">→</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};
