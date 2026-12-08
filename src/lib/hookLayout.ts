export interface HookLayoutInput {
  hookX: number;
  hookY: number;
  hookScale?: number;
  productX?: number;
  productY?: number;
  productScale?: number;
  hasProduct?: boolean;
}

export interface BoxAvoidInput {
  boxX: number;
  boxY: number;
  defaultWidthPct: number;
  boxHalfHPct: number;
  productX?: number;
  productY?: number;
  productScale?: number;
  hasProduct?: boolean;
  /** When true, keeps natural compact width up to the available width and shifts edge beside product */
  compactHalfWPct?: number;
}

export interface HookLayoutResult {
  centerX: number;
  centerY?: number;
  widthPct: number;
}

export interface ObstacleBox {
  x: number;
  y: number;
  halfW: number;
  halfH: number;
}

/**
 * Shared layout helper: checks if a box overlaps the product overlay in a 9:16 frame
 * and shrinks its available width (and shifts centerX) from the product's side.
 */
export function computeAvoidProductLayout({
  boxX,
  boxY,
  defaultWidthPct,
  boxHalfHPct,
  productX = 18,
  productY = 78,
  productScale = 0.5,
  hasProduct = true,
  compactHalfWPct,
}: BoxAvoidInput): HookLayoutResult {
  const halfDefaultW = defaultWidthPct / 2;
  const boxLeft = Math.max(4, boxX - halfDefaultW);
  const boxRight = Math.min(96, boxX + halfDefaultW);
  const defaultWidth = +(boxRight - boxLeft).toFixed(1);
  const defaultCenter = +((boxLeft + boxRight) / 2).toFixed(1);

  if (!hasProduct) {
    return { centerX: defaultCenter, centerY: boxY, widthPct: defaultWidth };
  }

  const boxTop = boxY - boxHalfHPct;
  const boxBottom = boxY + boxHalfHPct;

  const prodHalfW = productScale * 22.5;
  const prodHalfH = productScale * 12.66;
  const prodLeft = productX - prodHalfW;
  const prodRight = productX + prodHalfW;
  const prodTop = productY - prodHalfH;
  const prodBottom = productY + prodHalfH;

  const gapX = 2.5;
  const gapY = 2.0;

  const verticalOverlap = boxBottom + gapY > prodTop && boxTop - gapY < prodBottom;

  if (compactHalfWPct != null) {
    const compactLeft = Math.max(4, boxX - compactHalfWPct);
    const compactRight = Math.min(96, boxX + compactHalfWPct);
    const horizontalOverlap = compactRight > prodLeft - gapX && compactLeft < prodRight + gapX;

    if (!verticalOverlap || !horizontalOverlap) {
      return { centerX: boxX, centerY: boxY, widthPct: defaultWidthPct };
    }

    const rightSpace = 96 - (prodRight + gapX);
    const leftSpace = prodLeft - gapX - 4;

    if (rightSpace >= leftSpace) {
      const newLeft = Math.min(68, prodRight + gapX);
      const availWidth = Math.max(24, +(96 - newLeft).toFixed(1));
      const actualHalfW = Math.min(compactHalfWPct, availWidth / 2);
      const centerX = +Math.max(newLeft + actualHalfW, Math.min(96 - actualHalfW, boxX)).toFixed(1);
      return { centerX, centerY: boxY, widthPct: availWidth };
    }

    const newRight = Math.max(32, prodLeft - gapX);
    const availWidth = Math.max(24, +(newRight - 4).toFixed(1));
    const actualHalfW = Math.min(compactHalfWPct, availWidth / 2);
    const centerX = +Math.min(newRight - actualHalfW, Math.max(4 + actualHalfW, boxX)).toFixed(1);
    return { centerX, centerY: boxY, widthPct: availWidth };
  }

  const horizontalOverlap = boxRight > prodLeft - gapX && boxLeft < prodRight + gapX;
  if (!verticalOverlap || !horizontalOverlap) {
    return { centerX: defaultCenter, centerY: boxY, widthPct: defaultWidth };
  }

  const rightSpace = 96 - (prodRight + gapX);
  const leftSpace = prodLeft - gapX - 4;

  // Shrink from whichever side leaves more room on the opposite side
  if (rightSpace >= leftSpace) {
    const newLeft = Math.min(68, prodRight + gapX);
    const newRight = Math.max(newLeft + 26, Math.min(96, boxRight));
    const widthPct = +(newRight - newLeft).toFixed(1);
    const centerX = +(newLeft + widthPct / 2).toFixed(1);
    return { centerX, centerY: boxY, widthPct };
  }

  const newRight = Math.max(32, prodLeft - gapX);
  const newLeft = Math.min(newRight - 26, Math.max(4, boxLeft));
  const widthPct = +(newRight - newLeft).toFixed(1);
  const centerX = +(newLeft + widthPct / 2).toFixed(1);
  return { centerX, centerY: boxY, widthPct };
}

function boxesOverlap(
  ax: number,
  ay: number,
  aHalfW: number,
  aHalfH: number,
  b: ObstacleBox
): boolean {
  return (
    Math.abs(ax - b.x) < aHalfW + b.halfW + 1.5 &&
    Math.abs(ay - b.y) < aHalfH + b.halfH + 1.5
  );
}

function resolveWithObstacles(
  input: BoxAvoidInput,
  obstacles: ObstacleBox[]
): { centerX: number; centerY: number; widthPct: number } {
  const minY = input.boxHalfHPct + 2.2;
  const maxY = 100 - minY;
  const clampY = (y: number) => +Math.max(minY, Math.min(maxY, y)).toFixed(1);

  const evalAtY = (y: number) => {
    const res = computeAvoidProductLayout({ ...input, boxY: y });
    const halfW = input.compactHalfWPct ? Math.min(input.compactHalfWPct, res.widthPct / 2) : res.widthPct / 2;
    const hit = obstacles.some((obs) => boxesOverlap(res.centerX, y, halfW, input.boxHalfHPct, obs));
    return { centerX: res.centerX, centerY: y, widthPct: res.widthPct, hit };
  };

  const baseY = clampY(input.boxY);
  const baseEval = evalAtY(baseY);
  if (!baseEval.hit) {
    return { centerX: baseEval.centerX, centerY: baseEval.centerY, widthPct: baseEval.widthPct };
  }

  // Generate non-overlapping candidate Y positions above and below each obstacle
  const candidates: number[] = [];
  for (const obs of obstacles) {
    candidates.push(clampY(obs.y + obs.halfH + input.boxHalfHPct + 1.8));
    candidates.push(clampY(obs.y - obs.halfH - input.boxHalfHPct - 1.8));
  }
  candidates.sort((a, b) => Math.abs(a - baseY) - Math.abs(b - baseY));

  for (const cy of candidates) {
    const attempt = evalAtY(cy);
    if (!attempt.hit) {
      return { centerX: attempt.centerX, centerY: attempt.centerY, widthPct: attempt.widthPct };
    }
  }

  // Fallback: scan outward from baseY in 3% steps to find a clear slot
  for (let offset = 3; offset <= 85; offset += 3) {
    for (const dir of [1, -1]) {
      const cy = clampY(baseY + dir * offset);
      const attempt = evalAtY(cy);
      if (!attempt.hit) {
        return { centerX: attempt.centerX, centerY: attempt.centerY, widthPct: attempt.widthPct };
      }
    }
  }

  return { centerX: baseEval.centerX, centerY: baseEval.centerY, widthPct: baseEval.widthPct };
}

/**
 * Computes the hook banner center X (%) and width (%) in a 9:16 frame,
 * shrinking the banner from the side where an overlapping product sits.
 */
export function computeHookBoxLayout({
  hookX,
  hookY,
  hookScale = 1,
  productX = 18,
  productY = 78,
  productScale = 0.5,
  hasProduct = true,
}: HookLayoutInput): HookLayoutResult {
  return computeAvoidProductLayout({
    boxX: hookX,
    boxY: hookY,
    defaultWidthPct: 88,
    boxHalfHPct: 3.2 * Math.max(0.8, hookScale),
    productX,
    productY,
    productScale,
    hasProduct,
  });
}

export function computeSubtitleBoxLayout(params: {
  subtitleX: number;
  subtitleY: number;
  subtitleScale?: number;
  productX?: number;
  productY?: number;
  productScale?: number;
  hasProduct?: boolean;
  hookObstacle?: ObstacleBox | null;
}): { centerX: number; centerY: number; widthPct: number } {
  const obstacles: ObstacleBox[] = [];
  if (params.hookObstacle) obstacles.push(params.hookObstacle);
  return resolveWithObstacles(
    {
      boxX: params.subtitleX,
      boxY: params.subtitleY,
      defaultWidthPct: 86,
      boxHalfHPct: 3.4 * Math.max(0.8, params.subtitleScale ?? 1),
      productX: params.productX,
      productY: params.productY,
      productScale: params.productScale,
      hasProduct: params.hasProduct,
    },
    obstacles
  );
}

export function computePromoBoxLayout(params: {
  promoX: number;
  promoY: number;
  promoScale?: number;
  promoHalfWPct?: number;
  productX?: number;
  productY?: number;
  productScale?: number;
  hasProduct?: boolean;
  hookObstacle?: ObstacleBox | null;
  subtitleObstacle?: ObstacleBox | null;
}): { centerX: number; centerY: number; widthPct: number } {
  const scale = params.promoScale ?? 1;
  const obstacles: ObstacleBox[] = [];
  if (params.hookObstacle) obstacles.push(params.hookObstacle);
  if (params.subtitleObstacle) obstacles.push(params.subtitleObstacle);
  return resolveWithObstacles(
    {
      boxX: params.promoX,
      boxY: params.promoY,
      defaultWidthPct: 90,
      boxHalfHPct: 2.2 * Math.max(0.8, scale),
      compactHalfWPct: params.promoHalfWPct ?? Math.min(44, 21 * scale),
      productX: params.productX,
      productY: params.productY,
      productScale: params.productScale,
      hasProduct: params.hasProduct,
    },
    obstacles
  );
}
