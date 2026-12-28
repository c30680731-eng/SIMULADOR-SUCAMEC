import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  Circle,
  Lock,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import type { LicenseCategory, WeaponPlatform } from '../types/exam';
import { CATEGORY_PLATFORMS, PLATFORM_LABELS } from '../types/exam';
import type { ManipulationZoneId } from '../data/manipulationProtocols';
import { MANIPULATION_PROTOCOLS } from '../data/manipulationProtocols';
import type { MechanicalState } from './WeaponSchematicSvg';
import { WeaponSchematicSvg } from './WeaponSchematicSvg';

interface ManipulationSimProps {
  category: LicenseCategory;
  defaultGuidedMode?: boolean;
  defaultStrictMode?: boolean;
}

interface ActionLogEntry {
  id: number;
  elapsedSec: number;
  severity: 'ok' | 'sequence' | 'critical';
  actionLabel: string;
  detail: string;
}

const INITIAL_MECHANICAL_STATE: MechanicalState = {
  safeDirection: false,
  feedCleared: false,
  actionOpen: false,
  chamberChecked: false,
  safetyEngaged: false,
};

function formatElapsed(seconds: number): string {
  const safe = Math.max(0, seconds);
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function ManipulationSim({
  category,
  defaultGuidedMode = true,
  defaultStrictMode = false,
}: ManipulationSimProps) {
  const categoryConfig = CATEGORY_PLATFORMS[category];
  const [selectedPlatform, setSelectedPlatform] = useState<WeaponPlatform>(
    categoryConfig.defaultPlatform
  );
  const [guidedMode, setGuidedMode] = useState(defaultGuidedMode);
  const [strictMode, setStrictMode] = useState(defaultStrictMode);

  useEffect(() => {
    setGuidedMode(defaultGuidedMode);
  }, [defaultGuidedMode]);

  useEffect(() => {
    setStrictMode(defaultStrictMode);
  }, [defaultStrictMode]);

  const [mechanicalState, setMechanicalState] =
    useState<MechanicalState>(INITIAL_MECHANICAL_STATE);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [completedZones, setCompletedZones] = useState<Set<ManipulationZoneId>>(() => new Set());
  const [sequenceErrors, setSequenceErrors] = useState(0);
  const [criticalFault, setCriticalFault] = useState<string | null>(null);
  const [lastErrorZoneId, setLastErrorZoneId] = useState<ManipulationZoneId | null>(null);
  const [feedback, setFeedback] = useState<{
    tone: 'neutral' | 'ok' | 'warn' | 'error';
    title: string;
    detail: string;
  } | null>(null);
  const [logs, setLogs] = useState<ActionLogEntry[]>([]);
  const [startedAtMs, setStartedAtMs] = useState<number | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const logIdRef = useRef(1);
  const errorFlashTimeoutRef = useRef<number | null>(null);

  const protocol = MANIPULATION_PROTOCOLS[selectedPlatform];
  const isCompleted = currentStepIndex >= protocol.steps.length;
  const isHalted = Boolean(criticalFault) || isCompleted;

  const maxAllowedSeqErrors = strictMode ? 0 : 1;
  const verdict: 'APROBADO' | 'DESAPROBADO' | null = useMemo(() => {
    if (criticalFault) return 'DESAPROBADO';
    if (isCompleted) {
      return sequenceErrors <= maxAllowedSeqErrors ? 'APROBADO' : 'DESAPROBADO';
    }
    return null;
  }, [criticalFault, isCompleted, sequenceErrors, maxAllowedSeqErrors]);

  const resetEvaluation = () => {
    setMechanicalState(INITIAL_MECHANICAL_STATE);
    setCurrentStepIndex(0);
    setCompletedZones(new Set());
    setSequenceErrors(0);
    setCriticalFault(null);
    setLastErrorZoneId(null);
    setFeedback(null);
    setLogs([]);
    setStartedAtMs(null);
    setElapsedSeconds(0);
    if (errorFlashTimeoutRef.current !== null) {
      window.clearTimeout(errorFlashTimeoutRef.current);
      errorFlashTimeoutRef.current = null;
    }
  };

  useEffect(() => {
    if (!categoryConfig.allowedPlatforms.includes(selectedPlatform)) {
      setSelectedPlatform(categoryConfig.defaultPlatform);
    }
    resetEvaluation();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category]);

  useEffect(() => {
    if (startedAtMs === null || isHalted) return;
    const id = window.setInterval(() => {
      setElapsedSeconds(Math.floor((Date.now() - startedAtMs) / 1000));
    }, 500);
    return () => window.clearInterval(id);
  }, [startedAtMs, isHalted]);

  useEffect(() => {
    return () => {
      if (errorFlashTimeoutRef.current !== null) {
        window.clearTimeout(errorFlashTimeoutRef.current);
      }
    };
  }, []);

  const flashErrorZone = (zoneId: ManipulationZoneId) => {
    setLastErrorZoneId(zoneId);
    if (errorFlashTimeoutRef.current !== null) {
      window.clearTimeout(errorFlashTimeoutRef.current);
    }
    errorFlashTimeoutRef.current = window.setTimeout(() => {
      setLastErrorZoneId(null);
      errorFlashTimeoutRef.current = null;
    }, 1100);
  };

  const appendLog = (
    severity: ActionLogEntry['severity'],
    actionLabel: string,
    detail: string,
    elapsedOverride?: number
  ) => {
    const entryElapsed = elapsedOverride ?? elapsedSeconds;
    const entry: ActionLogEntry = {
      id: logIdRef.current++,
      elapsedSec: entryElapsed,
      severity,
      actionLabel,
      detail,
    };
    setLogs((prev) => [entry, ...prev]);
  };

  const ensureTimerStarted = (): number => {
    if (startedAtMs === null) {
      setStartedAtMs(Date.now());
      return 0;
    }
    const sec = Math.floor((Date.now() - startedAtMs) / 1000);
    setElapsedSeconds(sec);
    return sec;
  };

  const handlePlatformChange = (platform: WeaponPlatform) => {
    if (!categoryConfig.allowedPlatforms.includes(platform)) return;
    if (platform === selectedPlatform) return;
    setSelectedPlatform(platform);
    resetEvaluation();
  };

  const triggerCriticalFault = (sourceLabel: string, message: string) => {
    if (isHalted) return;
    const sec = ensureTimerStarted();
    setCriticalFault(message);
    flashErrorZone('trigger_hazard');
    setFeedback({
      tone: 'error',
      title: 'Falta crítica',
      detail: message,
    });
    appendLog('critical', sourceLabel, message, sec);
  };

  const handleZoneClick = (zoneId: ManipulationZoneId) => {
    if (isHalted) return;

    if (zoneId === 'trigger_hazard') {
      triggerCriticalFault('Disparador', protocol.triggerHazardMessage);
      return;
    }

    const sec = ensureTimerStarted();
    const zoneLabel = protocol.zoneLabels[zoneId] ?? zoneId;

    if (completedZones.has(zoneId)) {
      setFeedback({
        tone: 'neutral',
        title: 'Paso ya completado',
        detail: `"${zoneLabel}" ya fue verificado.`,
      });
      return;
    }

    const expectedStep = protocol.steps[currentStepIndex];
    if (!expectedStep) return;

    if (zoneId === expectedStep.zoneId) {
      setMechanicalState((prev) => ({
        ...prev,
        [expectedStep.stateKey]: true,
      }));
      setCompletedZones((prev) => {
        const next = new Set(prev);
        next.add(zoneId);
        return next;
      });
      const nextIndex = currentStepIndex + 1;
      setCurrentStepIndex(nextIndex);
      setLastErrorZoneId(null);

      appendLog(
        'ok',
        `Paso ${expectedStep.order}: ${expectedStep.shortLabel}`,
        expectedStep.completionNote,
        sec
      );

      if (nextIndex >= protocol.steps.length) {
        const finalPass = sequenceErrors <= maxAllowedSeqErrors;
        setFeedback({
          tone: finalPass ? 'ok' : 'error',
          title: finalPass ? 'Completado — APROBADO' : 'Exceso de errores — DESAPROBADO',
          detail: `${sequenceErrors} errores de secuencia (máximo: ${maxAllowedSeqErrors}).`,
        });
      } else {
        setFeedback({
          tone: 'ok',
          title: `Paso ${expectedStep.order} correcto`,
          detail: expectedStep.completionNote,
        });
      }
      return;
    }

    setSequenceErrors((prev) => prev + 1);
    flashErrorZone(zoneId);
    const reason =
      protocol.outOfOrderHints[zoneId] ??
      `Primero corresponde: "${expectedStep.title}".`;
    const detail = guidedMode ? `${reason} Siguiente: ${expectedStep.title}.` : reason;

    setFeedback({
      tone: 'warn',
      title: `Fuera de orden (${zoneLabel})`,
      detail,
    });
    appendLog('sequence', zoneLabel, detail, sec);
  };

  const expectedStep = protocol.steps[currentStepIndex] ?? null;

  return (
    <section className="space-y-4">
      {/* Header row */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
            Manipulación
          </h1>
          <p className="text-sm text-[var(--text-muted)]">
            Secuencia segura paso a paso · {categoryConfig.restrictionNote}
          </p>
        </div>

        <div className="inline-flex items-center gap-1 p-1 bg-[var(--bg-subtle)] rounded-xl border border-[var(--border-subtle)] shrink-0">
          {(['pistol', 'shotgun'] as const).map((platform) => {
            const allowed = categoryConfig.allowedPlatforms.includes(platform);
            const active = selectedPlatform === platform;
            const info = PLATFORM_LABELS[platform];

            return (
              <button
                key={platform}
                type="button"
                disabled={!allowed}
                onClick={() => handlePlatformChange(platform)}
                title={allowed ? info.name : `No aplica en ${category}`}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                  active
                    ? 'bg-[var(--bg-surface)] text-[var(--accent-text)] shadow-xs'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {!allowed && <Lock className="w-3.5 h-3.5" aria-hidden="true" />}
                {info.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Compact controls bar */}
      <div className="surface-soft px-4 py-2.5 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1 p-0.5 bg-[var(--bg-subtle)] rounded-lg">
            <button
              type="button"
              onClick={() => setGuidedMode(true)}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                guidedMode
                  ? 'bg-[var(--bg-surface)] text-[var(--accent-text)] font-semibold shadow-xs'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              Guiada
            </button>
            <button
              type="button"
              onClick={() => setGuidedMode(false)}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                !guidedMode
                  ? 'bg-[var(--bg-surface)] text-[var(--accent-text)] font-semibold shadow-xs'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              Sin guía
            </button>
          </div>

          <button
            type="button"
            onClick={() => setStrictMode((prev) => !prev)}
            className="btn-neutral text-xs font-medium px-3 py-1.5 rounded-lg cursor-pointer whitespace-nowrap"
          >
            {strictMode ? 'Estricto (0 errores)' : 'Estándar (1 error)'}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-mono text-[var(--text-muted)] tabular-nums px-1">
            {formatElapsed(elapsedSeconds)}
          </span>

          <button
            type="button"
            disabled={isHalted}
            onClick={() =>
              triggerCriticalFault(
                'Falta crítica',
                'Contacto con el disparador o pérdida de dirección segura. Evaluación detenida.'
              )
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap"
            style={{
              backgroundColor: 'var(--err-bg)',
              borderColor: 'var(--err-border)',
              color: 'var(--err-text)',
            }}
          >
            <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
            Falta crítica
          </button>

          <button
            type="button"
            onClick={resetEvaluation}
            className="btn-neutral inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Reiniciar
          </button>
        </div>
      </div>

      {verdict && (
        <div
          className="rounded-2xl border p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
          style={{
            backgroundColor: verdict === 'APROBADO' ? 'var(--ok-bg)' : 'var(--err-bg)',
            borderColor: verdict === 'APROBADO' ? 'var(--ok-border)' : 'var(--err-border)',
            color: verdict === 'APROBADO' ? 'var(--ok-text)' : 'var(--err-text)',
          }}
        >
          <div className="flex items-start gap-3">
            {verdict === 'APROBADO' ? (
              <ShieldCheck className="w-7 h-7 shrink-0 mt-0.5" aria-hidden="true" />
            ) : (
              <AlertOctagon className="w-7 h-7 shrink-0 mt-0.5" aria-hidden="true" />
            )}
            <div>
              <h2 className="text-2xl font-bold tracking-tight">{verdict}</h2>
              <p className="text-xs sm:text-sm opacity-90 tabular-nums">
                Pasos: {completedZones.size}/5 · Errores: {sequenceErrors} · Críticas:{' '}
                {criticalFault ? 1 : 0} · {formatElapsed(elapsedSeconds)}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={resetEvaluation}
            className="btn-accent inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-xl cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            Repetir
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-8 space-y-4">
          <div className="surface-card overflow-hidden">
            <div className="px-5 py-3 border-b border-[var(--border-subtle)] flex items-center justify-between gap-2">
              <h2 className="text-sm sm:text-base font-bold text-[var(--text-primary)]">
                {protocol.title}
              </h2>
              <span className="font-mono text-xs font-semibold text-[var(--accent-text)] tabular-nums">
                {completedZones.size} / {protocol.steps.length}
              </span>
            </div>

            <div className="blueprint-grid p-3 sm:p-5">
              <WeaponSchematicSvg
                platform={selectedPlatform}
                mechanicalState={mechanicalState}
                guidedMode={guidedMode}
                expectedZoneId={expectedStep ? expectedStep.zoneId : null}
                lastErrorZoneId={lastErrorZoneId}
                completedZones={completedZones}
                halted={isHalted}
                onSelectZone={handleZoneClick}
              />
            </div>
          </div>

          {feedback && (
            <div
              className="rounded-xl border px-4 py-3 flex items-start gap-2.5 text-sm"
              style={
                feedback.tone === 'ok'
                  ? {
                      backgroundColor: 'var(--ok-bg)',
                      borderColor: 'var(--ok-border)',
                      color: 'var(--ok-text)',
                    }
                  : feedback.tone === 'warn'
                    ? {
                        backgroundColor: 'var(--warn-bg)',
                        borderColor: 'var(--warn-border)',
                        color: 'var(--warn-text)',
                      }
                    : feedback.tone === 'error'
                      ? {
                          backgroundColor: 'var(--err-bg)',
                          borderColor: 'var(--err-border)',
                          color: 'var(--err-text)',
                        }
                      : {
                          backgroundColor: 'var(--bg-surface)',
                          borderColor: 'var(--border-subtle)',
                          color: 'var(--text-secondary)',
                        }
              }
              role="status"
              aria-live="polite"
            >
              {feedback.tone === 'ok' && (
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              )}
              {feedback.tone === 'warn' && (
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              )}
              {feedback.tone === 'error' && (
                <XCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              )}
              <div>
                <p className="font-semibold">{feedback.title}</p>
                <p className="text-xs opacity-90 mt-0.5">{feedback.detail}</p>
              </div>
            </div>
          )}

          {logs.length > 0 && (
            <div className="surface-card p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-[var(--text-primary)]">Registro</h3>
                <span className="text-xs font-mono text-[var(--text-muted)] tabular-nums">
                  {sequenceErrors} errores · {criticalFault ? 1 : 0} críticas
                </span>
              </div>
              <ol className="divide-y divide-[var(--border-subtle)] max-h-48 overflow-y-auto pr-1">
                {logs.map((entry) => (
                  <li key={entry.id} className="py-2 flex items-start gap-2.5 text-xs">
                    <span className="font-mono text-[var(--text-muted)] tabular-nums shrink-0 mt-0.5">
                      {formatElapsed(entry.elapsedSec)}
                    </span>
                    <div className="min-w-0">
                      <span
                        className="font-semibold"
                        style={{
                          color:
                            entry.severity === 'ok'
                              ? 'var(--ok-text)'
                              : entry.severity === 'sequence'
                                ? 'var(--warn-text)'
                                : 'var(--err-text)',
                        }}
                      >
                        {entry.actionLabel}
                      </span>
                      <p className="text-[var(--text-muted)] mt-0.5">{entry.detail}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>

        <aside className="lg:col-span-4 space-y-4">
          <div className="surface-card p-5 space-y-2">
            <h3 className="text-sm font-bold text-[var(--text-primary)]">
              {isHalted
                ? 'Resultado'
                : guidedMode
                  ? `Paso ${expectedStep?.order ?? 5} de 5`
                  : 'Instrucción'}
            </h3>
            {criticalFault ? (
              <p className="text-xs leading-relaxed" style={{ color: 'var(--err-text)' }}>
                {criticalFault}
              </p>
            ) : expectedStep && guidedMode ? (
              <div>
                <p className="text-sm font-semibold text-[var(--accent-text)]">
                  {expectedStep.title}
                </p>
                <p className="text-xs text-[var(--text-muted)] mt-1 leading-relaxed">
                  {expectedStep.instruction}
                </p>
              </div>
            ) : expectedStep && !guidedMode ? (
              <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                Haz clic en las zonas del esquema en orden seguro sin ayuda visual.
              </p>
            ) : (
              <p className="text-xs leading-relaxed" style={{ color: 'var(--ok-text)' }}>
                Secuencia completada.
              </p>
            )}
          </div>

          <div className="surface-card p-5 space-y-2.5">
            <h3 className="text-sm font-bold text-[var(--text-primary)]">Secuencia</h3>
            <ol className="space-y-2">
              {protocol.steps.map((step, idx) => {
                const done = completedZones.has(step.zoneId);
                const isCurrent = guidedMode && idx === currentStepIndex && !isHalted;
                return (
                  <li
                    key={step.zoneId}
                    className="flex items-start gap-2.5 p-2.5 rounded-xl border text-xs"
                    style={
                      done
                        ? {
                            backgroundColor: 'var(--ok-bg)',
                            borderColor: 'var(--ok-border)',
                            color: 'var(--ok-text)',
                          }
                        : isCurrent
                          ? {
                              backgroundColor: 'var(--accent-soft)',
                              borderColor: 'var(--accent-soft-border)',
                              color: 'var(--text-primary)',
                            }
                          : {
                              backgroundColor: 'var(--bg-input)',
                              borderColor: 'var(--border-subtle)',
                              color: 'var(--text-muted)',
                            }
                    }
                  >
                    {done ? (
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                    ) : (
                      <Circle
                        className="w-3.5 h-3.5 shrink-0 mt-0.5"
                        style={{ color: isCurrent ? 'var(--accent-text)' : 'var(--text-muted)' }}
                        aria-hidden="true"
                      />
                    )}
                    <span className="font-medium leading-snug">
                      {step.order}. {step.title}
                    </span>
                  </li>
                );
              })}
            </ol>
          </div>
        </aside>
      </div>
    </section>
  );
}
