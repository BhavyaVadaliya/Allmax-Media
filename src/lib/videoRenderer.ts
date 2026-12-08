import { OverlayConfig, AllmaxProduct, RenderResult, MediaType, MediaItem } from '@/types';
import { computeHookBoxLayout, computeSubtitleBoxLayout, computePromoBoxLayout } from '@/lib/hookLayout';
import QRCode from 'qrcode';

interface RenderOptions {
  mediaElement: HTMLVideoElement | HTMLImageElement;
  mediaItem?: MediaItem;
  mediaType: MediaType;
  product: AllmaxProduct;
  config: OverlayConfig;
  onProgress?: (progress: number, stepMessage: string) => void;
  aspectRatio?: '9:16' | '16:9' | '1:1';
}

export async function renderMockupMedia(options: RenderOptions): Promise<RenderResult> {
  const { mediaElement, mediaItem, mediaType, product, config, onProgress, aspectRatio = '9:16' } = options;

  let targetWidth = 720;
  let targetHeight = 1280;

  if (aspectRatio === '16:9') {
    targetWidth = 1280;
    targetHeight = 720;
  } else if (aspectRatio === '1:1') {
    targetWidth = 1080;
    targetHeight = 1080;
  }

  // Preload product SVG image for canvas drawing
  const productImage = await loadSvgImage(product.svgGraphic);

  // Wrap onProgress in a strictly monotonic updater so progress NEVER jumps backwards
  let currentMaxPercent = 0;
  const safeProgress = (percent: number, stepMessage: string) => {
    if (percent >= currentMaxPercent) {
      currentMaxPercent = percent;
      onProgress?.(percent, stepMessage);
    }
  };

  if (mediaType === 'image') {
    const result = await renderImageMockup({
      imgElement: mediaElement as HTMLImageElement,
      productImage,
      product,
      config,
      width: targetWidth,
      height: targetHeight,
      onProgress: safeProgress,
    });
    return {
      ...result,
      originalMedia: mediaItem,
      config,
      aspectRatio,
    };
  } else {
    // Client-side Canvas + MediaRecorder Compositor (Smooth, Instant, Monotonic)
    safeProgress(15, 'Preparing Allmax supplement layer...');
    safeProgress(25, 'Rendering frames with client-side video compositor...');

    const clientResult = await renderVideoMockupClient({
      videoElement: mediaElement as HTMLVideoElement,
      productImage,
      product,
      config,
      width: targetWidth,
      height: targetHeight,
      onProgress: safeProgress,
    });

    safeProgress(100, 'Allmax video mockup generated successfully!');

    return {
      ...clientResult,
      originalMedia: mediaItem,
      config,
      aspectRatio,
    };
  }
}

function loadSvgImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(new Error('Failed to load product graphic: ' + err));
    img.src = src;
  });
}

// Generate transparent overlay PNG data URL for FFmpeg
export async function createOverlayDataUrl({
  productImage,
  product,
  config,
  width,
  height,
}: {
  productImage: HTMLImageElement;
  product: AllmaxProduct;
  config: OverlayConfig;
  width: number;
  height: number;
}): Promise<string> {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not create canvas context for overlay');

  ctx.clearRect(0, 0, width, height);
  drawOverlayElements(ctx, productImage, product, config, width, height);
  return canvas.toDataURL('image/png');
}

// Try Server-Side FFmpeg Render via API
async function tryServerFfmpegRender({
  mediaItem,
  mediaElement,
  overlayDataUrl,
  product,
  onProgress,
}: {
  mediaItem?: MediaItem;
  mediaElement: HTMLVideoElement;
  overlayDataUrl: string;
  product: AllmaxProduct;
  onProgress?: (progress: number, stepMessage: string) => void;
}): Promise<RenderResult | null> {
  const formData = new FormData();
  const filename = `Allmax_${product.name.replace(/\s+/g, '_')}_Video.mp4`;
  formData.append('filename', filename);
  formData.append('overlayPng', overlayDataUrl);

  if (mediaItem?.blob) {
    formData.append('videoFile', mediaItem.blob, mediaItem.name || 'video.mp4');
  } else if (mediaItem?.url) {
    formData.append('videoUrl', mediaItem.url);
  } else if (mediaElement.src) {
    formData.append('videoUrl', mediaElement.src);
  } else {
    return null;
  }

  onProgress?.(60, 'Processing video frames with H.264 & AAC audio sync...');
  const res = await fetch('/api/render-mockup', {
    method: 'POST',
    body: formData,
  });

  if (!res.ok) {
    throw new Error(`API returned ${res.status}: ${res.statusText}`);
  }

  onProgress?.(90, 'Finalizing broadcast MP4 stream...');
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);

  return {
    url,
    blob,
    mediaType: 'video',
    filename,
    sizeBytes: blob.size,
    durationSeconds: mediaElement.duration || 6,
  };
}

export function drawOverlayElements(
  ctx: CanvasRenderingContext2D,
  productImage: HTMLImageElement,
  product: AllmaxProduct,
  config: OverlayConfig,
  canvasWidth: number,
  canvasHeight: number,
  layerFilter: 'all' | 'tub' | 'banner' | 'subtitle' | 'promo' = 'all',
  timeSec: number = 0
) {
  if (layerFilter === 'all' || layerFilter === 'tub') {
    ctx.save();

  const posX = (config.x / 100) * canvasWidth;
  const posY = (config.y / 100) * canvasHeight;

  const baseTubWidth = canvasWidth * 0.45;
  const tubWidth = baseTubWidth * config.scale;
  const tubHeight = tubWidth * (520 / 400);

  ctx.globalAlpha = Math.max(0.1, Math.min(1.0, config.opacity));

  ctx.translate(posX, posY);
  if (config.rotation !== 0) {
    ctx.rotate((config.rotation * Math.PI) / 180);
  }

  // Drop shadow
  if (config.hasDropShadow) {
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.75)';
    ctx.shadowBlur = 24 * config.scale;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 16 * config.scale;
    ctx.drawImage(productImage, -tubWidth / 2, -tubHeight / 2, tubWidth, tubHeight);
    ctx.restore();
  }

  // Ambient glow
  if (config.hasGlow) {
    ctx.save();
    ctx.shadowColor = product.accentColor;
    ctx.shadowBlur = 32 * config.scale;
    ctx.drawImage(productImage, -tubWidth / 2, -tubHeight / 2, tubWidth, tubHeight);
    ctx.restore();
  }

  // Main product graphic
  ctx.drawImage(productImage, -tubWidth / 2, -tubHeight / 2, tubWidth, tubHeight);

  // Sticker / Badge
  if (config.showBadge && config.badgeText) {
    ctx.save();
    const badgeText = config.badgeText;
    const badgeFontSize = Math.max(12, Math.round(14 * config.scale * 1.5));
    ctx.font = `bold ${badgeFontSize}px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`;

    const textMetrics = ctx.measureText(badgeText);
    const badgePaddingX = 14 * config.scale;
    const badgePaddingY = 7 * config.scale;
    const badgeW = textMetrics.width + badgePaddingX * 2;
    const badgeH = badgeFontSize + badgePaddingY * 2;
    const badgeY = tubHeight / 2 + 8;

    ctx.shadowColor = 'rgba(0, 0, 0, 0.6)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 4;

    ctx.fillStyle = '#0a0d16';
    roundRect(ctx, -badgeW / 2, badgeY, badgeW, badgeH, 8);
    ctx.fill();

    ctx.strokeStyle = product.accentColor;
    ctx.lineWidth = 1.5;
    roundRect(ctx, -badgeW / 2, badgeY, badgeW, badgeH, 8);
    ctx.stroke();

    ctx.shadowColor = 'transparent';
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(badgeText, 0, badgeY + badgeH / 2);

    ctx.restore();
  }

  // Call-To-Action Banner
  if (config.showCta && config.ctaText) {
    ctx.save();
    const ctaText = config.ctaText;
    const ctaFontSize = Math.max(11, Math.round(12 * config.scale * 1.4));
    ctx.font = `600 ${ctaFontSize}px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`;

    const textMetrics = ctx.measureText(ctaText);
    const ctaW = textMetrics.width + 20 * config.scale;
    const ctaH = ctaFontSize + 12 * config.scale;
    const ctaY = -tubHeight / 2 - ctaH - 8;

    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    roundRect(ctx, -ctaW / 2, ctaY, ctaW, ctaH, 6);
    ctx.fill();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.lineWidth = 1;
    roundRect(ctx, -ctaW / 2, ctaY, ctaW, ctaH, 6);
    ctx.stroke();

    ctx.fillStyle = '#f8fafc';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(ctaText, 0, ctaY + ctaH / 2);

    ctx.restore();
  }

  ctx.restore();
  }

  // =========================================================================
  // Step 2 Package 3-Layer Overlays (OCR Banner, Kinetic Subtitle, Promo Lockup)
  // =========================================================================
  const s = Math.min(canvasWidth, canvasHeight) / 720;

  const hookScale = config.hookScale ?? 1;
  const hookLayout = config.ocrBannerTitle
    ? computeHookBoxLayout({
        hookX: config.hookX ?? 50,
        hookY: config.hookY ?? 5.3,
        hookScale,
        productX: config.x,
        productY: config.y,
        productScale: config.scale,
        hasProduct: Boolean(productImage),
      })
    : null;
  const hookObstacle = hookLayout
    ? {
        x: hookLayout.centerX,
        y: config.hookY ?? 5.3,
        halfW: hookLayout.widthPct / 2,
        halfH: 3.2 * Math.max(0.8, hookScale),
      }
    : null;

  const subScale = config.subtitleScale ?? 1;
  const subLayout = config.kineticSubtitle
    ? computeSubtitleBoxLayout({
        subtitleX: config.subtitleX ?? 50,
        subtitleY: config.subtitleY ?? 48,
        subtitleScale: subScale,
        productX: config.x,
        productY: config.y,
        productScale: config.scale,
        hasProduct: Boolean(productImage),
        hookObstacle,
      })
    : null;
  const subtitleObstacle = subLayout
    ? {
        x: subLayout.centerX,
        y: subLayout.centerY,
        halfW: subLayout.widthPct / 2,
        halfH: 3.4 * Math.max(0.8, subScale),
      }
    : null;

  // 1. Top SEARCH-QUERY OCR BANNER (respects hookX, hookY, hookScale & avoids overlapping product)
  if ((layerFilter === 'all' || layerFilter === 'banner') && config.ocrBannerTitle && hookLayout) {
    ctx.save();
    const hScale = hookScale;
    const cx = (hookLayout.centerX / 100) * canvasWidth;
    const cy = ((config.hookY ?? 5.3) / 100) * canvasHeight;

    ctx.translate(cx, cy);

    const bannerW = canvasWidth * (hookLayout.widthPct / 100);
    const titleFontSize = Math.round(20 * s * hScale);
    ctx.font = `900 ${titleFontSize}px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`;

    // Word-wrap hook title so the full text is visible
    const titleWords = config.ocrBannerTitle.toUpperCase().split(/\s+/).filter(Boolean);
    const titleLines: string[] = [];
    let currentLine = '';
    const maxTitleW = bannerW - 36 * s;
    for (const w of titleWords) {
      const candidate = currentLine ? `${currentLine} ${w}` : w;
      if (ctx.measureText(candidate).width <= maxTitleW || !currentLine) {
        currentLine = candidate;
      } else {
        titleLines.push(currentLine);
        currentLine = w;
      }
    }
    if (currentLine) titleLines.push(currentLine);

    const lineHeight = Math.round(24 * s * hScale);
    const bannerH = Math.round(44 * s + Math.max(1, titleLines.length) * lineHeight);
    const bannerX = -bannerW / 2;
    const bannerY = -bannerH / 2;

    ctx.shadowColor = 'rgba(0, 0, 0, 0.35)';
    ctx.shadowBlur = 18 * s;
    ctx.shadowOffsetY = 6 * s;

    // White rounded card with orange bottom accent
    ctx.fillStyle = '#FFFFFF';
    roundRect(ctx, bannerX, bannerY, bannerW, bannerH, 18 * s);
    ctx.fill();

    ctx.shadowColor = 'transparent';
    ctx.fillStyle = '#FF4800';
    roundRect(ctx, bannerX, bannerY + bannerH - 5 * s, bannerW, 5 * s, 3 * s);
    ctx.fill();

    ctx.fillStyle = '#FF4800';
    ctx.font = `900 ${Math.round(11 * s)}px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('SEARCH-QUERY OCR BANNER', 0, bannerY + 20 * s);

    ctx.fillStyle = '#0F172A';
    ctx.font = `900 ${titleFontSize}px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`;
    titleLines.forEach((line, idx) => {
      ctx.fillText(line, 0, bannerY + 46 * s + idx * lineHeight);
    });
    ctx.restore();
  }

  // 2. Kinetic Subtitle Box (respects subtitleX, subtitleY, subtitleScale, clamped inside canvas, avoids product & hook)
  if ((layerFilter === 'all' || layerFilter === 'subtitle') && config.kineticSubtitle && subLayout) {
    const words = config.kineticSubtitle.trim().toUpperCase().split(/\s+/).filter(Boolean);
    if (words.length > 0) {
      ctx.save();
      const subW = canvasWidth * (subLayout.widthPct / 100);
      const chunkSize = 5;
      const activeWordIdx = Math.floor(Math.max(0, timeSec) * 2.5) % words.length;
      const chunkStart = Math.floor(activeWordIdx / chunkSize) * chunkSize;
      const visibleWords = words.slice(chunkStart, chunkStart + chunkSize);
      const localActiveIdx = activeWordIdx - chunkStart;

      const fontSize = Math.round(20 * s * subScale);
      const maxTextW = subW - 32 * s;
      const gap = 10 * s;
      ctx.font = `900 ${fontSize}px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`;

      // Wrap words into lines so they never overflow subW
      const lines: { word: string; isActive: boolean; width: number }[][] = [[]];
      let curLineW = 0;
      visibleWords.forEach((word, idx) => {
        const wWidth = ctx.measureText(word).width;
        const curLine = lines[lines.length - 1];
        const needed = curLine.length > 0 ? gap + wWidth : wWidth;
        if (curLine.length > 0 && curLineW + needed > maxTextW) {
          lines.push([{ word, isActive: idx === localActiveIdx, width: wWidth }]);
          curLineW = wWidth;
        } else {
          curLine.push({ word, isActive: idx === localActiveIdx, width: wWidth });
          curLineW += needed;
        }
      });

      const lineH = Math.round(fontSize + 14 * s);
      const subH = Math.round(24 * s + lines.length * lineH);

      const rawCx = (subLayout.centerX / 100) * canvasWidth;
      const rawCy = (subLayout.centerY / 100) * canvasHeight;
      const pad = 12 * s;
      const cx = Math.max(subW / 2 + pad, Math.min(canvasWidth - subW / 2 - pad, rawCx));
      const cy = Math.max(subH / 2 + pad, Math.min(canvasHeight - subH / 2 - pad, rawCy));

      ctx.translate(cx, cy);

      const subX = -subW / 2;
      const subY = -subH / 2;

      ctx.fillStyle = 'rgba(10, 13, 22, 0.82)';
      roundRect(ctx, subX, subY, subW, subH, 16 * s);
      ctx.fill();

      ctx.strokeStyle = 'rgba(251, 191, 36, 0.65)';
      ctx.lineWidth = 1.5 * s;
      roundRect(ctx, subX, subY, subW, subH, 16 * s);
      ctx.stroke();

      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      const startY = subY + 12 * s + lineH / 2;

      lines.forEach((line, lineIdx) => {
        const lineW =
          line.reduce((acc, item) => acc + item.width, 0) + Math.max(0, line.length - 1) * gap;
        let curX = -lineW / 2;
        const centerY = startY + lineIdx * lineH;

        line.forEach((item) => {
          if (item.isActive) {
            const padX = 7 * s;
            const pillH = Math.round(fontSize + 10 * s);
            ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
            roundRect(ctx, curX - padX, centerY - pillH / 2, item.width + padX * 2, pillH, 7 * s);
            ctx.fill();
            ctx.fillStyle = '#FF4800';
          } else {
            ctx.fillStyle = '#FBBF24';
          }
          ctx.fillText(item.word, curX, centerY + 1 * s);
          curX += item.width + gap;
        });
      });
      ctx.restore();
    }
  }

  // 3. Promo Code Pill (respects promoX, promoY, promoScale, clamped inside canvas)
  if ((layerFilter === 'all' || layerFilter === 'promo') && config.promoCodeText) {
    ctx.save();
    const pScale = config.promoScale ?? 1;
    let fontPx = Math.round(18 * s * pScale);
    const prefix = 'CODE: ';
    const codeText = config.promoCodeText;
    const padX = 22 * s;
    ctx.font = `900 ${fontPx}px monospace`;
    let prefixW = ctx.measureText(prefix).width;
    let codeW = ctx.measureText(codeText).width;
    const estHalfWPct = Math.min(44, (((prefixW + codeW + padX * 2) / canvasWidth) * 100) / 2);
    const promoLayout = computePromoBoxLayout({
      promoX: config.promoX ?? 50,
      promoY: config.promoY ?? 84,
      promoScale: pScale,
      promoHalfWPct: estHalfWPct,
      productX: config.x,
      productY: config.y,
      productScale: config.scale,
      hasProduct: Boolean(productImage),
      hookObstacle,
      subtitleObstacle,
    });
    const maxLockW = canvasWidth * (promoLayout.widthPct / 100);
    while (prefixW + codeW + padX * 2 > maxLockW && fontPx > Math.round(11 * s)) {
      fontPx -= 1;
      ctx.font = `900 ${fontPx}px monospace`;
      prefixW = ctx.measureText(prefix).width;
      codeW = ctx.measureText(codeText).width;
    }

    const lockW = Math.min(maxLockW, Math.max(160 * s, prefixW + codeW + padX * 2));
    const lockH = Math.round(fontPx + 28 * s);

    const rawCx = (promoLayout.centerX / 100) * canvasWidth;
    const rawCy = (promoLayout.centerY / 100) * canvasHeight;
    const pad = 12 * s;
    const cx = Math.max(lockW / 2 + pad, Math.min(canvasWidth - lockW / 2 - pad, rawCx));
    const cy = Math.max(lockH / 2 + pad, Math.min(canvasHeight - lockH / 2 - pad, rawCy));

    ctx.translate(cx, cy);

    const lockX = -lockW / 2;
    const lockY = -lockH / 2;

    ctx.fillStyle = 'rgba(10, 13, 22, 0.88)';
    roundRect(ctx, lockX, lockY, lockW, lockH, 14 * s);
    ctx.fill();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.lineWidth = 1.5 * s;
    roundRect(ctx, lockX, lockY, lockW, lockH, 14 * s);
    ctx.stroke();

    const textStartX = -(prefixW + codeW) / 2;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(prefix, textStartX, 1 * s);
    ctx.fillStyle = '#FF4800';
    ctx.fillText(codeText, textStartX + prefixW, 1 * s);
    ctx.restore();
  }
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  if (w < 2 * r) r = w / 2;
  if (h < 2 * r) r = h / 2;
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawFittedMedia(
  ctx: CanvasRenderingContext2D,
  media: HTMLVideoElement | HTMLImageElement,
  canvasWidth: number,
  canvasHeight: number
) {
  const mediaW = 'videoWidth' in media ? media.videoWidth : media.naturalWidth;
  const mediaH = 'videoHeight' in media ? media.videoHeight : media.naturalHeight;

  if (!mediaW || !mediaH) {
    ctx.fillStyle = '#06090F';
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);
    return;
  }

  const mediaRatio = mediaW / mediaH;
  const canvasRatio = canvasWidth / canvasHeight;

  let renderW: number;
  let renderH: number;
  let offsetX: number;
  let offsetY: number;

  if (mediaRatio > canvasRatio) {
    renderH = canvasHeight;
    renderW = canvasHeight * mediaRatio;
    offsetX = (canvasWidth - renderW) / 2;
    offsetY = 0;
  } else {
    renderW = canvasWidth;
    renderH = canvasWidth / mediaRatio;
    offsetX = 0;
    offsetY = (canvasHeight - renderH) / 2;
  }

  ctx.drawImage(media, offsetX, offsetY, renderW, renderH);

  // Subtle vignette
  const gradient = ctx.createLinearGradient(0, canvasHeight * 0.7, 0, canvasHeight);
  gradient.addColorStop(0, 'rgba(0, 0, 0, 0)');
  gradient.addColorStop(1, 'rgba(0, 0, 0, 0.45)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, canvasHeight * 0.7, canvasWidth, canvasHeight * 0.3);
}

// Client-Side Image Render
async function renderImageMockup({
  imgElement,
  productImage,
  product,
  config,
  width,
  height,
  onProgress,
}: {
  imgElement: HTMLImageElement;
  productImage: HTMLImageElement;
  product: AllmaxProduct;
  config: OverlayConfig;
  width: number;
  height: number;
  onProgress?: (progress: number, step: string) => void;
}): Promise<RenderResult> {
  onProgress?.(30, 'Compositing image layers...');
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not initialize 2D canvas context');

  drawFittedMedia(ctx, imgElement, width, height);
  drawOverlayElements(ctx, productImage, product, config, width, height);

  onProgress?.(85, 'Encoding high-resolution PNG...');

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('Failed to create image blob'));
          return;
        }
        onProgress?.(100, 'Mockup ready!');
        const url = URL.createObjectURL(blob);
        resolve({
          url,
          blob,
          mediaType: 'image',
          filename: `Allmax_${product.name.replace(/\s+/g, '_')}_Mockup.png`,
          sizeBytes: blob.size,
        });
      },
      'image/png',
      0.95
    );
  });
}

// Client-Side Video Fallback Render
async function renderVideoMockupClient({
  videoElement,
  productImage,
  product,
  config,
  width,
  height,
  onProgress,
}: {
  videoElement: HTMLVideoElement;
  productImage: HTMLImageElement;
  product: AllmaxProduct;
  config: OverlayConfig;
  width: number;
  height: number;
  onProgress?: (progress: number, step: string) => void;
}): Promise<RenderResult> {
  // Ensure video element is connected to DOM without browser offscreen throttling
  let tempContainer: HTMLDivElement | null = null;
  if (!videoElement.isConnected) {
    tempContainer = document.createElement('div');
    tempContainer.style.position = 'fixed';
    tempContainer.style.top = '0';
    tempContainer.style.left = '0';
    tempContainer.style.width = '2px';
    tempContainer.style.height = '2px';
    tempContainer.style.opacity = '0.01';
    tempContainer.style.zIndex = '-1';
    tempContainer.style.pointerEvents = 'none';
    tempContainer.appendChild(videoElement);
    document.body.appendChild(tempContainer);
  }

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) throw new Error('Could not initialize 2D canvas context');

  videoElement.currentTime = 0;
  videoElement.muted = true;
  videoElement.playsInline = true;
  videoElement.loop = false; // MUST disable loop so playback terminates at end of video!

  if (videoElement.readyState < 2) {
    await new Promise<void>((resolve) => {
      const onReady = () => {
        videoElement.removeEventListener('loadeddata', onReady);
        resolve();
      };
      videoElement.addEventListener('loadeddata', onReady);
      setTimeout(resolve, 3000);
    });
  }

  const videoDuration = Math.min(
    videoElement.duration && !isNaN(videoElement.duration) ? videoElement.duration : 6,
    30
  );
  const outroDuration = 2.0;
  const totalDuration = videoDuration + outroDuration;

  // Enable high-quality canvas smoothing
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  // Pre-cache each overlay layer separately ONCE for ultra-fast animated GPU blits at 30fps
  const makeLayerCache = (layer: 'tub' | 'banner' | 'subtitle' | 'promo') => {
    const c = document.createElement('canvas');
    c.width = width;
    c.height = height;
    const cCtx = c.getContext('2d');
    if (cCtx) {
      cCtx.imageSmoothingEnabled = true;
      cCtx.imageSmoothingQuality = 'high';
      drawOverlayElements(cCtx, productImage, product, config, width, height, layer);
    }
    return c;
  };
  const tubCacheCanvas = makeLayerCache('tub');
  const bannerCacheCanvas = makeLayerCache('banner');
  const promoCacheCanvas = makeLayerCache('promo');

  // Pre-cache the outro hero tub with its ambient glow ONCE
  const s = Math.min(width, height) / 720;
  const isLandscape = width > height;
  const maxTubH = Math.round((isLandscape ? 270 : 310) * s);
  const maxTubW = Math.round(maxTubH * (400 / 520));
  const tubPad = Math.round(48 * s);
  const outroTubCanvas = document.createElement('canvas');
  outroTubCanvas.width = maxTubW + tubPad * 2;
  outroTubCanvas.height = maxTubH + tubPad * 2;
  const outroTubCtx = outroTubCanvas.getContext('2d');
  if (outroTubCtx) {
    outroTubCtx.imageSmoothingEnabled = true;
    outroTubCtx.imageSmoothingQuality = 'high';
    outroTubCtx.shadowColor = product.accentColor || '#FF4800';
    outroTubCtx.shadowBlur = 32 * s;
    outroTubCtx.drawImage(productImage, tubPad, tubPad, maxTubW, maxTubH);
  }

  // Pre-render ultra-crisp 512px scannable QR code for the product/website onto an offscreen canvas
  const qrCanvas = document.createElement('canvas');
  const qrTargetUrl = product.allmaxUrl || 'https://www.allmaxnutrition.com';
  await QRCode.toCanvas(qrCanvas, qrTargetUrl, {
    width: 512,
    margin: 2,
    color: {
      dark: '#0A0D16',
      light: '#FFFFFF',
    },
    errorCorrectionLevel: 'M',
  });

  // Offscreen canvas to hold the final video frame for a smooth cross-fade into the outro
  const lastFrameCanvas = document.createElement('canvas');
  lastFrameCanvas.width = width;
  lastFrameCanvas.height = height;
  const lastFrameCtx = lastFrameCanvas.getContext('2d');
  let hasCapturedLastFrame = false;

  const canvasStream = canvas.captureStream(30);

  const mimeTypes = [
    'video/mp4',
    'video/webm;codecs=vp9,opus',
    'video/webm;codecs=vp8,opus',
    'video/webm',
  ];
  const mimeType = mimeTypes.find((type) => MediaRecorder.isTypeSupported(type)) || 'video/webm';

  const recorder = new MediaRecorder(canvasStream, {
    mimeType,
    videoBitsPerSecond: 6_000_000,
  });

  const chunks: Blob[] = [];
  recorder.ondataavailable = (e) => {
    if (e.data && e.data.size > 0) {
      chunks.push(e.data);
    }
  };

  return new Promise((resolve, reject) => {
    let animationFrameId: number;
    let isCleanedUp = false;
    let isStopping = false;
    let safetyTimer: NodeJS.Timeout | null = null;
    let startTime = 0;

    const cleanup = () => {
      if (isCleanedUp) return;
      isCleanedUp = true;
      if (safetyTimer) clearTimeout(safetyTimer);
      cancelAnimationFrame(animationFrameId);
      videoElement.pause();
      videoElement.currentTime = 0;
      videoElement.loop = true; // Restore loop for preview
      if (tempContainer && tempContainer.parentNode) {
        tempContainer.parentNode.removeChild(tempContainer);
      }
    };

    const stopRecorderSafely = () => {
      if (isStopping) return;
      isStopping = true;
      if (safetyTimer) clearTimeout(safetyTimer);
      if (recorder.state === 'recording') {
        recorder.stop();
      }
    };

    recorder.onstop = () => {
      cleanup();
      onProgress?.(98, 'Finalizing high-definition video file...');
      const blob = new Blob(chunks, { type: mimeType });
      const url = URL.createObjectURL(blob);
      const ext = mimeType.includes('mp4') ? 'mp4' : 'webm';
      resolve({
        url,
        blob,
        mediaType: 'video',
        filename: `Allmax_${product.name.replace(/\s+/g, '_')}_Video.${ext}`,
        sizeBytes: blob.size,
        durationSeconds: totalDuration,
      });
    };

    recorder.onerror = (e) => {
      cleanup();
      reject(new Error('MediaRecorder error: ' + e));
    };

    // Play video and start recorder only once playback actively begins!
    videoElement
      .play()
      .then(() => {
        recorder.start(1000);
        startTime = performance.now();

        // Guaranteed safety timeout covering video + outro duration
        safetyTimer = setTimeout(() => {
          stopRecorderSafely();
        }, (totalDuration + 1.2) * 1000);

        const renderLoop = () => {
          if (isCleanedUp) return;

          const elapsedSec = (performance.now() - startTime) / 1000;

          if (elapsedSec >= totalDuration) {
            stopRecorderSafely();
            return;
          }

          if (elapsedSec < videoDuration && !videoElement.ended) {
            // Phase 1: Main workout video + cached product sticker overlay
            if (videoElement.paused) {
              videoElement.play().catch(() => {});
            }

            drawFittedMedia(ctx, videoElement, width, height);

            // Staggered Reel Entrance Animations at the start of the video (0.0s -> 1.3s)
            // 1) Top OCR Banner slides down (0.05s -> 0.50s)
            const bT = easeOutBack((elapsedSec - 0.05) / 0.45);
            if (bT > 0) {
              ctx.save();
              ctx.globalAlpha = Math.min(1, bT * 1.4);
              ctx.drawImage(bannerCacheCanvas, 0, (1 - bT) * -45 * s);
              ctx.restore();
            }

            // 2) Kinetic Subtitle pops in (0.30s -> 0.75s) with live rolling word sync
            const sT = easeOutBack((elapsedSec - 0.3) / 0.45);
            if (sT > 0 && config.kineticSubtitle) {
              ctx.save();
              const sc = 0.82 + 0.18 * sT;
              const subCx = ((config.subtitleX ?? 50) / 100) * width;
              const subCy = ((config.subtitleY ?? 48) / 100) * height;
              ctx.globalAlpha = Math.min(1, sT * 1.4);
              ctx.translate(subCx, subCy);
              ctx.scale(sc, sc);
              ctx.translate(-subCx, -subCy);
              drawOverlayElements(
                ctx,
                productImage,
                product,
                config,
                width,
                height,
                'subtitle',
                elapsedSec
              );
              ctx.restore();
            }

            // 3) Product Tub bounces up (0.50s -> 1.00s)
            const tT = easeOutBack((elapsedSec - 0.5) / 0.5);
            if (tT > 0) {
              ctx.save();
              ctx.globalAlpha = Math.min(1, tT * 1.4);
              ctx.drawImage(tubCacheCanvas, 0, (1 - tT) * 50 * s);
              ctx.restore();
            }

            // 4) Bottom Promo Lockup slides in from right (0.75s -> 1.25s)
            const pT = easeOutCubic((elapsedSec - 0.75) / 0.5);
            if (pT > 0) {
              ctx.save();
              ctx.globalAlpha = pT;
              ctx.drawImage(promoCacheCanvas, (1 - pT) * 45 * s, 0);
              ctx.restore();
            }

            const effectiveTime = Math.max(videoElement.currentTime, elapsedSec);
            const progressPercent = Math.min(
              75,
              Math.max(25, Math.round(25 + (effectiveTime / videoDuration) * 50))
            );
            onProgress?.(
              progressPercent,
              `Rendering frame: ${effectiveTime.toFixed(1)}s / ${totalDuration.toFixed(1)}s`
            );
          } else {
            // Capture the last rendered video frame once for smooth cross-fade into outro
            if (!hasCapturedLastFrame && lastFrameCtx) {
              lastFrameCtx.drawImage(canvas, 0, 0);
              hasCapturedLastFrame = true;
              if (!videoElement.paused) {
                videoElement.pause();
              }
            }

            // Phase 2: Animated Allmax Branding + QR Outro
            const outroTime = Math.max(0, elapsedSec - videoDuration);
            drawOutroFrame({
              ctx,
              product,
              outroTubCanvas,
              qrCanvas,
              promoCodeText: config.promoCodeText,
              outroTime,
              outroDuration,
              width,
              height,
              lastFrameCanvas: hasCapturedLastFrame ? lastFrameCanvas : null,
            });

            const outroRatio = Math.min(1, outroTime / outroDuration);
            const progressPercent = Math.min(96, Math.max(75, Math.round(75 + outroRatio * 21)));
            onProgress?.(
              progressPercent,
              `Adding Allmax QR outro animation...`
            );
          }

          animationFrameId = requestAnimationFrame(renderLoop);
        };

        animationFrameId = requestAnimationFrame(renderLoop);
      })
      .catch((err) => {
        cleanup();
        reject(new Error('Could not start video playback for rendering: ' + err.message));
      });
  });
}

function easeOutCubic(t: number): number {
  const x = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - x, 3);
}

function easeOutBack(t: number): number {
  const x = Math.max(0, Math.min(1, t));
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}

function drawOutroFrame({
  ctx,
  product,
  outroTubCanvas,
  qrCanvas,
  promoCodeText,
  outroTime,
  outroDuration,
  width,
  height,
  lastFrameCanvas,
}: {
  ctx: CanvasRenderingContext2D;
  product: AllmaxProduct;
  outroTubCanvas: HTMLCanvasElement;
  qrCanvas: HTMLCanvasElement;
  promoCodeText?: string;
  outroTime: number;
  outroDuration: number;
  width: number;
  height: number;
  lastFrameCanvas: HTMLCanvasElement | null;
}) {
  const s = Math.min(width, height) / 720;
  const isLandscape = width > height;

  // 1. Cross-fade from last video frame into dark Allmax studio backdrop (0.0s -> 0.25s)
  const bgFade = easeOutCubic(outroTime / 0.25);
  if (lastFrameCanvas && bgFade < 1) {
    ctx.drawImage(lastFrameCanvas, 0, 0, width, height);
  }

  ctx.save();
  ctx.globalAlpha = bgFade;

  // Rich dark gradient background
  const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
  bgGrad.addColorStop(0, '#07090F');
  bgGrad.addColorStop(0.55, '#0D121F');
  bgGrad.addColorStop(1, '#05070B');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Pulsing Allmax Persimmon Orange radial energy glow behind center
  const pulse = 0.85 + 0.15 * Math.sin(outroTime * 4.5);
  const glowRadius = Math.max(width, height) * 0.48 * pulse;
  const radialGlow = ctx.createRadialGradient(
    width / 2,
    height * 0.42,
    10,
    width / 2,
    height * 0.42,
    glowRadius
  );
  radialGlow.addColorStop(0, 'rgba(255, 72, 0, 0.28)');
  radialGlow.addColorStop(0.5, 'rgba(255, 72, 0, 0.08)');
  radialGlow.addColorStop(1, 'rgba(255, 72, 0, 0)');
  ctx.fillStyle = radialGlow;
  ctx.fillRect(0, 0, width, height);

  // Subtle animated diagonal accent streaks
  ctx.strokeStyle = 'rgba(255, 72, 0, 0.08)';
  ctx.lineWidth = 2 * s;
  const streakOffset = (outroTime * 90 * s) % (180 * s);
  for (let i = -2; i < 8; i++) {
    const xPos = i * 180 * s + streakOffset;
    ctx.beginPath();
    ctx.moveTo(xPos, 0);
    ctx.lineTo(xPos - 260 * s, height);
    ctx.stroke();
  }

  // 2. Top Allmax Brand Header (slides down 0.05s -> 0.35s)
  const brandT = easeOutCubic((outroTime - 0.05) / 0.3);
  if (brandT > 0) {
    ctx.save();
    ctx.globalAlpha = bgFade * brandT;
    const brandY = (isLandscape ? 58 : 110) * s - (1 - brandT) * 28 * s;

    // Orange AM badge + ALLMAX NUTRITION text centered
    const badgeSize = 42 * s;
    ctx.font = `900 ${Math.round(28 * s)}px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`;
    const brandText = 'ALLMAX NUTRITION';
    const textW = ctx.measureText(brandText).width;
    const totalW = badgeSize + 14 * s + textW;
    const startX = width / 2 - totalW / 2;

    // Circle AM badge
    ctx.fillStyle = '#FF4800';
    ctx.beginPath();
    ctx.arc(startX + badgeSize / 2, brandY, badgeSize / 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = `900 ${Math.round(17 * s)}px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('AM', startX + badgeSize / 2, brandY + 1 * s);

    // Brand wordmark
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `900 ${Math.round(28 * s)}px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`;
    ctx.textAlign = 'left';
    ctx.fillText(brandText, startX + badgeSize + 14 * s, brandY + 1 * s);

    // Expanding orange underline
    const lineW = 140 * s * brandT;
    ctx.fillStyle = '#FF4800';
    roundRect(ctx, width / 2 - lineW / 2, brandY + 30 * s, lineW, 4 * s, 2 * s);
    ctx.fill();

    ctx.restore();
  }

  // Layout coordinates for Product Tub & QR Card (adapts cleanly for Portrait vs Landscape)
  const centerX = width / 2;
  const tubCenterX = isLandscape ? width * 0.3 : centerX;
  const tubCenterY = isLandscape ? height * 0.48 : height * 0.31;
  const qrCenterX = isLandscape ? width * 0.7 : centerX;
  const qrCenterY = isLandscape ? height * 0.54 : height * 0.72;

  // 3. Hero Product Tub with bounce-in & gentle float (0.15s -> 0.55s) using cached GPU blit
  const tubT = easeOutBack((outroTime - 0.15) / 0.4);
  if (tubT > 0) {
    ctx.save();
    const floatY = Math.sin(outroTime * 3.5) * 6 * s;
    const scaleT = Math.max(0.01, tubT);
    const drawW = outroTubCanvas.width * scaleT;
    const drawH = outroTubCanvas.height * scaleT;

    ctx.globalAlpha = bgFade * Math.min(1, tubT * 1.4);
    ctx.drawImage(
      outroTubCanvas,
      tubCenterX - drawW / 2,
      tubCenterY - drawH / 2 + floatY,
      drawW,
      drawH
    );
    ctx.restore();
  }

  // 4. Product Name, Specs, Recovery Headline & Orange Promo Pill (0.30s -> 0.65s)
  const titleT = easeOutCubic((outroTime - 0.3) / 0.35);
  if (titleT > 0) {
    ctx.save();
    ctx.globalAlpha = bgFade * titleT;
    const titleY = (isLandscape ? height * 0.76 : height * 0.46) + (1 - titleT) * 20 * s;
    const promoFull = promoCodeText === undefined ? 'ALEX15 • 20% OFF' : promoCodeText;
    const promoShort = promoFull.split('•')[0].trim() || 'ALEX15';
    const specsLine = product.specs.map((sp) => `${sp.value} ${sp.label}`).join('  •  ');

    ctx.fillStyle = '#FFFFFF';
    ctx.font = `900 ${Math.round(32 * s)}px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(product.name.toUpperCase(), tubCenterX, titleY);

    ctx.fillStyle = '#E2E8F0';
    ctx.font = `800 ${Math.round(17 * s)}px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`;
    ctx.fillText(
      promoFull
        ? `Fuel Your Recovery • Shop with Code ${promoShort}`
        : 'Fuel Your Recovery • Official Allmax Store',
      tubCenterX,
      titleY + 30 * s
    );

    ctx.fillStyle = '#94A3B8';
    ctx.font = `700 ${Math.round(14 * s)}px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`;
    ctx.fillText(specsLine, tubCenterX, titleY + 54 * s);

    // Orange Promo Code Pill (only when discount is enabled)
    if (promoFull) {
      const pillText = `CODE: ${promoFull}`;
      ctx.font = `900 ${Math.round(15 * s)}px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`;
      const pillW = Math.max(250 * s, ctx.measureText(pillText).width + 36 * s);
      const pillH = 34 * s;
      const pillY = titleY + 74 * s;
      ctx.fillStyle = '#FF4800';
      roundRect(ctx, tubCenterX - pillW / 2, pillY, pillW, pillH, 17 * s);
      ctx.fill();

      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(pillText, tubCenterX, pillY + pillH / 2 + 1 * s);
    }
    ctx.restore();
  }

  // 5. Animated QR Code Card (0.45s -> 0.85s)
  const qrT = easeOutBack((outroTime - 0.45) / 0.4);
  if (qrT > 0) {
    ctx.save();
    ctx.translate(qrCenterX, qrCenterY);
    const cardScale = Math.max(0.01, qrT);
    ctx.scale(cardScale, cardScale);
    ctx.globalAlpha = bgFade * Math.min(1, qrT * 1.5);

    const cardW = 240 * s;
    const cardH = 278 * s;

    // Card drop shadow
    ctx.shadowColor = 'rgba(255, 72, 0, 0.35)';
    ctx.shadowBlur = 28 * s;
    ctx.shadowOffsetY = 8 * s;

    ctx.fillStyle = '#FFFFFF';
    roundRect(ctx, -cardW / 2, -cardH / 2, cardW, cardH, 22 * s);
    ctx.fill();

    // Accent border
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = '#FF4800';
    ctx.lineWidth = 3 * s;
    roundRect(ctx, -cardW / 2, -cardH / 2, cardW, cardH, 22 * s);
    ctx.stroke();

    // Draw crisp QR Code with smoothing disabled for razor-sharp modules
    const qrSize = Math.round(176 * s);
    const qrY = Math.round(-cardH / 2 + 18 * s);
    const prevSmooth = ctx.imageSmoothingEnabled;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(qrCanvas, Math.round(-qrSize / 2), qrY, qrSize, qrSize);
    ctx.imageSmoothingEnabled = prevSmooth;

    // Animated scanner laser line sweeping smoothly over the QR code
    const scanProgress = (Math.sin(outroTime * 4.2 - Math.PI / 2) + 1) / 2;
    const scanY = qrY + 8 * s + scanProgress * (qrSize - 16 * s);
    const scanGrad = ctx.createLinearGradient(-qrSize / 2, 0, qrSize / 2, 0);
    scanGrad.addColorStop(0, 'rgba(255, 72, 0, 0)');
    scanGrad.addColorStop(0.5, 'rgba(255, 72, 0, 0.9)');
    scanGrad.addColorStop(1, 'rgba(255, 72, 0, 0)');
    ctx.fillStyle = scanGrad;
    ctx.fillRect(-qrSize / 2, scanY, qrSize, 3 * s);

    // CTA Label inside QR card
    ctx.fillStyle = '#FF4800';
    ctx.font = `900 ${Math.round(17 * s)}px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('SCAN TO SHOP', 0, qrY + qrSize + 24 * s);

    ctx.fillStyle = '#475569';
    ctx.font = `700 ${Math.round(12 * s)}px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`;
    ctx.fillText('allmaxnutrition.com', 0, qrY + qrSize + 46 * s);

    ctx.restore();
  }

  // 6. Bottom Website Pill (0.60s -> 0.95s)
  const footerT = easeOutCubic((outroTime - 0.6) / 0.35);
  if (footerT > 0 && !isLandscape) {
    ctx.save();
    ctx.globalAlpha = bgFade * footerT;
    const footerY = height - 85 * s + (1 - footerT) * 20 * s;
    const pillW = 420 * s;
    const pillH = 40 * s;

    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    roundRect(ctx, centerX - pillW / 2, footerY - pillH / 2, pillW, pillH, 20 * s);
    ctx.fill();

    ctx.strokeStyle = 'rgba(255, 72, 0, 0.45)';
    ctx.lineWidth = 1.5 * s;
    roundRect(ctx, centerX - pillW / 2, footerY - pillH / 2, pillW, pillH, 20 * s);
    ctx.stroke();

    ctx.fillStyle = '#F8FAFC';
    ctx.font = `800 ${Math.round(14 * s)}px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('FUEL YOUR GREATNESS  •  ALLMAXNUTRITION.COM', centerX, footerY);
    ctx.restore();
  }

  ctx.restore();
}
