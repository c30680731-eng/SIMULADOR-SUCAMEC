import { useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Flag,
  MinusCircle,
  RotateCcw,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import type { ExamAttemptResult } from '../types/exam';
import { CATEGORY_PLATFORMS, SCOPE_LABELS } from '../types/exam';
import { getQuestionExplanation } from '../data/explanations';

interface ExamResultsProps {
  result: ExamAttemptResult;
  onRetry: () => void;
  onGoToManipulation: () => void;
  onGoToStudy: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

function formatDuration(totalSeconds: number): string {
  const safe = Math.max(0, totalSeconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

type ReviewFilter = 'all' | 'incorrect' | 'unanswered' | 'correct' | 'flagged';

export function ExamResults({
  result,
  onRetry,
  onGoToManipulation,
  onGoToStudy,
}: ExamResultsProps) {
  const [threshold, setThreshold] = useState(result.passingScorePercent);
  const [reviewFilter, setReviewFilter] = useState<ReviewFilter>('all');

  const stats = useMemo(() => {
    let correct = 0;
    let incorrect = 0;
    let unanswered = 0;
    const topicMap = new Map<string, { topic: string; total: number; correct: number }>();

    for (const q of result.questions) {
      const userAns = result.answers[q.id];
      const existing = topicMap.get(q.topic) ?? { topic: q.topic, total: 0, correct: 0 };
      existing.total += 1;

      if (typeof userAns !== 'number') {
        unanswered += 1;
      } else if (userAns === q.correctIndex) {
        correct += 1;
        existing.correct += 1;
      } else {
        incorrect += 1;
      }
      topicMap.set(q.topic, existing);
    }

    const total = result.questions.length;
    const percentage = total > 0 ? Math.round((correct / total) * 1000) / 10 : 0;
    const passed = percentage >= threshold;
    const breakdown = Array.from(topicMap.values()).map((item) => ({
      ...item,
      percent: item.total > 0 ? Math.round((item.correct / item.total) * 100) : 0,
    }));

    return { total, correct, incorrect, unanswered, percentage, passed, breakdown };
  }, [result, threshold]);

  const flaggedSet = useMemo(() => new Set(result.flaggedIds), [result.flaggedIds]);

  const filteredReview = useMemo(() => {
    return result.questions.filter((q) => {
      const userAns = result.answers[q.id];
      if (reviewFilter === 'correct') return userAns === q.correctIndex;
      if (reviewFilter === 'incorrect') {
        return typeof userAns === 'number' && userAns !== q.correctIndex;
      }
      if (reviewFilter === 'unanswered') return typeof userAns !== 'number';
      if (reviewFilter === 'flagged') return flaggedSet.has(q.id);
      return true;
    });
  }, [result, reviewFilter, flaggedSet]);

  const categoryConfig = CATEGORY_PLATFORMS[result.category];

  return (
    <section className="space-y-5">
      <div
        className="rounded-2xl border p-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between"
        style={{
          backgroundColor: stats.passed ? 'var(--ok-bg)' : 'var(--err-bg)',
          borderColor: stats.passed ? 'var(--ok-border)' : 'var(--err-border)',
          color: stats.passed ? 'var(--ok-text)' : 'var(--err-text)',
        }}
      >
        <div className="flex items-start gap-3.5">
          {stats.passed ? (
            <CheckCircle2 className="w-9 h-9 shrink-0 mt-0.5" aria-hidden="true" />
          ) : (
            <XCircle className="w-9 h-9 shrink-0 mt-0.5" aria-hidden="true" />
          )}
          <div>
            <p className="text-xs font-medium opacity-80">
              {result.category} · {categoryConfig.shortTitle}
              {result.finishedByTimeout ? ' · Tiempo agotado' : ''}
            </p>
            <h1 className="text-3xl font-bold tracking-tight">
              {stats.passed ? 'APROBADO' : 'DESAPROBADO'}
            </h1>
            <p className="text-sm mt-0.5 opacity-90 tabular-nums">
              {stats.correct}/{stats.total} aciertos ({stats.percentage}%) · Mínimo {threshold}%
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onGoToManipulation}
            className="btn-accent inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold rounded-xl cursor-pointer whitespace-nowrap"
          >
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            Manipulación
          </button>
          <button
            type="button"
            onClick={onRetry}
            className="btn-neutral inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold rounded-xl cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            Reintentar
          </button>
          <button
            type="button"
            onClick={onGoToStudy}
            className="px-3 py-2 text-sm font-medium underline-offset-4 hover:underline cursor-pointer whitespace-nowrap"
          >
            Estudio
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="surface-soft p-4">
          <p className="text-xs text-[var(--text-muted)]">Puntaje</p>
          <p className="mt-1 text-2xl font-bold font-mono tabular-nums text-[var(--text-primary)]">
            {stats.correct}/{stats.total}
          </p>
          <p className="mt-0.5 text-xs text-[var(--text-muted)] tabular-nums">
            {stats.incorrect} erradas · {stats.unanswered} omitidas
          </p>
        </div>

        <div className="surface-soft p-4">
          <p className="text-xs text-[var(--text-muted)]">Nota</p>
          <p className="mt-1 text-2xl font-bold font-mono tabular-nums text-[var(--text-primary)]">
            {stats.percentage}%
          </p>
          <p className="mt-0.5 text-xs text-[var(--text-muted)]">
            {stats.passed ? 'Supera el mínimo' : 'Bajo el mínimo'}
          </p>
        </div>

        <div className="surface-soft p-4">
          <label htmlFor="results-threshold" className="block text-xs text-[var(--text-muted)]">
            Mínimo
          </label>
          <select
            id="results-threshold"
            value={threshold}
            onChange={(e) => setThreshold(Number(e.target.value))}
            className="mt-1 text-xl font-bold font-mono tabular-nums text-[var(--text-primary)] bg-[var(--bg-input)] border border-[var(--border-subtle)] rounded-lg px-2.5 py-0.5 focus:outline-none focus:border-[var(--accent)]"
          >
            {[60, 65, 70, 75, 80, 85, 90].map((val) => (
              <option key={val} value={val}>
                {val}%
              </option>
            ))}
          </select>
        </div>

        <div className="surface-soft p-4">
          <p className="text-xs text-[var(--text-muted)]">Tiempo</p>
          <p className="mt-1 text-2xl font-bold font-mono tabular-nums text-[var(--text-primary)]">
            {formatDuration(result.elapsedSeconds)}
          </p>
          <p className="mt-0.5 text-xs text-[var(--text-muted)] tabular-nums">
            Límite {formatDuration(result.durationLimitSeconds)}
          </p>
        </div>
      </div>

      <div className="surface-card p-5 space-y-3.5">
        <h2 className="text-base font-bold text-[var(--text-primary)]">Por tema</h2>
        <div className="space-y-3">
          {stats.breakdown.map((item) => {
            const strong = item.percent >= threshold;
            return (
              <div key={item.topic} className="space-y-1">
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="font-medium text-[var(--text-primary)]">{item.topic}</span>
                  <span className="font-mono text-xs tabular-nums text-[var(--text-muted)] shrink-0">
                    {item.correct}/{item.total} ·{' '}
                    <strong style={{ color: strong ? 'var(--ok-text)' : 'var(--err-text)' }}>
                      {item.percent}%
                    </strong>
                  </span>
                </div>
                <div className="w-full h-2 bg-[var(--bg-subtle)] rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${item.percent}%`,
                      backgroundColor: strong ? 'var(--ok-solid)' : 'var(--err-solid)',
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="space-y-3.5">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-base font-bold text-[var(--text-primary)]">Revisión</h2>
          <div className="inline-flex flex-wrap gap-1 p-1 bg-[var(--bg-subtle)] rounded-xl">
            {(
              [
                ['all', 'Todas', stats.total],
                ['incorrect', 'Errores', stats.incorrect],
                ['unanswered', 'Omitidas', stats.unanswered],
                ['correct', 'Correctas', stats.correct],
                ['flagged', 'Marcadas', flaggedSet.size],
              ] as const
            ).map(([key, label, count]) => (
              <button
                key={key}
                type="button"
                onClick={() => setReviewFilter(key)}
                className={`px-3 py-1 text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                  reviewFilter === key
                    ? 'bg-[var(--bg-surface)] text-[var(--accent-text)] font-semibold shadow-xs'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {label}
                <span className="ml-1 font-mono opacity-75">{count}</span>
              </button>
            ))}
          </div>
        </div>

        {filteredReview.length === 0 ? (
          <div className="surface-soft p-6 text-center text-sm text-[var(--text-muted)]">
            Sin preguntas en este filtro.
          </div>
        ) : (
          <div className="space-y-3.5">
            {filteredReview.map((q) => {
              const userAns = result.answers[q.id];
              const isUnanswered = typeof userAns !== 'number';
              const isCorrect = !isUnanswered && userAns === q.correctIndex;
              const isFlagged = flaggedSet.has(q.id);
              const exp = !isCorrect ? getQuestionExplanation(q.id, q.explanation) : null;

              return (
                <article key={q.id} className="surface-card p-5 space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-0.5 flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2 text-xs text-[var(--text-muted)]">
                        <span>{q.topic}</span>
                        <span aria-hidden="true">·</span>
                        <span>{SCOPE_LABELS[q.scope ?? 'general']}</span>
                        {isFlagged && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span
                              className="inline-flex items-center gap-1 font-medium"
                              style={{ color: 'var(--warn-text)' }}
                            >
                              <Flag className="w-3 h-3" aria-hidden="true" />
                              Marcada
                            </span>
                          </>
                        )}
                      </div>
                      <h3 className="text-base font-semibold text-[var(--text-primary)] leading-snug">
                        {q.prompt}
                      </h3>
                    </div>

                    <span
                      className="inline-flex items-center gap-1 text-xs font-semibold shrink-0 whitespace-nowrap"
                      style={{
                        color: isCorrect
                          ? 'var(--ok-text)'
                          : isUnanswered
                            ? 'var(--text-muted)'
                            : 'var(--err-text)',
                      }}
                    >
                      {isCorrect ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                          Correcta
                        </>
                      ) : isUnanswered ? (
                        <>
                          <MinusCircle className="w-3.5 h-3.5" aria-hidden="true" />
                          Omitida
                        </>
                      ) : (
                        <>
                          <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                          Incorrecta
                        </>
                      )}
                    </span>
                  </div>

                  <ul className="space-y-1.5 text-sm">
                    {q.options.map((opt, idx) => {
                      const isRightOpt = idx === q.correctIndex;
                      const isChosenOpt = userAns === idx;
                      return (
                        <li
                          key={`${q.id}-rev-${idx}`}
                          className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5 px-3.5 py-2 rounded-xl border"
                          style={
                            isRightOpt
                              ? {
                                  backgroundColor: 'var(--ok-bg)',
                                  borderColor: 'var(--ok-border)',
                                  color: 'var(--ok-text)',
                                  fontWeight: 500,
                                }
                              : isChosenOpt
                                ? {
                                    backgroundColor: 'var(--err-bg)',
                                    borderColor: 'var(--err-border)',
                                    color: 'var(--err-text)',
                                    fontWeight: 500,
                                  }
                                : {
                                    backgroundColor: 'var(--bg-input)',
                                    borderColor: 'var(--border-subtle)',
                                    color: 'var(--text-secondary)',
                                  }
                          }
                        >
                          <div className="flex items-start gap-2">
                            <span className="font-mono text-xs font-semibold mt-0.5 shrink-0">
                              {OPTION_LETTERS[idx] ?? idx + 1}.
                            </span>
                            <span>{opt}</span>
                          </div>
                          <span className="text-xs font-semibold shrink-0 whitespace-nowrap ml-5 sm:ml-0">
                            {isChosenOpt && !isRightOpt
                              ? 'Elegida'
                              : isChosenOpt && isRightOpt
                                ? 'Tu respuesta'
                                : isRightOpt
                                  ? 'Correcta'
                                  : ''}
                          </span>
                        </li>
                      );
                    })}
                  </ul>

                  {exp && (
                    <div
                      className="rounded-xl border px-3.5 py-2.5 text-sm flex items-start gap-2.5"
                      style={{
                        backgroundColor: 'var(--accent-soft)',
                        borderColor: 'var(--accent-soft-border)',
                        color: 'var(--text-primary)',
                      }}
                    >
                      <BookOpen
                        className="w-4 h-4 text-[var(--accent-text)] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <p className="leading-relaxed">
                        <strong>Por qué:</strong> {exp}
                      </p>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
