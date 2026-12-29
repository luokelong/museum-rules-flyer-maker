import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Download,
  Loader2,
  Lock,
  Plus,
  Trash2,
} from 'lucide-react';
import { WorkspaceLayout } from './components/WorkspaceLayout';
import {
  MuseumRulesCanvas,
  THEME_OPTIONS,
  type MuseumRuleItem,
} from './components/MuseumRulesCanvas';
import type { HostContext, HostTier, PaperSize, ThemeId, ToastNotice } from './types/print';
import {
  DEFAULT_HOST_CONTEXT,
  EXPORT_FALLBACK_TIMEOUT_MS,
  PAPER_CONFIGS,
  createExportRequestId,
  exportSvgStream,
  formatBytes,
  hasReceivedHostInit,
  isStandaloneWindow,
  subscribeExportComplete,
  subscribeHostInit,
} from './utils/printBridge';
import { buildStorageKey, usePersistedFormState } from './utils/formStorage';

const TOOL_SLUG = 'museum-rules-flyer-maker';
const FORM_STORAGE_KEY = buildStorageKey(TOOL_SLUG, 1);
const SHEET_PAGE_COUNT = 1;
const MIN_RULES = 3;
const MAX_RULES = 8;
const MAX_TITLE_LEN = 36;
const MAX_VENUE_LEN = 40;
const MAX_RULE_LEN = 90;

interface VenuePreset {
  id: string;
  label: string;
  title: string;
  venueName: string;
  rules: string[];
}

const VENUE_PRESETS: VenuePreset[] = [
  {
    id: 'art-museum',
    label: 'Art Museum',
    title: 'MUSEUM RULES',
    venueName: 'City Art Museum',
    rules: [
      'DO NOT touch the displays or artifacts.',
      'DO NOT eat or drink in the galleries.',
      'DO NOT run in the museum.',
      'Flash photography is NOT allowed.',
      'DO NOT climb on any displays.',
      'Keep a distance between yourself and the displays.',
    ],
  },
  {
    id: 'history-museum',
    label: 'History Museum',
    title: 'MUSEUM RULES',
    venueName: 'Heritage History Museum',
    rules: [
      'Please do not touch artifacts, cases, or historic textiles.',
      'Food, drinks, and gum are not allowed in exhibit halls.',
      'Use quiet voices so all guests can enjoy the galleries.',
      'Turn off camera flash when photographing exhibits.',
      'Check large backpacks and umbrellas at the front desk.',
      'Children under 12 must remain with an adult at all times.',
    ],
  },
  {
    id: 'science-center',
    label: 'Science Center',
    title: 'DISCOVERY RULES',
    venueName: 'Metro Science Center',
    rules: [
      'Hands-on exhibits are welcome—please use equipment gently.',
      'Walk safely through all labs and exhibition halls.',
      'Keep food and beverages inside the designated cafe area.',
      'Wait your turn and share interactive stations with others.',
      'Follow staff instructions during live demonstrations.',
      'Stay behind safety barriers near active displays.',
    ],
  },
  {
    id: 'school-exhibition',
    label: 'School Exhibition',
    title: 'GALLERY RULES',
    venueName: 'Student Art Showcase',
    rules: [
      'Look with your eyes—please do not touch student artwork.',
      'Walk calmly and keep hands to yourself in the gallery.',
      'Use indoor voices while viewing the exhibition.',
      'Keep snacks and water bottles outside the display area.',
      'Take photos without flash and share kind feedback.',
    ],
  },
];

function makeRuleItems(texts: string[], prefix = 'rule'): MuseumRuleItem[] {
  return texts.map((text, idx) => ({
    id: `${prefix}-${idx + 1}`,
    text,
  }));
}

interface MuseumFlyerFormState extends Record<string, unknown> {
  title: string;
  venueName: string;
  rules: MuseumRuleItem[];
  showSpotlights: boolean;
  showVisitor: boolean;
  paperSize: PaperSize;
  themeId: ThemeId;
}

const DEFAULT_FORM_STATE: MuseumFlyerFormState = {
  title: VENUE_PRESETS[0].title,
  venueName: VENUE_PRESETS[0].venueName,
  rules: makeRuleItems(VENUE_PRESETS[0].rules, 'art'),
  showSpotlights: true,
  showVisitor: true,
  paperSize: 'letter',
  themeId: 'gallery-blue-gold',
};

const VALID_THEME_IDS = new Set<ThemeId>(THEME_OPTIONS.map((option) => option.id));

function sanitizeFormState(
  raw: Record<string, unknown>,
  defaults: MuseumFlyerFormState
): MuseumFlyerFormState {
  const title =
    typeof raw.title === 'string' ? raw.title.slice(0, MAX_TITLE_LEN) : defaults.title;
  const venueName =
    typeof raw.venueName === 'string'
      ? raw.venueName.slice(0, MAX_VENUE_LEN)
      : defaults.venueName;

  let rules = defaults.rules;
  if (Array.isArray(raw.rules)) {
    const cleaned: MuseumRuleItem[] = [];
    for (let i = 0; i < raw.rules.length && cleaned.length < MAX_RULES; i += 1) {
      const entry = raw.rules[i];
      if (entry && typeof entry === 'object' && !Array.isArray(entry)) {
        const record = entry as Record<string, unknown>;
        if (typeof record.text === 'string') {
          const id =
            typeof record.id === 'string' && record.id.trim().length > 0
              ? record.id.slice(0, 48)
              : `rule-${i + 1}`;
          cleaned.push({
            id,
            text: record.text.slice(0, MAX_RULE_LEN),
          });
        }
      }
    }
    if (cleaned.length >= MIN_RULES) {
      rules = cleaned;
    }
  }

  const showSpotlights =
    typeof raw.showSpotlights === 'boolean' ? raw.showSpotlights : defaults.showSpotlights;
  const showVisitor =
    typeof raw.showVisitor === 'boolean' ? raw.showVisitor : defaults.showVisitor;
  const paperSize: PaperSize =
    raw.paperSize === 'letter' || raw.paperSize === 'a4'
      ? raw.paperSize
      : defaults.paperSize;
  const themeId: ThemeId =
    typeof raw.themeId === 'string' && VALID_THEME_IDS.has(raw.themeId as ThemeId)
      ? (raw.themeId as ThemeId)
      : defaults.themeId;

  return {
    title,
    venueName,
    rules,
    showSpotlights,
    showVisitor,
    paperSize,
    themeId,
  };
}

function toSafeFilename(rawTitle: string): string {
  const slug = rawTitle
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return `${slug || TOOL_SLUG}.pdf`;
}

export default function App() {
  const [formState, setFormState] = usePersistedFormState(
    FORM_STORAGE_KEY,
    DEFAULT_FORM_STATE,
    sanitizeFormState
  );
  const { title, venueName, rules, showSpotlights, showVisitor, paperSize, themeId } =
    formState;
  const pageCount = SHEET_PAGE_COUNT;

  const updateFormField = useCallback(
    <K extends keyof MuseumFlyerFormState>(field: K, value: MuseumFlyerFormState[K]) => {
      setFormState((prev) =>
        prev[field] === value ? prev : { ...prev, [field]: value }
      );
    },
    [setFormState]
  );

  const [hostContext, setHostContext] = useState<HostContext>(DEFAULT_HOST_CONTEXT);
  const showDevTierToggle = useMemo(
    () => import.meta.env.DEV && isStandaloneWindow(),
    []
  );
  const [devTierOverride, setDevTierOverride] = useState<HostTier | null>(null);
  const [toast, setToast] = useState<ToastNotice | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const svgRefs = useRef<(SVGSVGElement | null)[]>([]);
  const toastTimerRef = useRef<number | null>(null);
  const isExportingRef = useRef(false);
  const activeExportRef = useRef<{
    requestId: string;
    filename: string;
    pageCount: number;
    paperLabel: string;
  } | null>(null);
  const exportTimerRef = useRef<number | null>(null);
  const exportRafRef = useRef<number | null>(null);
  const afterPrintCleanupRef = useRef<(() => void) | null>(null);

  const clearExportPending = useCallback(() => {
    if (exportTimerRef.current !== null) {
      window.clearTimeout(exportTimerRef.current);
      exportTimerRef.current = null;
    }
    if (exportRafRef.current !== null) {
      window.cancelAnimationFrame(exportRafRef.current);
      exportRafRef.current = null;
    }
    if (afterPrintCleanupRef.current) {
      afterPrintCleanupRef.current();
      afterPrintCleanupRef.current = null;
    }
  }, []);

  useEffect(() => {
    return subscribeHostInit((incoming) => {
      setHostContext(incoming);
    });
  }, []);

  useEffect(() => {
    svgRefs.current.length = pageCount;
  }, [pageCount]);

  useEffect(() => {
    return () => {
      clearExportPending();
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, [clearExportPending]);

  const showToast = useCallback((notice: Omit<ToastNotice, 'id'>) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ id: Date.now(), ...notice });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 5500);
  }, []);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToast(null);
  }, []);

  const finishExport = useCallback(
    (notice?: Omit<ToastNotice, 'id'>) => {
      clearExportPending();
      activeExportRef.current = null;
      isExportingRef.current = false;
      setIsExporting(false);
      if (notice) {
        showToast(notice);
      }
    },
    [clearExportPending, showToast]
  );

  useEffect(() => {
    return subscribeExportComplete((event) => {
      if (!isExportingRef.current) {
        return;
      }
      const active = activeExportRef.current;
      if (event.requestId && active?.requestId && event.requestId !== active.requestId) {
        return;
      }

      if (event.status === 'error') {
        finishExport({
          tone: 'error',
          title: 'PDF export failed',
          detail:
            event.message ?? 'Unable to generate your vector PDF. Please try again.',
        });
        return;
      }

      if (event.status === 'cancelled') {
        finishExport(
          event.message
            ? {
                tone: 'info',
                title: 'Export cancelled',
                detail: event.message,
              }
            : undefined
        );
        return;
      }

      const pageWord = active?.pageCount === 1 ? 'page' : 'pages';
      finishExport({
        tone: 'success',
        title: 'Vector PDF downloaded',
        detail:
          event.message ??
          (active
            ? `${active.filename} · ${active.pageCount} ${pageWord} · ${active.paperLabel}`
            : 'Your vector PDF is ready.'),
      });
    });
  }, [finishExport]);

  const handleRegisterSvg = useCallback((pageIndex: number, el: SVGSVGElement | null) => {
    svgRefs.current[pageIndex] = el;
  }, []);

  const handleReset = useCallback(() => {
    setFormState(DEFAULT_FORM_STATE);
    showToast({
      tone: 'info',
      title: 'Flyer reset',
      detail: 'Restored default Art Museum rules, illustrations, and Gallery Blue & Gold theme.',
    });
  }, [setFormState, showToast]);

  const handleApplyPreset = useCallback(
    (preset: VenuePreset) => {
      setFormState((prev) => ({
        ...prev,
        title: preset.title,
        venueName: preset.venueName,
        rules: makeRuleItems(preset.rules, `${preset.id}-${Date.now()}`),
      }));
      showToast({
        tone: 'info',
        title: `${preset.label} preset loaded`,
        detail: `Loaded ${preset.rules.length} tailored rules for ${preset.venueName}.`,
      });
    },
    [setFormState, showToast]
  );

  const handleUpdateRuleText = useCallback(
    (ruleId: string, nextText: string) => {
      setFormState((prev) => ({
        ...prev,
        rules: prev.rules.map((item) =>
          item.id === ruleId ? { ...item, text: nextText.slice(0, MAX_RULE_LEN) } : item
        ),
      }));
    },
    [setFormState]
  );

  const handleAddRule = useCallback(() => {
    setFormState((prev) => {
      if (prev.rules.length >= MAX_RULES) {
        return prev;
      }
      return {
        ...prev,
        rules: [
          ...prev.rules,
          {
            id: `rule-${Date.now()}-${prev.rules.length + 1}`,
            text: 'Please silence mobile phones inside the gallery.',
          },
        ],
      };
    });
  }, [setFormState]);

  const handleRemoveRule = useCallback(
    (ruleId: string) => {
      setFormState((prev) => {
        if (prev.rules.length <= MIN_RULES) {
          return prev;
        }
        return {
          ...prev,
          rules: prev.rules.filter((item) => item.id !== ruleId),
        };
      });
    },
    [setFormState]
  );

  const handleMoveRule = useCallback(
    (index: number, direction: -1 | 1) => {
      setFormState((prev) => {
        const targetIndex = index + direction;
        if (targetIndex < 0 || targetIndex >= prev.rules.length) {
          return prev;
        }
        const nextRules = [...prev.rules];
        const [moved] = nextRules.splice(index, 1);
        nextRules.splice(targetIndex, 0, moved);
        return {
          ...prev,
          rules: nextRules,
        };
      });
    },
    [setFormState]
  );

  const paper = PAPER_CONFIGS[paperSize];
  const activeTheme =
    THEME_OPTIONS.find((option) => option.id === themeId) ?? THEME_OPTIONS[0];
  const effectiveTier: HostTier =
    showDevTierToggle && devTierOverride !== null ? devTierOverride : hostContext.tier;
  const showProLock = activeTheme.isPro && effectiveTier === 'free';

  const handleExport = () => {
    if (isExportingRef.current) {
      return;
    }

    const requestId = createExportRequestId();
    const filename = toSafeFilename(venueName.trim() ? `${venueName}-${title}` : title);
    const activePaper = paper;
    const isProTheme = activeTheme.isPro;

    isExportingRef.current = true;
    setIsExporting(true);
    activeExportRef.current = {
      requestId,
      filename,
      pageCount,
      paperLabel: activePaper.shortLabel,
    };

    exportRafRef.current = window.requestAnimationFrame(() => {
      exportRafRef.current = window.requestAnimationFrame(() => {
        exportRafRef.current = null;
        if (!isExportingRef.current || activeExportRef.current?.requestId !== requestId) {
          return;
        }

        let result;
        try {
          const activeRefs = svgRefs.current.slice(0, pageCount);
          result = exportSvgStream(activeRefs, {
            pageSize: activePaper.id,
            widthPt: activePaper.widthPt,
            heightPt: activePaper.heightPt,
            filename,
            isProTheme,
            requestId,
          });
        } catch {
          finishExport({
            tone: 'error',
            title: 'PDF export failed',
            detail: 'Unable to serialize vector sheets for export. Please try again.',
          });
          return;
        }

        if (!isExportingRef.current || activeExportRef.current?.requestId !== requestId) {
          return;
        }

        if (result.pageCount === 0) {
          finishExport({
            tone: 'error',
            title: 'No printable vector sheets found',
            detail: 'Unable to serialize SVG stream from the preview stage.',
          });
          return;
        }

        const sizeLabel = formatBytes(result.totalBytes);
        const proFlag = isProTheme ? 'Pro theme' : 'Free theme';
        const pageWord = result.pageCount === 1 ? 'page' : 'pages';

        const shouldUseDevPdfDownload =
          import.meta.env.DEV &&
          (result.mode === 'standalone' ||
            (result.mode === 'iframe' && !hasReceivedHostInit()));

        if (import.meta.env.DEV && shouldUseDevPdfDownload) {
          void (async () => {
            try {
              const { exportDevVectorPdf } = await import('./utils/devPdfExport');
              const pdfResult = await exportDevVectorPdf(result.payload);
              if (!isExportingRef.current || activeExportRef.current?.requestId !== requestId) {
                return;
              }
              finishExport({
                tone: 'success',
                title: 'Vector PDF downloaded',
                detail: `${pdfResult.filename} · ${pdfResult.pageCount} ${pageWord} · ${activePaper.shortLabel} · ${formatBytes(pdfResult.pdfBytes)}`,
              });
            } catch {
              if (!isExportingRef.current || activeExportRef.current?.requestId !== requestId) {
                return;
              }
              finishExport({
                tone: 'error',
                title: 'PDF export failed',
                detail: 'Unable to compile your vector PDF in dev mode. Please try again.',
              });
            }
          })();
          return;
        }

        if (result.mode === 'standalone') {
          const completeStandalone = () => {
            finishExport({
              tone: 'success',
              title: 'Vector SVG stream generated',
              detail: `${result.pageCount} ${pageWord} · ${activePaper.shortLabel} · ${proFlag} · ${sizeLabel}`,
            });
          };

          const handleAfterPrint = () => {
            completeStandalone();
          };
          window.addEventListener('afterprint', handleAfterPrint, { once: true });
          afterPrintCleanupRef.current = () => {
            window.removeEventListener('afterprint', handleAfterPrint);
          };

          if (typeof window.print === 'function') {
            window.print();
          }

          exportTimerRef.current = window.setTimeout(() => {
            completeStandalone();
          }, 500);
          return;
        }

        const bridgeTitle =
          result.mode === 'iframe'
            ? 'Sent to PrintReady host'
            : result.mode === 'android'
              ? 'Sent to Android print bridge'
              : 'Sent to iOS print bridge';

        exportTimerRef.current = window.setTimeout(() => {
          finishExport({
            tone: 'info',
            title: bridgeTitle,
            detail: `${result.pageCount} ${pageWord} · ${activePaper.shortLabel} · ${sizeLabel}`,
          });
        }, EXPORT_FALLBACK_TIMEOUT_MS);
      });
    });
  };

  const headerActions = (
    <>
      <span className="text-xs font-medium text-slate-500 sm:hidden">Paper Size</span>

      <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
        {showDevTierToggle ? (
          <div
            role="group"
            aria-label="Simulate host tier"
            className="inline-flex items-center gap-0.5 p-1 bg-slate-200/70 sm:bg-slate-100 border border-slate-200/90 sm:border-slate-200/80 rounded-xl shrink-0"
          >
            {(['free', 'pro'] as const).map((tierValue) => {
              const active = effectiveTier === tierValue;
              return (
                <button
                  key={tierValue}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setDevTierOverride(tierValue)}
                  className={`min-h-[28px] sm:min-h-[30px] px-2.5 py-1 rounded-lg text-xs font-medium capitalize transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                    active
                      ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tierValue}
                </button>
              );
            })}
          </div>
        ) : null}

        {/* Paper Size Selector (top bar across desktop & mobile) */}
        <div
          role="group"
          aria-label="Paper size"
          className="inline-flex items-center gap-0.5 p-1 bg-slate-200/70 sm:bg-slate-100 border border-slate-200/90 sm:border-slate-200/80 rounded-xl shrink-0"
        >
          {(['letter', 'a4'] as PaperSize[]).map((sizeKey) => {
            const cfg = PAPER_CONFIGS[sizeKey];
            const isSelected = paperSize === sizeKey;
            return (
              <button
                key={sizeKey}
                type="button"
                aria-pressed={isSelected}
                onClick={() => updateFormField('paperSize', sizeKey)}
                className={`min-h-[28px] sm:min-h-[30px] px-2.5 sm:px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                  isSelected
                    ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {cfg.shortLabel}
              </button>
            );
          })}
        </div>
      </div>
    </>
  );

  const primaryAction = (
    <button
      type="button"
      onClick={handleExport}
      disabled={isExporting}
      aria-busy={isExporting}
      className="w-full lg:w-auto lg:min-w-[204px] min-h-[42px] lg:min-h-[40px] px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 active:bg-slate-950 disabled:bg-slate-900/75 disabled:text-white/90 disabled:hover:bg-slate-900/75 disabled:cursor-not-allowed shadow-xs transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap touch-manipulation cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
    >
      {isExporting ? (
        <Loader2 className="w-4 h-4 text-slate-200 shrink-0 animate-spin" aria-hidden="true" />
      ) : showProLock ? (
        <Lock className="w-4 h-4 text-slate-300 shrink-0" aria-hidden="true" />
      ) : (
        <Download className="w-4 h-4 text-slate-200 shrink-0" aria-hidden="true" />
      )}
      <span className="truncate">
        {isExporting ? 'Generating PDF...' : 'Download Vector PDF'}
      </span>
    </button>
  );

  const controls = (
    <>
      {/* 1. Heading & Venue */}
      <section aria-labelledby="section-heading" className="space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2 id="section-heading" className="text-xs font-semibold text-slate-900">
            1. Heading &amp; Venue
          </h2>
          <button
            type="button"
            onClick={handleReset}
            className="text-xs font-medium text-slate-400 hover:text-slate-900 transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 rounded px-1 py-0.5"
          >
            Reset
          </button>
        </div>

        {/* Venue Presets */}
        <div className="space-y-1.5">
          <span className="text-xs font-medium text-slate-700 block">Venue Presets</span>
          <div className="grid grid-cols-2 gap-1.5">
            {VENUE_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleApplyPreset(preset)}
                className="min-h-[34px] px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-700 hover:border-slate-400 hover:bg-white hover:text-slate-900 active:bg-slate-100 transition-colors text-center truncate cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        {/* Flyer Title */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="flyer-title" className="text-xs font-medium text-slate-700">
              Flyer Title
            </label>
            <span className="text-[11px] text-slate-400 font-mono font-tabular">
              {title.length}/{MAX_TITLE_LEN}
            </span>
          </div>
          <input
            id="flyer-title"
            type="text"
            value={title}
            maxLength={MAX_TITLE_LEN}
            onChange={(e) => updateFormField('title', e.target.value)}
            placeholder="MUSEUM RULES"
            className="w-full min-h-[40px] px-3 py-2 text-base lg:text-sm text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl placeholder:text-slate-400 hover:border-slate-400 focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none transition-colors"
          />
        </div>

        {/* Venue Name Signature */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="venue-name" className="text-xs font-medium text-slate-700">
              Venue Name <span className="font-normal text-slate-400">(optional)</span>
            </label>
            <span className="text-[11px] text-slate-400 font-mono font-tabular">
              {venueName.length}/{MAX_VENUE_LEN}
            </span>
          </div>
          <input
            id="venue-name"
            type="text"
            value={venueName}
            maxLength={MAX_VENUE_LEN}
            onChange={(e) => updateFormField('venueName', e.target.value)}
            placeholder="City Art Museum"
            className="w-full min-h-[40px] px-3 py-2 text-base lg:text-sm text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl placeholder:text-slate-400 hover:border-slate-400 focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none transition-colors"
          />
        </div>
      </section>

      <div className="border-t border-slate-100" />

      {/* 2. Museum Rules (3–8) */}
      <section aria-labelledby="section-rules" className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 id="section-rules" className="text-xs font-semibold text-slate-900">
            2. Museum Rules
          </h2>
          <span className="text-[11px] text-slate-500 font-tabular">
            {rules.length}/{MAX_RULES} rules
          </span>
        </div>

        <div className="space-y-2">
          {rules.map((rule, index) => (
            <div
              key={rule.id}
              className="p-2.5 rounded-xl border border-slate-200 bg-slate-50/50 space-y-1.5"
            >
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor={`rule-input-${rule.id}`}
                  className="text-[11px] font-semibold text-slate-700 font-tabular"
                >
                  Rule {index + 1}
                </label>

                <div className="flex items-center gap-1">
                  <span className="text-[11px] text-slate-400 font-mono font-tabular mr-1">
                    {rule.text.length}/{MAX_RULE_LEN}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleMoveRule(index, -1)}
                    disabled={index === 0}
                    aria-label={`Move rule ${index + 1} up`}
                    className="p-1 rounded-md text-slate-500 hover:text-slate-900 hover:bg-slate-200/70 disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900"
                  >
                    <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMoveRule(index, 1)}
                    disabled={index === rules.length - 1}
                    aria-label={`Move rule ${index + 1} down`}
                    className="p-1 rounded-md text-slate-500 hover:text-slate-900 hover:bg-slate-200/70 disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900"
                  >
                    <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemoveRule(rule.id)}
                    disabled={rules.length <= MIN_RULES}
                    aria-label={`Delete rule ${index + 1}`}
                    className="p-1 rounded-md text-slate-400 hover:text-red-600 hover:bg-red-50 disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <input
                id={`rule-input-${rule.id}`}
                type="text"
                value={rule.text}
                maxLength={MAX_RULE_LEN}
                onChange={(e) => handleUpdateRuleText(rule.id, e.target.value)}
                placeholder={`Enter rule ${index + 1}...`}
                className="w-full min-h-[38px] px-2.5 py-1.5 text-base lg:text-sm text-slate-900 bg-white border border-slate-300 rounded-lg placeholder:text-slate-400 hover:border-slate-400 focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none transition-colors"
              />
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={handleAddRule}
          disabled={rules.length >= MAX_RULES}
          className="w-full min-h-[38px] px-3 py-2 rounded-xl border border-dashed border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:border-slate-900 hover:text-slate-900 hover:bg-slate-50 disabled:opacity-45 disabled:pointer-events-none transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          <span>
            {rules.length >= MAX_RULES ? `Maximum ${MAX_RULES} rules reached` : 'Add Rule'}
          </span>
        </button>
      </section>

      <div className="border-t border-slate-100" />

      {/* 3. Vector Illustrations */}
      <section aria-labelledby="section-illustrations" className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 id="section-illustrations" className="text-xs font-semibold text-slate-900">
            3. Vector Illustrations
          </h2>
          <span className="text-[11px] text-slate-500 whitespace-nowrap">
            Toggle artwork
          </span>
        </div>

        <div className="space-y-2">
          <button
            type="button"
            role="switch"
            aria-checked={showSpotlights}
            onClick={() => updateFormField('showSpotlights', !showSpotlights)}
            className={`w-full p-3 rounded-xl border text-left transition-colors flex items-center justify-between gap-3 cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
              showSpotlights
                ? 'border-slate-900 bg-slate-50/90'
                : 'border-slate-200 bg-white hover:border-slate-300'
            }`}
          >
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-900">Gallery Spotlights</p>
              <p className="mt-0.5 text-[11px] text-slate-500 leading-snug">
                Three hanging pendant lamps and light cones above frame
              </p>
            </div>
            <span
              aria-hidden="true"
              className={`w-9 h-5 rounded-full p-0.5 transition-colors shrink-0 flex items-center ${
                showSpotlights ? 'bg-slate-900 justify-end' : 'bg-slate-200 justify-start'
              }`}
            >
              <span className="w-4 h-4 rounded-full bg-white shadow-xs block" />
            </span>
          </button>

          <button
            type="button"
            role="switch"
            aria-checked={showVisitor}
            onClick={() => updateFormField('showVisitor', !showVisitor)}
            className={`w-full p-3 rounded-xl border text-left transition-colors flex items-center justify-between gap-3 cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
              showVisitor
                ? 'border-slate-900 bg-slate-50/90'
                : 'border-slate-200 bg-white hover:border-slate-300'
            }`}
          >
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-900">Visitor Illustration</p>
              <p className="mt-0.5 text-[11px] text-slate-500 leading-snug">
                Foreground gallery guest in lower-right corner
              </p>
            </div>
            <span
              aria-hidden="true"
              className={`w-9 h-5 rounded-full p-0.5 transition-colors shrink-0 flex items-center ${
                showVisitor ? 'bg-slate-900 justify-end' : 'bg-slate-200 justify-start'
              }`}
            >
              <span className="w-4 h-4 rounded-full bg-white shadow-xs block" />
            </span>
          </button>
        </div>
      </section>

      <div className="border-t border-slate-100" />

      {/* 4. Print Themes */}
      <section aria-labelledby="section-theme" className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 id="section-theme" className="text-xs font-semibold text-slate-900">
            4. Print Themes
          </h2>
          <span className="text-[11px] text-slate-500 whitespace-nowrap">
            Live preview
          </span>
        </div>

        <div role="radiogroup" aria-label="Print theme" className="space-y-2.5">
          {THEME_OPTIONS.map((option) => {
            const isSelected = themeId === option.id;
            return (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => updateFormField('themeId', option.id)}
                className={`w-full p-3 rounded-xl border-2 text-left transition-colors flex items-center gap-3 cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                  isSelected
                    ? 'border-slate-900 bg-slate-50/90 shadow-[0_1px_2px_rgba(15,23,42,0.06)]'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50'
                }`}
              >
                {/* Left Swatch Preview Tile */}
                <div
                  className="w-10 h-10 rounded-lg border border-slate-200 bg-white flex items-center justify-center shrink-0"
                  aria-hidden="true"
                >
                  <div className="flex items-center gap-1">
                    {option.swatchClasses.map((bgClass, idx) => (
                      <span
                        key={idx}
                        className={`w-2 h-5 rounded-xs border border-slate-900/10 block ${bgClass}`}
                      />
                    ))}
                  </div>
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-semibold text-slate-900 whitespace-nowrap">
                      {option.name}
                    </span>
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <span
                      className={`text-[11px] font-medium whitespace-nowrap ${
                        option.isPro ? 'text-slate-700' : 'text-slate-500'
                      }`}
                    >
                      {option.isPro ? 'Pro' : 'Free'}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-500 leading-snug">
                    {option.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </>
  );

  const proNotice = showProLock ? (
    <div className="bg-amber-50/90 border-b border-amber-200/90 px-4 sm:px-6 py-2 flex items-center gap-2 text-xs text-amber-950">
      <Lock className="w-3.5 h-3.5 text-amber-700 shrink-0" aria-hidden="true" />
      <p className="leading-snug min-w-0">
        <span className="font-semibold">Pro Theme</span>
        <span aria-hidden="true" className="mx-1.5 text-amber-400">
          ·
        </span>
        <span>Free to preview, Pro required to download.</span>
      </p>
    </div>
  ) : undefined;

  const printGuide = (
    <section
      aria-labelledby="print-guide-heading"
      className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 text-xs text-slate-600"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-100">
        <h2 id="print-guide-heading" className="text-sm font-semibold text-slate-900">
          Print &amp; Paper Guide
        </h2>
        <span className="text-[11px] text-slate-500 font-tabular">
          Recommended · 65–100 lb (176–270 gsm) matte cardstock
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 leading-relaxed">
        <div>
          <strong className="text-slate-900 font-semibold block mb-0.5">
            1. Print at 100% / Actual Size
          </strong>
          Disable &ldquo;Fit to Page&rdquo; in your PDF viewer so the picture frame, spotlights,
          and typography keep exact gallery proportions.
        </div>
        <div>
          <strong className="text-slate-900 font-semibold block mb-0.5">
            2. Paper Weight &amp; Finish
          </strong>
          Use matte cardstock for rich color themes like Gallery Blue &amp; Gold, or standard
          24 lb office paper for everyday Ink Saver handouts.
        </div>
        <div>
          <strong className="text-slate-900 font-semibold block mb-0.5">
            3. Framing &amp; Lamination
          </strong>
          Key text and the mitered frame stay inside 36 pt safe margins, making every flyer easy to
          slip into an 8.5 × 11 in or A4 lobby frame.
        </div>
      </div>
    </section>
  );

  return (
    <WorkspaceLayout
      toolTitle="Museum Rules Flyer Maker"
      toolSubtitle="Customize rules, venue name, illustrations & print themes"
      paper={paper}
      pageCount={pageCount}
      controls={controls}
      headerActions={headerActions}
      primaryAction={primaryAction}
      proNotice={proNotice}
      printGuide={printGuide}
      toast={toast}
      onDismissToast={dismissToast}
      renderPreview={(sheetWidthClass) => (
        <MuseumRulesCanvas
          title={title}
          venueName={venueName}
          rules={rules}
          showSpotlights={showSpotlights}
          showVisitor={showVisitor}
          paper={paper}
          themeId={themeId}
          hostTier={effectiveTier}
          sheetWidthClass={sheetWidthClass}
          onRegisterSvg={handleRegisterSvg}
        />
      )}
    />
  );
}
