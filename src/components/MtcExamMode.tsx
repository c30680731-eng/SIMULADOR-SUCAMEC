import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flag,
  Play,
  ShieldCheck,
} from 'lucide-react';
import type {
  BalotarioFile,
  ExamAttemptResult,
  QuestionItem,
  QuestionScope,
} from '../types/exam';
import { CATEGORY_PLATFORMS, SCOPE_LABELS } from '../types/exam';
import type { AppSettings } from '../types/settings';
import { getAvailableScopes, getQuestionsByScope } from '../data';

interface MtcExamModeProps {
  balotario: BalotarioFile;
  settings: AppSettings;
  onFinishExam: (result: ExamAttemptResult) => void;
  onExamActiveChange?: (isActive: boolean) => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function formatTimer(totalSeconds: number): string {
  const safe = Math.max(0, totalSeconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function MtcExamMode({
  balotario,
  settings,
  onFinishExam,
  onExamActiveChange,
}: MtcExamModeProps) {
  const categoryConfig = CATEGORY_PLATFORMS[balotario.category];
  const availableScopes = useMemo(() => getAvailableScopes(balotario), [balotario]);

  const [scopeFilter, setScopeFilter] = useState<'all' | QuestionScope>('all');
  const pool = useMemo(
    () => getQuestionsByScope(balotario.questions, scopeFilter),
    [balotario.questions, scopeFilter]
  );

  const [questionCount, setQuestionCount] = useState<number>(() => {
    if (settings.examQuestionCount === 'all') return balotario.questions.length;
    return Math.min(settings.examQuestionCount, balotario.questions.length);
  });
  const [durationMinutes, setDurationMinutes] = useState<number>(settings.examDurationMinutes);
  const [passingScorePercent, setPassingScorePercent] = useState<number>(
    settings.examPassingPercent
  );
  const [shuffleQuestions, setShuffleQuestions] = useState<boolean>(
    settings.examShuffleQuestions
  );

  const [isRunning, setIsRunning] = useState(false);
  const [examQuestions, setExamQuestions] = useState<QuestionItem[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number | null>>({});
  const [flaggedIds, setFlaggedIds] = useState<Set<string>>(() => new Set());
  const [durationLimitSeconds, setDurationLimitSeconds] = useState(1800);
  const [remainingSeconds, setRemainingSeconds] = useState(1800);
  const [showFinishConfirm, setShowFinishConfirm] = useState(false);

  const finalizedRef = useRef(false);

  useEffect(() => {
    if (!isRunning) {
      setQuestionCount((prev) => {
        if (prev > pool.length || prev <= 0) {
          return pool.length;
        }
        return prev;
      });
    }
  }, [pool.length, isRunning]);

  useEffect(() => {
    onExamActiveChange?.(isRunning);
  }, [isRunning, onExamActiveChange]);

  const finishAttempt = useCallback(
    (byTimeout: boolean) => {
      if (finalizedRef.current) return;
      finalizedRef.current = true;
      const elapsed = Math.min(
        durationLimitSeconds,
        Math.max(0, durationLimitSeconds - remainingSeconds)
      );
      setIsRunning(false);
      setShowFinishConfirm(false);
      onFinishExam({
        category: balotario.category,
        balotarioVersion: balotario.version,
        questions: examQuestions,
        answers,
        flaggedIds: Array.from(flaggedIds),
        elapsedSeconds: byTimeout ? durationLimitSeconds : elapsed,
        durationLimitSeconds,
        passingScorePercent,
        finishedByTimeout: byTimeout,
        finishedAtIso: new Date().toISOString(),
      });
    },
    [
      answers,
      balotario.category,
      balotario.version,
      durationLimitSeconds,
      examQuestions,
      flaggedIds,
      onFinishExam,
      passingScorePercent,
      remainingSeconds,
    ]
  );

  useEffect(() => {
    if (!isRunning) return;
    const id = window.setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [isRunning]);

  useEffect(() => {
    if (isRunning && remainingSeconds === 0 && !finalizedRef.current) {
      finishAttempt(true);
    }
  }, [isRunning, remainingSeconds, finishAttempt]);

  const startExam = () => {
    if (pool.length === 0) return;
    finalizedRef.current = false;
    const count = Math.max(1, Math.min(questionCount, pool.length));
    const ordered = shuffleQuestions ? shuffleArray(pool) : [...pool];
    const selected = ordered.slice(0, count);
    const totalSecs = Math.max(60, Math.min(180, durationMinutes) * 60);

    setExamQuestions(selected);
    setAnswers({});
    setFlaggedIds(new Set());
    setCurrentIndex(0);
    setDurationLimitSeconds(totalSecs);
    setRemainingSeconds(totalSecs);
    setShowFinishConfirm(false);
    setIsRunning(true);
  };

  const selectOption = (questionId: string, optionIndex: number) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: optionIndex,
    }));
  };

  const toggleFlag = (questionId: string) => {
    setFlaggedIds((prev) => {
      const next = new Set(prev);
      if (next.has(questionId)) {
        next.delete(questionId);
      } else {
        next.add(questionId);
      }
      return next;
    });
  };

  const answeredCount = useMemo(() => {
    return examQuestions.filter((q) => typeof answers[q.id] === 'number').length;
  }, [examQuestions, answers]);

  const unansweredCount = examQuestions.length - answeredCount;

  if (!isRunning) {
    const presetCounts = [10, 20, 40];
    return (
      <section className="space-y-5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
            Simulacro
          </h1>
          <p className="text-sm text-[var(--text-muted)]">
            Examen cronometrado sin correcciones hasta el final.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-8 surface-card p-5 sm:p-6 space-y-5">
            {availableScopes.length > 1 && (
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-[var(--text-primary)]">
                  Alcance
                </label>
                <div className="inline-flex flex-wrap gap-1 p-1 bg-[var(--bg-subtle)] rounded-xl">
                  {(['all', ...availableScopes] as const).map((scope) => {
                    const count = getQuestionsByScope(balotario.questions, scope).length;
                    const active = scopeFilter === scope;
                    return (
                      <button
                        key={scope}
                        type="button"
                        onClick={() => setScopeFilter(scope)}
                        className={`px-3 py-1.5 text-xs sm:text-sm font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                          active
                            ? 'bg-[var(--bg-surface)] text-[var(--accent-text)] font-semibold shadow-xs'
                            : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        {scope === 'all' ? 'Todas' : SCOPE_LABELS[scope]}
                        <span className="ml-1.5 font-mono text-xs opacity-75">{count}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="exam-question-count"
                  className="text-sm font-semibold text-[var(--text-primary)]"
                >
                  Preguntas
                </label>
                <span className="text-xs font-mono text-[var(--text-muted)] tabular-nums">
                  {Math.min(questionCount, pool.length)} / {pool.length}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {presetCounts.map((preset) => {
                  const disabled = preset > pool.length;
                  const active = questionCount === preset && !disabled;
                  return (
                    <button
                      key={preset}
                      type="button"
                      disabled={disabled}
                      onClick={() => setQuestionCount(preset)}
                      className={`px-4 py-2 text-sm font-medium rounded-xl border transition-colors tabular-nums cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                        active
                          ? 'btn-accent'
                          : 'bg-[var(--bg-input)] border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--border-strong)]'
                      }`}
                    >
                      {preset}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => setQuestionCount(pool.length)}
                  className={`px-4 py-2 text-sm font-medium rounded-xl border transition-colors tabular-nums cursor-pointer ${
                    questionCount === pool.length
                      ? 'btn-accent'
                      : 'bg-[var(--bg-input)] border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  Todas ({pool.length})
                </button>
              </div>
              <input
                id="exam-question-count"
                type="range"
                min={1}
                max={Math.max(1, pool.length)}
                value={Math.min(questionCount, Math.max(1, pool.length))}
                onChange={(e) => setQuestionCount(Number(e.target.value))}
                className="w-full tactical-range mt-1"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="space-y-2">
                <label
                  htmlFor="exam-duration"
                  className="block text-sm font-semibold text-[var(--text-primary)]"
                >
                  Tiempo (min)
                </label>
                <div className="flex flex-wrap items-center gap-2">
                  {[15, 20, 30, 40].map((mins) => {
                    const active = durationMinutes === mins;
                    return (
                      <button
                        key={mins}
                        type="button"
                        onClick={() => setDurationMinutes(mins)}
                        className={`px-3.5 py-2 text-sm font-mono font-medium rounded-xl border transition-colors cursor-pointer tabular-nums ${
                          active
                            ? 'btn-accent'
                            : 'bg-[var(--bg-input)] border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--border-strong)]'
                        }`}
                      >
                        {mins}
                      </button>
                    );
                  })}
                  <input
                    id="exam-duration"
                    type="number"
                    min={1}
                    max={120}
                    value={durationMinutes}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      if (!Number.isNaN(val)) {
                        setDurationMinutes(Math.max(1, Math.min(120, val)));
                      }
                    }}
                    aria-label="Minutos personalizados"
                    className="w-18 px-2.5 py-2 text-sm font-mono tabular-nums text-[var(--text-primary)] bg-[var(--bg-input)] border border-[var(--border-subtle)] rounded-xl focus:border-[var(--accent)] focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <span className="block text-sm font-semibold text-[var(--text-primary)]">
                  Nota mínima
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  {[70, 75, 80, 85].map((pct) => {
                    const active = passingScorePercent === pct;
                    return (
                      <button
                        key={pct}
                        type="button"
                        onClick={() => setPassingScorePercent(pct)}
                        className={`px-3.5 py-2 text-sm font-mono font-medium rounded-xl border transition-colors cursor-pointer tabular-nums ${
                          active
                            ? 'btn-accent'
                            : 'bg-[var(--bg-input)] border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--border-strong)]'
                        }`}
                      >
                        {pct}%
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-[var(--text-primary)]">
                  Orden aleatorio
                </p>
                <p className="text-xs text-[var(--text-muted)]">
                  Mezcla las preguntas al iniciar.
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={shuffleQuestions}
                onClick={() => setShuffleQuestions((prev) => !prev)}
                className="relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer"
                style={{
                  backgroundColor: shuffleQuestions ? 'var(--accent)' : 'var(--border-strong)',
                }}
              >
                <span
                  className={`inline-block h-4.5 w-4.5 transform rounded-full bg-white shadow-xs transition-transform ${
                    shuffleQuestions ? 'translate-x-5.5' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          </div>

          <aside className="lg:col-span-4 surface-card p-5 sm:p-6 space-y-4">
            <h2 className="text-base font-bold text-[var(--text-primary)]">Resumen</h2>
            <dl className="divide-y divide-[var(--border-subtle)] text-sm">
              <div className="py-2.5 flex items-center justify-between gap-2">
                <dt className="text-[var(--text-muted)]">Categoría</dt>
                <dd className="font-semibold text-[var(--text-primary)]">
                  {balotario.category} · {categoryConfig.shortTitle}
                </dd>
              </div>
              <div className="py-2.5 flex items-center justify-between">
                <dt className="text-[var(--text-muted)]">Preguntas</dt>
                <dd className="font-mono font-semibold text-[var(--text-primary)] tabular-nums">
                  {Math.min(questionCount, pool.length)}
                </dd>
              </div>
              <div className="py-2.5 flex items-center justify-between">
                <dt className="text-[var(--text-muted)]">Tiempo</dt>
                <dd className="font-mono font-semibold text-[var(--text-primary)] tabular-nums">
                  {durationMinutes}:00
                </dd>
              </div>
              <div className="py-2.5 flex items-center justify-between">
                <dt className="text-[var(--text-muted)]">Mínimo</dt>
                <dd className="font-mono font-semibold text-[var(--text-primary)] tabular-nums">
                  {passingScorePercent}%
                </dd>
              </div>
            </dl>

            <div
              className="rounded-xl border p-3.5 text-xs leading-relaxed flex gap-2.5"
              style={{
                backgroundColor: 'var(--accent-soft)',
                borderColor: 'var(--accent-soft-border)',
                color: 'var(--text-secondary)',
              }}
            >
              <ShieldCheck
                className="w-4 h-4 text-[var(--accent-text)] shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <span>Sin respuestas ni puntaje parcial hasta finalizar.</span>
            </div>

            <button
              type="button"
              disabled={pool.length === 0}
              onClick={startExam}
              className="btn-accent w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold rounded-xl cursor-pointer disabled:opacity-50"
            >
              <Play className="w-4 h-4" aria-hidden="true" />
              Comenzar
            </button>
          </aside>
        </div>
      </section>
    );
  }

  // Active Exam View — STRICTLY NO CORRECT/INCORRECT FEEDBACK OR PARTIAL SCORE
  const currentQuestion = examQuestions[currentIndex];
  const isFlagged = flaggedIds.has(currentQuestion.id);
  const selectedOption = answers[currentQuestion.id] ?? null;
  const isLowTime = remainingSeconds <= 300 && remainingSeconds > 60;
  const isCriticalTime = remainingSeconds <= 60;

  return (
    <section className="space-y-4">
      <div className="surface-soft px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
          <span className="font-semibold text-[var(--text-primary)]">
            <span className="font-mono text-[var(--accent-text)] tabular-nums">
              {currentIndex + 1} / {examQuestions.length}
            </span>
          </span>
          <span className="text-[var(--text-muted)] tabular-nums">
            Hechas: <strong className="text-[var(--text-primary)]">{answeredCount}</strong>
          </span>
          <span className="text-[var(--text-muted)] tabular-nums">
            Marcadas: <strong className="text-[var(--text-primary)]">{flaggedIds.size}</strong>
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <div
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border font-mono text-sm font-semibold tabular-nums"
            style={
              isCriticalTime
                ? {
                    backgroundColor: 'var(--err-bg)',
                    borderColor: 'var(--err-border)',
                    color: 'var(--err-text)',
                  }
                : isLowTime
                  ? {
                      backgroundColor: 'var(--warn-bg)',
                      borderColor: 'var(--warn-border)',
                      color: 'var(--warn-text)',
                    }
                  : {
                      backgroundColor: 'var(--bg-input)',
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--text-primary)',
                    }
            }
            aria-live="polite"
          >
            <Clock className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{formatTimer(remainingSeconds)}</span>
          </div>

          <button
            type="button"
            onClick={() => setShowFinishConfirm(true)}
            className="btn-accent px-4 py-1.5 text-sm font-semibold rounded-xl cursor-pointer whitespace-nowrap"
          >
            Finalizar
          </button>
        </div>
      </div>

      {showFinishConfirm && (
        <div
          className="rounded-xl border p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
          style={{
            backgroundColor: 'var(--warn-bg)',
            borderColor: 'var(--warn-border)',
            color: 'var(--warn-text)',
          }}
        >
          <div className="flex items-start gap-2.5 text-sm">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <p>
              <strong>¿Entregar simulacro?</strong>{' '}
              {unansweredCount > 0
                ? `Quedan ${unansweredCount} sin responder.`
                : 'Todas respondidas.'}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowFinishConfirm(false)}
              className="btn-neutral px-3.5 py-1.5 text-xs font-semibold rounded-lg cursor-pointer whitespace-nowrap"
            >
              Volver
            </button>
            <button
              type="button"
              onClick={() => finishAttempt(false)}
              className="btn-accent px-3.5 py-1.5 text-xs font-semibold rounded-lg cursor-pointer whitespace-nowrap"
            >
              Confirmar
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <article className="lg:col-span-8 surface-card p-5 sm:p-6 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1 flex-1 min-w-0">
              <p className="text-xs text-[var(--text-muted)]">
                {currentQuestion.topic} · {SCOPE_LABELS[currentQuestion.scope ?? 'general']}
              </p>
              <h2 className="text-lg sm:text-[1.28rem] font-semibold text-[var(--text-primary)] leading-[1.38] max-w-[68ch]">
                {currentQuestion.prompt}
              </h2>
            </div>

            <button
              type="button"
              onClick={() => toggleFlag(currentQuestion.id)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-xl border transition-colors cursor-pointer shrink-0 whitespace-nowrap"
              style={
                isFlagged
                  ? {
                      backgroundColor: 'var(--warn-bg)',
                      borderColor: 'var(--warn-border)',
                      color: 'var(--warn-text)',
                    }
                  : {
                      backgroundColor: 'var(--bg-surface)',
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--text-secondary)',
                    }
              }
            >
              <Flag className="w-3.5 h-3.5" aria-hidden="true" />
              {isFlagged ? 'Marcada' : 'Marcar'}
            </button>
          </div>

          <fieldset className="space-y-2.5">
            <legend className="sr-only">Seleccione una opción</legend>
            {currentQuestion.options.map((opt, idx) => {
              const isSelected = selectedOption === idx;
              return (
                <button
                  key={`${currentQuestion.id}-opt-${idx}`}
                  type="button"
                  onClick={() => selectOption(currentQuestion.id, idx)}
                  aria-pressed={isSelected}
                  className="w-full text-left flex items-start gap-3 px-4 py-2.5 rounded-xl border text-[0.95rem] transition-all cursor-pointer"
                  style={
                    isSelected
                      ? {
                          backgroundColor: 'var(--accent-soft)',
                          borderColor: 'var(--accent)',
                          color: 'var(--text-primary)',
                          fontWeight: 500,
                        }
                      : {
                          backgroundColor: 'var(--bg-surface)',
                          borderColor: 'var(--border-subtle)',
                          color: 'var(--text-primary)',
                        }
                  }
                >
                  <span
                    className="w-7 h-7 rounded-lg font-mono text-xs font-semibold flex items-center justify-center shrink-0 border mt-0.5"
                    style={
                      isSelected
                        ? {
                            backgroundColor: 'var(--accent)',
                            borderColor: 'var(--accent)',
                            color: 'var(--accent-fg)',
                          }
                        : {
                            backgroundColor: 'var(--bg-subtle)',
                            borderColor: 'var(--border-subtle)',
                            color: 'var(--text-secondary)',
                          }
                    }
                  >
                    {OPTION_LETTERS[idx] ?? idx + 1}
                  </span>
                  <span className="leading-[1.45] pt-0.5">{opt}</span>
                </button>
              );
            })}
          </fieldset>

          <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between gap-3">
            <button
              type="button"
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
              className="btn-neutral inline-flex items-center gap-1 px-3.5 py-2 text-sm font-medium rounded-xl disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              Anterior
            </button>

            <span className="text-xs text-[var(--text-muted)] hidden sm:inline">
              {selectedOption === null
                ? 'Sin responder'
                : `Opción ${OPTION_LETTERS[selectedOption]}`}
            </span>

            {currentIndex < examQuestions.length - 1 ? (
              <button
                type="button"
                onClick={() =>
                  setCurrentIndex((prev) => Math.min(examQuestions.length - 1, prev + 1))
                }
                className="btn-accent inline-flex items-center gap-1 px-5 py-2 text-sm font-semibold rounded-xl cursor-pointer whitespace-nowrap"
              >
                Siguiente
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setShowFinishConfirm(true)}
                className="btn-accent inline-flex items-center gap-1 px-5 py-2 text-sm font-semibold rounded-xl cursor-pointer whitespace-nowrap"
              >
                Finalizar
              </button>
            )}
          </div>
        </article>

        <aside className="lg:col-span-4 surface-card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[var(--text-primary)]">Mapa</h3>
            <span className="text-xs font-mono text-[var(--text-muted)] tabular-nums">
              {answeredCount}/{examQuestions.length}
            </span>
          </div>

          <div className="grid grid-cols-5 sm:grid-cols-8 lg:grid-cols-5 gap-2">
            {examQuestions.map((q, idx) => {
              const answered = typeof answers[q.id] === 'number';
              const flagged = flaggedIds.has(q.id);
              const isCurrent = idx === currentIndex;

              let style: React.CSSProperties = {
                backgroundColor: 'var(--bg-input)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-secondary)',
              };
              if (flagged) {
                style = {
                  backgroundColor: 'var(--warn-bg)',
                  borderColor: 'var(--warn-border)',
                  color: 'var(--warn-text)',
                  fontWeight: 600,
                };
              } else if (answered) {
                style = {
                  backgroundColor: 'var(--accent)',
                  borderColor: 'var(--accent)',
                  color: 'var(--accent-fg)',
                  fontWeight: 600,
                };
              }

              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setCurrentIndex(idx)}
                  aria-label={`Pregunta ${idx + 1}`}
                  style={style}
                  className={`relative h-10 rounded-xl border text-xs font-mono tabular-nums transition-colors cursor-pointer ${
                    isCurrent ? 'ring-2 ring-[var(--text-primary)] ring-offset-2 ring-offset-[var(--bg-surface)]' : ''
                  }`}
                >
                  {idx + 1}
                  {flagged && (
                    <Flag className="w-2.5 h-2.5 absolute top-1 right-1" aria-hidden="true" />
                  )}
                </button>
              );
            })}
          </div>

          <ul className="pt-3 border-t border-[var(--border-subtle)] space-y-2 text-xs text-[var(--text-muted)]">
            <li className="flex items-center gap-2">
              <span
                className="w-3.5 h-3.5 rounded inline-block shrink-0"
                style={{ backgroundColor: 'var(--accent)' }}
              />
              <span>Respondida ({answeredCount})</span>
            </li>
            <li className="flex items-center gap-2">
              <span
                className="w-3.5 h-3.5 rounded border inline-block shrink-0"
                style={{
                  backgroundColor: 'var(--bg-input)',
                  borderColor: 'var(--border-strong)',
                }}
              />
              <span>Sin responder ({unansweredCount})</span>
            </li>
            <li className="flex items-center gap-2">
              <span
                className="w-3.5 h-3.5 rounded border inline-flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: 'var(--warn-bg)',
                  borderColor: 'var(--warn-border)',
                  color: 'var(--warn-text)',
                }}
              >
                <Flag className="w-2 h-2" aria-hidden="true" />
              </span>
              <span>Marcada ({flaggedIds.size})</span>
            </li>
          </ul>
        </aside>
      </div>
    </section>
  );
}
