import React from 'react';
import type { HostTier, PaperConfig, ThemeId, ThemeOption } from '../types/print';

export interface MuseumRuleItem {
  id: string;
  text: string;
}

export const THEME_OPTIONS: ThemeOption[] = [
  {
    id: 'ink-saver',
    name: 'Ink Saver',
    description: 'Crisp monochrome outline art for low-ink printing',
    isPro: false,
    swatchClasses: ['bg-[#FFFFFF]', 'bg-[#1E293B]', 'bg-[#94A3B8]'],
  },
  {
    id: 'gallery-blue-gold',
    name: 'Gallery Blue & Gold',
    description: 'Classic cobalt board, amber frame & spotlight glow',
    isPro: true,
    swatchClasses: ['bg-[#22294F]', 'bg-[#285EB0]', 'bg-[#D6851C]'],
  },
  {
    id: 'terracotta-modern',
    name: 'Terracotta Modern',
    description: 'Warm sand gallery board with terracotta frame',
    isPro: true,
    swatchClasses: ['bg-[#2B2320]', 'bg-[#F6EFE6]', 'bg-[#C65D3B]'],
  },
  {
    id: 'heritage-emerald',
    name: 'Heritage Emerald',
    description: 'Deep botanical green board & antique brass frame',
    isPro: true,
    swatchClasses: ['bg-[#162823]', 'bg-[#1E4D40]', 'bg-[#C99A3B]'],
  },
];

interface ThemeVectorPalette {
  isInkSaver: boolean;
  wallFill: string;
  frameOuterFill: string;
  frameInnerFill: string;
  frameStroke: string;
  boardFill: string;
  titleFill: string;
  titleShadowFill: string | null;
  badgeFill: string;
  badgeStroke: string | null;
  badgeTextFill: string;
  ruleTextFill: string;
  signatureFill: string;
  lampCord: string;
  lampSocket: string;
  lampSocketHighlight: string;
  lampShade: string;
  lampShadeShadow: string | null;
  lampOutline: string;
  lampUnderside: string;
  bulbFill: string;
  bulbCore: string;
  beamFill: string;
  beamOpacities: [number, number, number];
  skinFill: string;
  skinShadow: string;
  dressFill: string;
  dressStroke: string | null;
  hairFill: string;
  hairBunFill: string;
  hairHighlight: string;
  ribbonFill: string;
  ribbonFold: string;
  visitorOutline: string | null;
  watermarkFill: string;
  titleFont: string;
  bodyFont: string;
  signatureFont: string;
}

const THEME_PALETTES: Record<ThemeId, ThemeVectorPalette> = {
  'ink-saver': {
    isInkSaver: true,
    wallFill: '#FFFFFF',
    frameOuterFill: '#FFFFFF',
    frameInnerFill: '#F8FAFC',
    frameStroke: '#1E293B',
    boardFill: '#FFFFFF',
    titleFill: '#0F172A',
    titleShadowFill: null,
    badgeFill: '#FFFFFF',
    badgeStroke: '#0F172A',
    badgeTextFill: '#0F172A',
    ruleTextFill: '#1E293B',
    signatureFill: '#334155',
    lampCord: '#1E293B',
    lampSocket: '#1E293B',
    lampSocketHighlight: '#64748B',
    lampShade: '#FFFFFF',
    lampShadeShadow: null,
    lampOutline: '#1E293B',
    lampUnderside: '#F8FAFC',
    bulbFill: '#E2E8F0',
    bulbCore: '#FFFFFF',
    beamFill: '#94A3B8',
    beamOpacities: [0, 0, 0],
    skinFill: '#FFFFFF',
    skinShadow: '#F1F5F9',
    dressFill: '#F8FAFC',
    dressStroke: '#1E293B',
    hairFill: '#FFFFFF',
    hairBunFill: '#F8FAFC',
    hairHighlight: '#475569',
    ribbonFill: '#E2E8F0',
    ribbonFold: '#1E293B',
    visitorOutline: '#1E293B',
    watermarkFill: '#94A3B8',
    titleFont: '"Helvetica", Arial, sans-serif',
    bodyFont: '"Helvetica", Arial, sans-serif',
    signatureFont: '"Times", Georgia, serif',
  },
  'gallery-blue-gold': {
    isInkSaver: false,
    wallFill: '#22294F',
    frameOuterFill: '#D6851C',
    frameInnerFill: '#B96C11',
    frameStroke: '#2A1D12',
    boardFill: '#285EB0',
    titleFill: '#FFFFFF',
    titleShadowFill: '#163566',
    badgeFill: '#FCD74A',
    badgeStroke: null,
    badgeTextFill: '#1B2438',
    ruleTextFill: '#FFFFFF',
    signatureFill: '#FFFFFF',
    lampCord: '#101426',
    lampSocket: '#2B2F3B',
    lampSocketHighlight: '#595F70',
    lampShade: '#C9CDD6',
    lampShadeShadow: '#B3B8C4',
    lampOutline: '#9FA5B5',
    lampUnderside: '#F4DFC8',
    bulbFill: '#F8D45C',
    bulbCore: '#FFF3B8',
    beamFill: '#FFFFFF',
    beamOpacities: [0.06, 0.055, 0.045],
    skinFill: '#DCA885',
    skinShadow: '#C7906D',
    dressFill: '#ECE2D3',
    dressStroke: null,
    hairFill: '#56473C',
    hairBunFill: '#4C3E34',
    hairHighlight: '#E3D9CD',
    ribbonFill: '#AE605C',
    ribbonFold: '#874441',
    visitorOutline: null,
    watermarkFill: '#94A3B8',
    titleFont: '"Helvetica", Arial, sans-serif',
    bodyFont: '"Helvetica", Arial, sans-serif',
    signatureFont: '"Times", Georgia, serif',
  },
  'terracotta-modern': {
    isInkSaver: false,
    wallFill: '#2B2320',
    frameOuterFill: '#C65D3B',
    frameInnerFill: '#9F4529',
    frameStroke: '#2E1810',
    boardFill: '#F6EFE6',
    titleFill: '#2B2320',
    titleShadowFill: '#DFD0BF',
    badgeFill: '#C65D3B',
    badgeStroke: null,
    badgeTextFill: '#FAF5EE',
    ruleTextFill: '#332824',
    signatureFill: '#7D3B26',
    lampCord: '#171210',
    lampSocket: '#3D312C',
    lampSocketHighlight: '#6E5D55',
    lampShade: '#E0C8B1',
    lampShadeShadow: '#CCB096',
    lampOutline: '#B3967C',
    lampUnderside: '#FAF0E1',
    bulbFill: '#F5C451',
    bulbCore: '#FFF3C4',
    beamFill: '#FFF4E0',
    beamOpacities: [0.06, 0.05, 0.04],
    skinFill: '#D9A17E',
    skinShadow: '#C08764',
    dressFill: '#E5DCCD',
    dressStroke: null,
    hairFill: '#3D2E27',
    hairBunFill: '#332620',
    hairHighlight: '#D4C3B4',
    ribbonFill: '#6B7D63',
    ribbonFold: '#4E5D47',
    visitorOutline: null,
    watermarkFill: '#94A3B8',
    titleFont: '"Helvetica", Arial, sans-serif',
    bodyFont: '"Helvetica", Arial, sans-serif',
    signatureFont: '"Times", Georgia, serif',
  },
  'heritage-emerald': {
    isInkSaver: false,
    wallFill: '#162823',
    frameOuterFill: '#C99A3B',
    frameInnerFill: '#A17825',
    frameStroke: '#241B0A',
    boardFill: '#1E4D40',
    titleFill: '#FAF6EC',
    titleShadowFill: '#112E26',
    badgeFill: '#E8C66A',
    badgeStroke: null,
    badgeTextFill: '#162823',
    ruleTextFill: '#F6F1E3',
    signatureFill: '#E8C66A',
    lampCord: '#0C1714',
    lampSocket: '#3B321E',
    lampSocketHighlight: '#73623B',
    lampShade: '#D7C59B',
    lampShadeShadow: '#C2AD7D',
    lampOutline: '#A69262',
    lampUnderside: '#F8ECD4',
    bulbFill: '#F8D45C',
    bulbCore: '#FFF5C4',
    beamFill: '#FFF9E8',
    beamOpacities: [0.06, 0.05, 0.04],
    skinFill: '#DBA886',
    skinShadow: '#C48F6C',
    dressFill: '#EFE6D5',
    dressStroke: null,
    hairFill: '#4A3B31',
    hairBunFill: '#3F3229',
    hairHighlight: '#DED2C1',
    ribbonFill: '#9E4B56',
    ribbonFold: '#78343E',
    visitorOutline: null,
    watermarkFill: '#94A3B8',
    titleFont: '"Helvetica", Arial, sans-serif',
    bodyFont: '"Helvetica", Arial, sans-serif',
    signatureFont: '"Times", Georgia, serif',
  },
};

function estimateTextWidth(text: string, fontSize: number, isBold = false): number {
  let units = 0;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (ch === ' ') {
      units += 0.28;
    } else if ('ilIjtfr.,!:\'"|;()[]'.includes(ch)) {
      units += 0.31;
    } else if ('mwMWGOQ@%&'.includes(ch)) {
      units += 0.84;
    } else if (ch >= 'A' && ch <= 'Z') {
      units += 0.67;
    } else if (ch >= '0' && ch <= '9') {
      units += 0.56;
    } else {
      units += 0.53;
    }
  }
  return units * fontSize * (isBold ? 1.07 : 1);
}

function wrapRuleText(text: string, maxWidthPt: number, fontSize: number, maxLines = 3): string[] {
  const cleaned = text.trim().replace(/\s+/g, ' ');
  if (!cleaned) {
    return [''];
  }

  const words = cleaned.split(' ');
  const lines: string[] = [];
  let current = '';

  const pushWordForced = (word: string) => {
    let chunk = '';
    for (let i = 0; i < word.length; i += 1) {
      const candidate = chunk + word[i];
      if (chunk && estimateTextWidth(candidate, fontSize) > maxWidthPt) {
        lines.push(chunk);
        chunk = word[i];
      } else {
        chunk = candidate;
      }
    }
    current = chunk;
  };

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (estimateTextWidth(candidate, fontSize) <= maxWidthPt) {
      current = candidate;
    } else if (!current) {
      pushWordForced(word);
    } else {
      lines.push(current);
      if (estimateTextWidth(word, fontSize) > maxWidthPt) {
        pushWordForced(word);
      } else {
        current = word;
      }
    }
  }

  if (current) {
    lines.push(current);
  }

  if (lines.length <= maxLines) {
    return lines;
  }

  const clamped = lines.slice(0, maxLines);
  let last = clamped[maxLines - 1];
  while (last.length > 3 && estimateTextWidth(`${last}…`, fontSize) > maxWidthPt) {
    last = last.slice(0, -1).trimEnd();
  }
  clamped[maxLines - 1] = `${last}…`;
  return clamped;
}

interface ComputedRuleLayout {
  index: number;
  id: string;
  lines: string[];
  badgeCy: number;
  firstLineY: number;
  lineHeight: number;
}

function computeRulesLayout(
  rules: MuseumRuleItem[],
  startY: number,
  endY: number,
  textStartX: number,
  fullMaxWidth: number,
  narrowMaxWidth: number,
  visitorZoneTopY: number,
  showVisitor: boolean
): {
  fontSize: number;
  badgeRadius: number;
  items: ComputedRuleLayout[];
} {
  const availableH = Math.max(180, endY - startY);
  const count = Math.max(1, rules.length);

  // Starting typography profile tuned for 3–8 rules
  let fontSize = count <= 4 ? 16.5 : count <= 6 ? 15.2 : count === 7 ? 14.0 : 12.8;
  let badgeRadius = count <= 4 ? 18.5 : count <= 6 ? 17.5 : count === 7 ? 15.5 : 14.2;
  let minGap = count <= 4 ? 26 : count <= 6 ? 19 : count === 7 ? 15 : 12;

  const buildAttempt = (fs: number, br: number, gap: number) => {
    const lineHeight = fs * 1.32;
    let cursorY = startY;
    const rows: {
      index: number;
      id: string;
      lines: string[];
      rowTop: number;
      rowHeight: number;
    }[] = [];

    for (let i = 0; i < rules.length; i += 1) {
      const rule = rules[i];
      // Estimate whether this rule overlaps the lower-right visitor zone
      const estimatedBottom = cursorY + Math.max(br * 2, lineHeight * 2);
      const isInVisitorZone = showVisitor && estimatedBottom >= visitorZoneTopY;
      const maxWidth = isInVisitorZone ? narrowMaxWidth : fullMaxWidth;
      const maxLines = count >= 8 ? 2 : 3;
      const lines = wrapRuleText(rule.text || `Rule ${i + 1}`, maxWidth, fs, maxLines);
      const textBlockH = lines.length * lineHeight;
      const rowHeight = Math.max(br * 2, textBlockH);
      rows.push({
        index: i,
        id: rule.id,
        lines,
        rowTop: cursorY,
        rowHeight,
      });
      cursorY += rowHeight + gap;
    }

    const totalUsed = cursorY - gap - startY;
    return { rows, totalUsed, lineHeight };
  };

  let attempt = buildAttempt(fontSize, badgeRadius, minGap);

  // Step down smoothly if rules exceed available vertical room
  for (let iter = 0; iter < 8 && attempt.totalUsed > availableH; iter += 1) {
    fontSize = Math.max(11.2, fontSize - 0.8);
    badgeRadius = Math.max(12.5, badgeRadius - 0.7);
    minGap = Math.max(8, minGap - 2);
    attempt = buildAttempt(fontSize, badgeRadius, minGap);
  }

  // Distribute leftover breathing room cleanly between rows (capped so 3 rules stay cohesive)
  const extraSpace = Math.max(0, availableH - attempt.totalUsed);
  const perGapBonus = count > 1 ? Math.min(20, extraSpace / (count + 0.6)) : 0;
  const topOffset = Math.min(18, extraSpace * 0.14);

  let y = startY + topOffset;
  const items: ComputedRuleLayout[] = attempt.rows.map((row) => {
    const textBlockH = row.lines.length * attempt.lineHeight;
    const rowMidY = y + row.rowHeight / 2;
    const badgeCy = row.lines.length >= 3 ? y + badgeRadius + 2 : rowMidY;
    const textTopY =
      row.lines.length === 1
        ? rowMidY + fontSize * 0.34
        : y + (row.rowHeight - textBlockH) / 2 + fontSize * 0.88;

    const item: ComputedRuleLayout = {
      index: row.index,
      id: row.id,
      lines: row.lines,
      badgeCy,
      firstLineY: textTopY,
      lineHeight: attempt.lineHeight,
    };

    y += row.rowHeight + minGap + perGapBonus;
    return item;
  });

  return { fontSize, badgeRadius, items };
}

export interface MuseumRulesCanvasProps {
  title: string;
  venueName: string;
  rules: MuseumRuleItem[];
  showSpotlights: boolean;
  showVisitor: boolean;
  paper: PaperConfig;
  themeId: ThemeId;
  hostTier?: HostTier;
  sheetWidthClass?: string;
  onRegisterSvg: (pageIndex: number, el: SVGSVGElement | null) => void;
}

export function MuseumRulesCanvas({
  title,
  venueName,
  rules,
  showSpotlights,
  showVisitor,
  paper,
  themeId,
  hostTier = 'free',
  sheetWidthClass = 'sheet-fit-letter',
  onRegisterSvg,
}: MuseumRulesCanvasProps) {
  const palette = THEME_PALETTES[themeId];
  const activeTheme =
    THEME_OPTIONS.find((option) => option.id === themeId) ?? THEME_OPTIONS[0];
  const showFreeWatermark = hostTier !== 'pro' && !activeTheme.isPro;

  const { widthPt, heightPt } = paper;
  const centerX = widthPt / 2;

  // Frame and inner gallery board geometry (cleanly respecting 36pt printable safe margins)
  const frameX = 44;
  const frameW = widthPt - frameX * 2;
  const frameTop = showSpotlights ? 132 : 48;
  const frameBottom = heightPt - 46;
  const frameH = frameBottom - frameTop;

  const outerMold = 14;
  const innerBevel = 13;
  const totalFrameBorder = outerMold + innerBevel;

  const boardX = frameX + totalFrameBorder;
  const boardY = frameTop + totalFrameBorder;
  const boardW = frameW - totalFrameBorder * 2;
  const boardH = frameH - totalFrameBorder * 2;
  const boardRight = boardX + boardW;
  const boardBottom = boardY + boardH;

  // Headline sizing (uppercase bold, auto-scaled to fit cleanly inside the board)
  const cleanTitle = (title.trim() || 'MUSEUM RULES').toUpperCase();
  const maxTitleWidth = boardW - 44;
  let titleFontSize = 37;
  while (
    titleFontSize > 20 &&
    estimateTextWidth(cleanTitle, titleFontSize, true) + cleanTitle.length * 1.4 > maxTitleWidth
  ) {
    titleFontSize -= 1.5;
  }
  const titleY = boardY + 62;

  // Venue name signature at bottom-left of board
  const cleanVenue = venueName.trim();
  const hasVenue = cleanVenue.length > 0;

  // Foreground visitor anchor & safe collision box
  const visitorScale = paper.id === 'a4' ? 0.96 : 1.0;
  const visitorLocalW = 260;
  const visitorLocalH = 300;
  const visitorTx = widthPt - visitorLocalW * visitorScale;
  const visitorTy = heightPt - visitorLocalH * visitorScale;
  // Rules entering below this Y wrap cleanly to the left of the visitor's hair & bow
  const visitorZoneTopY = visitorTy + 34 * visitorScale;

  // Rules layout region inside board
  const badgeCx = boardX + 46;
  const textStartX = boardX + 84;
  const fullRuleMaxW = boardRight - 30 - textStartX;
  const narrowRuleMaxW = Math.max(150, visitorTx + 44 * visitorScale - textStartX);

  const rulesStartY = titleY + 34;
  const rulesEndY = hasVenue ? boardBottom - 62 : boardBottom - 26;

  const rulesLayout = computeRulesLayout(
    rules,
    rulesStartY,
    rulesEndY,
    textStartX,
    fullRuleMaxW,
    narrowRuleMaxW,
    visitorZoneTopY,
    showVisitor
  );

  // Venue signature sizing (never collides with bottom-right visitor)
  const venueMaxWidth = showVisitor
    ? Math.max(140, visitorTx + 48 * visitorScale - (boardX + 28))
    : boardW - 56;
  let venueFontSize = 21;
  while (venueFontSize > 13 && estimateTextWidth(cleanVenue, venueFontSize, false) > venueMaxWidth) {
    venueFontSize -= 1;
  }

  // Three hanging gallery spotlights
  const lampXs = [widthPt * 0.27, centerX, widthPt * 0.73];
  const lampRimY = 82;

  const aspectClass =
    paper.id === 'a4' ? 'aspect-[595.28/841.89]' : 'aspect-[612/792]';

  return (
    <div
      className={`print-sheet-frame mx-auto shrink-0 overflow-hidden ${aspectClass} ${sheetWidthClass} bg-white shadow-[0_12px_32px_rgba(15,23,42,0.12),0_2px_6px_rgba(15,23,42,0.06)] ring-1 ring-slate-900/8`}
    >
      <svg
        ref={(el) => onRegisterSvg(0, el)}
        xmlns="http://www.w3.org/2000/svg"
        width={widthPt}
        height={heightPt}
        viewBox={`0 0 ${widthPt} ${heightPt}`}
        preserveAspectRatio="xMidYMid meet"
        className="w-full h-auto block"
        role="img"
        aria-label={`${cleanTitle} printable flyer`}
      >
        {/* 1. Gallery Wall Background */}
        <rect x={0} y={0} width={widthPt} height={heightPt} fill={palette.wallFill} />

        {/* 2. Mitered Wooden Picture Frame & Gallery Board */}
        <g>
          {/* Outer Molding */}
          <rect
            x={frameX}
            y={frameTop}
            width={frameW}
            height={frameH}
            fill={palette.frameOuterFill}
            stroke={palette.frameStroke}
            strokeWidth={palette.isInkSaver ? 1.5 : 1}
          />
          {/* Inner Bevel Molding */}
          <rect
            x={frameX + outerMold}
            y={frameTop + outerMold}
            width={frameW - outerMold * 2}
            height={frameH - outerMold * 2}
            fill={palette.frameInnerFill}
            stroke={palette.frameStroke}
            strokeWidth={palette.isInkSaver ? 1 : 0.9}
          />
          {/* Corner Miter Lines */}
          <line
            x1={frameX}
            y1={frameTop}
            x2={boardX}
            y2={boardY}
            stroke={palette.frameStroke}
            strokeWidth={0.85}
          />
          <line
            x1={frameX + frameW}
            y1={frameTop}
            x2={boardRight}
            y2={boardY}
            stroke={palette.frameStroke}
            strokeWidth={0.85}
          />
          <line
            x1={frameX}
            y1={frameBottom}
            x2={boardX}
            y2={boardBottom}
            stroke={palette.frameStroke}
            strokeWidth={0.85}
          />
          <line
            x1={frameX + frameW}
            y1={frameBottom}
            x2={boardRight}
            y2={boardBottom}
            stroke={palette.frameStroke}
            strokeWidth={0.85}
          />
          {/* Inner Gallery Board */}
          <rect
            x={boardX}
            y={boardY}
            width={boardW}
            height={boardH}
            fill={palette.boardFill}
            stroke={palette.frameStroke}
            strokeWidth={palette.isInkSaver ? 1.2 : 0.9}
          />
        </g>

        {/* 3. Gallery Spotlight Beams (Stepped flat polygons for 100% svg2pdf.js safety) */}
        {showSpotlights ? (
          <g>
            {lampXs.map((cx, idx) =>
              palette.isInkSaver ? (
                <g key={`beam-ink-${idx}`}>
                  <line
                    x1={cx - 26}
                    y1={lampRimY + 11}
                    x2={cx - 48}
                    y2={frameTop + 26}
                    stroke={palette.beamFill}
                    strokeWidth={0.9}
                    strokeDasharray="3 4"
                  />
                  <line
                    x1={cx}
                    y1={lampRimY + 13}
                    x2={cx}
                    y2={frameTop + 24}
                    stroke={palette.beamFill}
                    strokeWidth={0.9}
                    strokeDasharray="3 4"
                  />
                  <line
                    x1={cx + 26}
                    y1={lampRimY + 11}
                    x2={cx + 48}
                    y2={frameTop + 26}
                    stroke={palette.beamFill}
                    strokeWidth={0.9}
                    strokeDasharray="3 4"
                  />
                </g>
              ) : (
                <g key={`beam-color-${idx}`}>
                  {/* Outer wide soft wash */}
                  <polygon
                    points={`${cx - 37},${lampRimY + 2} ${cx + 37},${lampRimY + 2} ${cx + 76},${boardY + 62} ${cx - 76},${boardY + 62}`}
                    fill={palette.beamFill}
                    fillOpacity={palette.beamOpacities[2]}
                  />
                  {/* Middle wash */}
                  <polygon
                    points={`${cx - 35},${lampRimY + 2} ${cx + 35},${lampRimY + 2} ${cx + 62},${boardY + 26} ${cx - 62},${boardY + 26}`}
                    fill={palette.beamFill}
                    fillOpacity={palette.beamOpacities[1]}
                  />
                  {/* Upper brighter cone near bulb */}
                  <polygon
                    points={`${cx - 33},${lampRimY + 2} ${cx + 33},${lampRimY + 2} ${cx + 50},${frameTop + 14} ${cx - 50},${frameTop + 14}`}
                    fill={palette.beamFill}
                    fillOpacity={palette.beamOpacities[0]}
                  />
                </g>
              )
            )}
          </g>
        ) : null}

        {/* 4. Three Hanging Pendant Lamps */}
        {showSpotlights ? (
          <g>
            {lampXs.map((cx, idx) => (
              <g key={`lamp-${idx}`}>
                {/* Ceiling Cord */}
                <line
                  x1={cx}
                  y1={0}
                  x2={cx}
                  y2={25}
                  stroke={palette.lampCord}
                  strokeWidth={2.2}
                />
                {/* Socket Collar */}
                <rect
                  x={cx - 5.5}
                  y={23}
                  width={11}
                  height={6}
                  rx={1.5}
                  fill={palette.lampSocket}
                />
                {/* Tapered Socket Housing */}
                <path
                  d={`M ${cx - 7.5} 28 L ${cx + 7.5} 28 L ${cx + 11.5} 46 L ${cx - 11.5} 46 Z`}
                  fill={palette.lampSocket}
                />
                {/* Socket Subtle Highlight */}
                <path
                  d={`M ${cx - 4.5} 30 L ${cx - 1.5} 30 L ${cx - 3} 44 L ${cx - 6.8} 44 Z`}
                  fill={palette.lampSocketHighlight}
                />
                {/* Dome Shade */}
                <path
                  d={`M ${cx - 38} ${lampRimY} C ${cx - 38} 52, ${cx - 21} 44, ${cx} 44 C ${cx + 21} 44, ${cx + 38} 52, ${cx + 38} ${lampRimY} Z`}
                  fill={palette.lampShade}
                  stroke={palette.lampOutline}
                  strokeWidth={palette.isInkSaver ? 1.4 : 0.5}
                />
                {/* Right-side Flat Volumetric Shading on Dome */}
                {palette.lampShadeShadow ? (
                  <path
                    d={`M ${cx + 4} 44.3 C ${cx + 22} 45.2, ${cx + 38} 53, ${cx + 38} ${lampRimY} L ${cx + 16} ${lampRimY} C ${cx + 17} 56, ${cx + 10} 47, ${cx + 4} 44.3 Z`}
                    fill={palette.lampShadeShadow}
                  />
                ) : null}
                {/* Elliptical Lamp Opening */}
                <ellipse
                  cx={cx}
                  cy={lampRimY}
                  rx={38}
                  ry={9.5}
                  fill={palette.lampUnderside}
                  stroke={palette.lampOutline}
                  strokeWidth={palette.isInkSaver ? 1.2 : 0.45}
                />
                {/* Warm Bulb */}
                <path
                  d={`M ${cx - 8} ${lampRimY - 4} C ${cx - 8} ${lampRimY + 3.5}, ${cx - 4.5} ${lampRimY + 7}, ${cx} ${lampRimY + 7} C ${cx + 4.5} ${lampRimY + 7}, ${cx + 8} ${lampRimY + 3.5}, ${cx + 8} ${lampRimY - 4} Z`}
                  fill={palette.bulbFill}
                  stroke={palette.isInkSaver ? palette.lampOutline : 'none'}
                  strokeWidth={palette.isInkSaver ? 0.9 : 0}
                />
                <circle cx={cx} cy={lampRimY + 1.5} r={3.2} fill={palette.bulbCore} />
              </g>
            ))}
          </g>
        ) : null}

        {/* 5. Poster Headline */}
        <g>
          {palette.titleShadowFill ? (
            <text
              x={centerX + 2.4}
              y={titleY + 2.8}
              fill={palette.titleShadowFill}
              fontFamily={palette.titleFont}
              fontSize={titleFontSize}
              fontWeight={800}
              letterSpacing={1.4}
              textAnchor="middle"
              dominantBaseline="alphabetic"
            >
              {cleanTitle}
            </text>
          ) : null}
          <text
            x={centerX}
            y={titleY}
            fill={palette.titleFill}
            fontFamily={palette.titleFont}
            fontSize={titleFontSize}
            fontWeight={800}
            letterSpacing={1.4}
            textAnchor="middle"
            dominantBaseline="alphabetic"
          >
            {cleanTitle}
          </text>
          {palette.isInkSaver ? (
            <line
              x1={boardX + 36}
              y1={titleY + 15}
              x2={boardRight - 36}
              y2={titleY + 15}
              stroke={palette.frameStroke}
              strokeWidth={1.1}
            />
          ) : null}
        </g>

        {/* 6. Numbered Museum Rules */}
        <g>
          {rulesLayout.items.map((item) => (
            <g key={item.id}>
              {/* Number Badge */}
              <circle
                cx={badgeCx}
                cy={item.badgeCy}
                r={rulesLayout.badgeRadius}
                fill={palette.badgeFill}
                stroke={palette.badgeStroke ?? 'none'}
                strokeWidth={palette.badgeStroke ? 1.4 : 0}
              />
              <text
                x={badgeCx}
                y={item.badgeCy + rulesLayout.fontSize * 0.31}
                fill={palette.badgeTextFill}
                fontFamily={palette.bodyFont}
                fontSize={Math.max(10.5, rulesLayout.fontSize * 0.88)}
                fontWeight={700}
                textAnchor="middle"
                dominantBaseline="alphabetic"
              >
                {`${item.index + 1}.`}
              </text>

              {/* Wrapped Rule Copy (individual <text> lines for 100% svg2pdf.js reliability) */}
              {item.lines.map((line, lineIdx) => (
                <text
                  key={`${item.id}-line-${lineIdx}`}
                  x={textStartX}
                  y={item.firstLineY + lineIdx * item.lineHeight}
                  fill={palette.ruleTextFill}
                  fontFamily={palette.bodyFont}
                  fontSize={rulesLayout.fontSize}
                  fontWeight={400}
                  textAnchor="start"
                  dominantBaseline="alphabetic"
                >
                  {line}
                </text>
              ))}
            </g>
          ))}
        </g>

        {/* 7. Bottom-Left Venue Signature */}
        {hasVenue ? (
          <text
            x={boardX + 28}
            y={boardBottom - 24}
            fill={palette.signatureFill}
            fontFamily={palette.signatureFont}
            fontSize={venueFontSize}
            fontWeight={700}
            fontStyle="italic"
            letterSpacing={0.3}
            textAnchor="start"
            dominantBaseline="alphabetic"
          >
            {cleanVenue}
          </text>
        ) : null}

        {/* 8. Foreground Museum Visitor Illustration (Bottom-Right) */}
        {showVisitor ? (
          <g transform={`translate(${visitorTx}, ${visitorTy}) scale(${visitorScale})`}>
            {/* Neck & Shoulders Silhouette */}
            <path
              d="M 18 300 C 20 264, 28 242, 56 232 C 80 223, 102 220, 108 206 L 111 174 L 166 174 L 170 208 C 176 220, 198 223, 224 230 C 244 235, 255 241, 260 248 L 260 300 Z"
              fill={palette.skinFill}
              stroke={palette.visitorOutline ?? 'none'}
              strokeWidth={palette.visitorOutline ? 1.4 : 0}
            />

            {/* Subtle Neck Shadow Beneath Hairline */}
            <path
              d="M 111 182 C 126 196, 152 197, 168 184 L 169 201 C 151 208, 125 207, 110 198 Z"
              fill={palette.skinShadow}
            />

            {/* Sleeveless Gallery Dress Straps & Scooped Back */}
            <path
              d="M 65 231 L 72 230 L 76 266 C 102 296, 178 296, 214 265 L 222 230 L 229 232 L 234 268 L 243 300 L 52 300 L 60 268 Z"
              fill={palette.dressFill}
              stroke={palette.dressStroke ?? 'none'}
              strokeWidth={palette.dressStroke ? 1.25 : 0}
            />

            {/* Cheek / Left Jawline Peek Looking Up at Frame */}
            <path
              d="M 85 138 C 79 156, 82 178, 92 188 C 100 194, 110 191, 114 181 L 110 142 Z"
              fill={palette.skinFill}
              stroke={palette.visitorOutline ?? 'none'}
              strokeWidth={palette.visitorOutline ? 1.2 : 0}
            />

            {/* Loose Left Hair Wisps */}
            <path
              d="M 68 86 C 54 102, 48 122, 54 140 C 57 125, 64 114, 74 108 Z"
              fill={palette.hairFill}
              stroke={palette.visitorOutline ?? 'none'}
              strokeWidth={palette.visitorOutline ? 1.1 : 0}
            />
            <path
              d="M 83 162 C 77 174, 78 188, 86 198 C 84 188, 84 176, 89 168 Z"
              fill={palette.hairFill}
            />

            {/* Low Sculpted Hair Bun (Lower Right) */}
            <path
              d="M 148 148 C 166 130, 204 134, 214 160 C 222 182, 206 206, 180 208 C 154 210, 138 192, 140 168 Z"
              fill={palette.hairBunFill}
              stroke={palette.visitorOutline ?? 'none'}
              strokeWidth={palette.visitorOutline ? 1.35 : 0}
            />

            {/* Main Voluminous Crown Hair */}
            <path
              d="M 74 96 C 69 72, 86 50, 112 46 C 128 36, 158 37, 178 52 C 204 62, 218 86, 214 118 C 211 136, 201 149, 186 156 C 164 164, 136 169, 108 164 C 89 160, 76 144, 74 124 Z"
              fill={palette.hairFill}
              stroke={palette.visitorOutline ?? 'none'}
              strokeWidth={palette.visitorOutline ? 1.4 : 0}
            />

            {/* Illustrative Hair Strands & Bun Swirls */}
            <g
              fill="none"
              stroke={palette.hairHighlight}
              strokeWidth={1.35}
              strokeLinecap="round"
            >
              <path d="M 96 68 C 88 94, 92 122, 104 146" />
              <path d="M 115 58 C 110 88, 116 118, 128 144" />
              <path d="M 134 55 C 138 82, 148 106, 158 130" />
              <path d="M 156 58 C 166 80, 176 102, 182 126" />
              <path d="M 182 72 C 194 90, 198 110, 194 132" />
              <path d="M 162 164 C 174 156, 196 160, 198 176 C 200 190, 184 198, 168 194" />
              <path d="M 171 171 C 181 167, 190 172, 188 182 C 186 189, 176 190, 169 186" />
            </g>

            {/* Hair Ribbon Bow — Left Draped Tail */}
            <path
              d="M 154 144 C 142 168, 132 192, 124 218 L 138 228 C 149 204, 158 178, 166 150 Z"
              fill={palette.ribbonFill}
              stroke={palette.visitorOutline ?? 'none'}
              strokeWidth={palette.visitorOutline ? 1.2 : 0}
            />

            {/* Hair Ribbon Bow — Right Draped Tail */}
            <path
              d="M 176 138 C 202 140, 224 144, 240 156 C 242 168, 244 176, 250 183 C 231 182, 212 174, 184 162 Z"
              fill={palette.ribbonFill}
              stroke={palette.visitorOutline ?? 'none'}
              strokeWidth={palette.visitorOutline ? 1.2 : 0}
            />

            {/* Hair Ribbon Bow — Left Pleated Loop */}
            <path
              d="M 156 138 C 132 142, 108 160, 99 180 C 110 192, 124 198, 136 198 C 148 184, 158 164, 165 147 Z"
              fill={palette.ribbonFill}
              stroke={palette.visitorOutline ?? 'none'}
              strokeWidth={palette.visitorOutline ? 1.25 : 0}
            />

            {/* Hair Ribbon Bow — Right Pleated Loop */}
            <path
              d="M 167 132 C 174 114, 190 100, 206 102 C 218 108, 226 122, 226 136 C 210 144, 190 146, 174 144 Z"
              fill={palette.ribbonFill}
              stroke={palette.visitorOutline ?? 'none'}
              strokeWidth={palette.visitorOutline ? 1.25 : 0}
            />

            {/* Ribbon Center Knot */}
            <path
              d="M 154 134 C 160 128, 170 128, 176 136 C 179 144, 174 152, 164 153 C 156 152, 151 144, 154 134 Z"
              fill={palette.ribbonFill}
              stroke={palette.ribbonFold}
              strokeWidth={1.15}
            />

            {/* Ribbon Fold Crease Details */}
            <g
              fill="none"
              stroke={palette.ribbonFold}
              strokeWidth={1.1}
              strokeLinecap="round"
            >
              <path d="M 154 144 C 141 153, 128 164, 118 175" />
              <path d="M 158 148 C 148 160, 139 172, 133 184" />
              <path d="M 174 134 C 187 125, 198 119, 209 116" />
              <path d="M 176 139 C 191 134, 204 132, 215 131" />
              <path d="M 159 138 C 164 140, 169 143, 172 148" />
            </g>
          </g>
        ) : null}

        {/* 9. Conditional Free-Tier Centered Footer Watermark (Ink Saver Free only) */}
        {showFreeWatermark ? (
          <text
            x={centerX}
            y={heightPt - 18}
            fill={palette.watermarkFill}
            fontFamily={palette.bodyFont}
            fontSize={8.5}
            fontWeight={400}
            letterSpacing={0.45}
            textAnchor="middle"
            dominantBaseline="alphabetic"
          >
            PrintReadyTool.com
          </text>
        ) : null}
      </svg>
    </div>
  );
}
