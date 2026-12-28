import { useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Flag,
  RotateCcw,
  Settings,
  Shuffle,
  XCircle,
} from 'lucide-react';
import type { BalotarioFile, QuestionItem, QuestionScope } from '../types/exam';
import { SCOPE_LABELS } from '../types/exam';
import type { AppSettings } from '../types/settings';
import { getBalotarioTopics, getQuestionsByScope } from '../data';
import { getQuestionExplanation } from '../data/explanations';

interface StudyModeProps {
  balotario: BalotarioFile;
  settings: AppSettings;
  onStartExam: () => void;
  onOpenSettings: () => void;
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

function buildDeck(
  questions: QuestionItem[],
  topic: string,
  scope: 'all' | QuestionScope,
  size: number | 'all',
  randomOrder: boolean
): QuestionItem[] {
  const byScope = getQuestionsByScope(questions, scope);
  const filtered = topic === 'all' ? byScope : byScope.filter((q) => q.topic === topic);
  const ordered = randomOrder ? shuffleArray(filtered) : [...filtered];
  if (size === 'all') {
    return ordered;
  }
  return ordered.slice(0, Math.min(size, ordered.length));
}

export function StudyMode({
  balotario,
  settings,
  onStartExam,
  onOpenSettings,
}: StudyModeProps) {
  const topics = useMemo(() => getBalotarioTopics(balotario), [balotario]);
  const initialTopic =
    settings.studyDefaultTopic !== 'all' && topics.includes(settings.studyDefaultTopic)
      ? settings.studyDefaultTopic
      : 'all';

  const [selectedTopic, setSelectedTopic] = useState<string>(initialTopic);
  const [selectedScope, setSelectedScope] = useState<'all' | QuestionScope>(
    settings.studyDefaultScope
  );
  const [sessionSize, setSessionSize] = useState<number | 'all'>(settings.studySessionSize);
  const [deck, setDeck] = useState<QuestionItem[]>(() =>
    buildDeck(
      balotario.questions,
      initialTopic,
      settings.studyDefaultScope,
      settings.studySessionSize,
      settings.studyRandomOrder
    )
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [showResults, setShowResults] = useState(false);
  const [reviewFilter, setReviewFilter] = useState<'all' | 'incorrect' | 'correct'>('all');

  const passingPercent = settings.examPassingPercent;

  const scopeCounts = useMemo(() => {
    const counts: Record<'all' | QuestionScope, number> = {
      all: balotario.questions.length,
      general: 0,
      short: 0,
      long: 0,
    };
    for (const q of balotario.questions) {
      counts[q.scope ?? 'general'] += 1;
    }
    return counts;
  }, [balotario]);

  const poolCount = useMemo(() => {
    const byScope = getQuestionsByScope(balotario.questions, selectedScope);
    return selectedTopic === 'all'
      ? byScope.length
      : byScope.filter((q) => q.topic === selectedTopic).length;
  }, [balotario.questions, selectedScope, selectedTopic]);

  const startNewSession = (
    nextTopic = selectedTopic,
    nextScope = selectedScope,
    nextSize = sessionSize,
    forceShuffle?: boolean
  ) => {
    const shouldShuffle = forceShuffle ?? settings.studyRandomOrder;
    const nextDeck = buildDeck(balotario.questions, nextTopic, nextScope, nextSize, shouldShuffle);
    setSelectedTopic(nextTopic);
    setSelectedScope(nextScope);
    setSessionSize(nextSize);
    setDeck(nextDeck);
    setCurrentIndex(0);
    setAnswers({});
    setShowResults(false);
    setReviewFilter('all');
  };

  const handleSelectOption = (questionId: string, optionIndex: number) => {
    if (typeof answers[questionId] === 'number') return;
    setAnswers((prev) => ({
      ...prev,
      [questionId]: optionIndex,
    }));
  };

  const answeredCount = useMemo(
    () => deck.filter((q) => typeof answers[q.id] === 'number').length,
    [deck, answers]
  );

  const summary = useMemo(() => {
    let correct = 0;
    let incorrect = 0;
    let unanswered = 0;
    const topicMap = new Map<string, { topic: string; total: number; correct: number }>();

    for (const q of deck) {
      const chosen = answers[q.id];
      const item = topicMap.get(q.topic) ?? { topic: q.topic, total: 0, correct: 0 };
      item.total += 1;
      if (typeof chosen !== 'number') {
        unanswered += 1;
      } else if (chosen === q.correctIndex) {
        correct += 1;
        item.correct += 1;
      } else {
        incorrect += 1;
      }
      topicMap.set(q.topic, item);
    }

    const total = deck.length;
    const percent = total > 0 ? Math.round((correct / total) * 1000) / 10 : 0;
    const passed = percent >= passingPercent;
    const breakdown = Array.from(topicMap.values()).map((t) => ({
      ...t,
      percent: t.total > 0 ? Math.round((t.correct / t.total) * 100) : 0,
    }));

    return { total, correct, incorrect, unanswered, percent, passed, breakdown };
  }, [deck, answers, passingPercent]);

  const currentQuestion = deck[currentIndex] ?? null;
  const chosenForCurrent = currentQuestion ? answers[currentQuestion.id] : undefined;
  const isCurrentAnswered = typeof chosenForCurrent === 'number';
  const isCurrentCorrect =
    currentQuestion && isCurrentAnswered && chosenForCurrent === currentQuestion.correctIndex;
  const isLastQuestion = currentIndex === deck.length - 1;

  const filteredReview = useMemo(() => {
    return deck.filter((q) => {
      const chosen = answers[q.id];
      if (reviewFilter === 'correct') return chosen === q.correctIndex;
      if (reviewFilter === 'incorrect') {
        return typeof chosen === 'number' && chosen !== q.correctIndex;
      }
      return true;
    });
  }, [deck, answers, reviewFilter]);

  if (showResults) {
    return (
      <section className="space-y-5">
        <div
          className="rounded-2xl border p-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between"
          style={{
            backgroundColor: summary.passed ? 'var(--ok-bg)' : 'var(--err-bg)',
            borderColor: summary.passed ? 'var(--ok-border)' : 'var(--err-border)',
            color: summary.passed ? 'var(--ok-text)' : 'var(--err-text)',
          }}
        >
          <div className="flex items-start gap-3.5">
            {summary.passed ? (
              <CheckCircle2 className="w-9 h-9 shrink-0 mt-0.5" aria-hidden="true" />
            ) : (
              <XCircle className="w-9 h-9 shrink-0 mt-0.5" aria-hidden="true" />
            )}
            <div>
              <h1 className="text-3xl font-bold tracking-tight">
                {summary.passed ? 'APROBADO' : 'DESAPROBADO'}
              </h1>
              <p className="text-sm mt-0.5 opacity-90 tabular-nums">
                {summary.correct} de {summary.total} ({summary.percent}%) · Mínimo {passingPercent}%
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => startNewSession(selectedTopic, selectedScope, sessionSize, true)}
              className="btn-accent inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-xl cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              Nueva ronda
            </button>
            <button
              type="button"
              onClick={onStartExam}
              className="btn-neutral px-4 py-2.5 text-sm font-semibold rounded-xl cursor-pointer whitespace-nowrap"
            >
              Simulacro
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="surface-soft p-4">
            <p className="text-xs text-[var(--text-muted)]">Puntaje</p>
            <p className="mt-1 text-2xl font-bold font-mono tabular-nums text-[var(--text-primary)]">
              {summary.correct}/{summary.total}
            </p>
          </div>
          <div className="surface-soft p-4">
            <p className="text-xs text-[var(--text-muted)]">Nota</p>
            <p className="mt-1 text-2xl font-bold font-mono tabular-nums text-[var(--text-primary)]">
              {summary.percent}%
            </p>
          </div>
          <div className="surface-soft p-4">
            <p className="text-xs text-[var(--text-muted)]">Errores</p>
            <p
              className="mt-1 text-2xl font-bold font-mono tabular-nums"
              style={{ color: 'var(--err-text)' }}
            >
              {summary.incorrect}
            </p>
          </div>
          <div className="surface-soft p-4">
            <p className="text-xs text-[var(--text-muted)]">Sin responder</p>
            <p className="mt-1 text-2xl font-bold font-mono tabular-nums text-[var(--text-secondary)]">
              {summary.unanswered}
            </p>
          </div>
        </div>

        <div className="surface-card p-5 space-y-3.5">
          <h2 className="text-base font-bold text-[var(--text-primary)]">Por tema</h2>
          <div className="space-y-3">
            {summary.breakdown.map((item) => {
              const ok = item.percent >= passingPercent;
              return (
                <div key={item.topic} className="space-y-1">
                  <div className="flex items-center justify-between text-sm gap-2">
                    <span className="font-medium text-[var(--text-primary)]">{item.topic}</span>
                    <span className="font-mono text-xs tabular-nums text-[var(--text-muted)]">
                      {item.correct}/{item.total} ·{' '}
                      <strong style={{ color: ok ? 'var(--ok-text)' : 'var(--err-text)' }}>
                        {item.percent}%
                      </strong>
                    </span>
                  </div>
                  <div className="w-full h-2 bg-[var(--bg-subtle)] rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${item.percent}%`,
                        backgroundColor: ok ? 'var(--ok-solid)' : 'var(--err-solid)',
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold text-[var(--text-primary)]">Revisión</h2>
            <div className="inline-flex gap-1 p-1 bg-[var(--bg-subtle)] rounded-xl">
              {(
                [
                  ['all', 'Todas', summary.total],
                  ['incorrect', 'Errores', summary.incorrect],
                  ['correct', 'Aciertos', summary.correct],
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
              {filteredReview.map((q, idx) => {
                const chosen = answers[q.id];
                const isCorrect = chosen === q.correctIndex;
                const isUnanswered = typeof chosen !== 'number';
                const exp =
                  !isCorrect && !isUnanswered
                    ? getQuestionExplanation(q.id, q.explanation)
                    : null;
                return (
                  <article key={q.id} className="surface-card p-5 space-y-3">
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-0.5">
                        <p className="text-xs text-[var(--text-muted)]">{q.topic}</p>
                        <h3 className="text-base font-semibold text-[var(--text-primary)] leading-snug">
                          {idx + 1}. {q.prompt}
                        </h3>
                      </div>
                      <span
                        className="text-xs font-semibold shrink-0 whitespace-nowrap"
                        style={{
                          color: isCorrect
                            ? 'var(--ok-text)'
                            : isUnanswered
                              ? 'var(--text-muted)'
                              : 'var(--err-text)',
                        }}
                      >
                        {isCorrect ? 'Correcta' : isUnanswered ? 'Omitida' : 'Incorrecta'}
                      </span>
                    </div>
                    <ul className="space-y-1.5 text-sm">
                      {q.options.map((opt, optIdx) => {
                        const isRight = optIdx === q.correctIndex;
                        const isChosen = optIdx === chosen;
                        return (
                          <li
                            key={`${q.id}-r-${optIdx}`}
                            className="flex items-start justify-between gap-3 px-3.5 py-2 rounded-xl border"
                            style={
                              isRight
                                ? {
                                    backgroundColor: 'var(--ok-bg)',
                                    borderColor: 'var(--ok-border)',
                                    color: 'var(--ok-text)',
                                    fontWeight: 500,
                                  }
                                : isChosen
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
                            <span>
                              <strong className="font-mono text-xs mr-2">
                                {OPTION_LETTERS[optIdx] ?? optIdx + 1}.
                              </strong>
                              {opt}
                            </span>
                            <span className="text-xs font-semibold shrink-0 whitespace-nowrap">
                              {isChosen && isRight
                                ? 'Tu respuesta'
                                : isRight
                                  ? 'Correcta'
                                  : isChosen
                                    ? 'Elegida'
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
                          className="w-4 h-4 shrink-0 mt-0.5 text-[var(--accent-text)]"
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

  const explanationText =
    currentQuestion && isCurrentAnswered
      ? getQuestionExplanation(currentQuestion.id, currentQuestion.explanation)
      : null;
  const shouldShowExplanation =
    explanationText &&
    ((isCurrentCorrect && settings.studyExplainOnCorrect) ||
      (!isCurrentCorrect && settings.studyExplainOnWrong));

  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      {/* Main single-question stage */}
      <div className="lg:col-span-8 xl:col-span-9 min-w-0">
        {deck.length === 0 || !currentQuestion ? (
          <div className="surface-card p-8 text-center space-y-3">
            <h1 className="text-lg font-semibold text-[var(--text-primary)]">
              Sin preguntas para este filtro
            </h1>
            <button
              type="button"
              onClick={() => startNewSession('all', 'all', sessionSize)}
              className="btn-accent inline-flex items-center px-4 py-2 text-sm font-semibold rounded-xl cursor-pointer"
            >
              Ver todas
            </button>
          </div>
        ) : (
          <article className="surface-card p-5 sm:p-6 space-y-4">
            {/* Minimal progress bar */}
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
                <div className="flex flex-wrap items-center gap-x-2">
                  <span className="font-mono font-semibold text-[var(--accent-text)] tabular-nums">
                    {currentIndex + 1} / {deck.length}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="text-[var(--text-secondary)] font-medium">
                    {currentQuestion.topic}
                  </span>
                </div>
                <span className="font-mono tabular-nums">
                  {answeredCount} respondidas
                </span>
              </div>
              <div className="w-full h-1.5 bg-[var(--bg-subtle)] rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${((currentIndex + 1) / deck.length) * 100}%`,
                    backgroundColor: 'var(--accent)',
                  }}
                />
              </div>
            </div>

            {/* Clean readable question */}
            <h1 className="text-lg sm:text-[1.28rem] font-semibold text-[var(--text-primary)] leading-[1.38] max-w-[68ch]">
              {currentQuestion.prompt}
            </h1>

            {/* Options */}
            <fieldset className="space-y-2.5">
              <legend className="sr-only">Elige una respuesta</legend>
              {currentQuestion.options.map((opt, idx) => {
                const isChosen = chosenForCurrent === idx;
                const isCorrectOpt = idx === currentQuestion.correctIndex;

                let btnStyle: React.CSSProperties = {
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                };
                let badgeStyle: React.CSSProperties = {
                  backgroundColor: 'var(--bg-subtle)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-secondary)',
                };
                let statusLabel: string | null = null;

                if (isCurrentAnswered) {
                  if (isCorrectOpt) {
                    btnStyle = {
                      backgroundColor: 'var(--ok-bg)',
                      borderColor: 'var(--ok-border)',
                      color: 'var(--ok-text)',
                      fontWeight: 500,
                    };
                    badgeStyle = {
                      backgroundColor: 'var(--ok-solid)',
                      borderColor: 'var(--ok-solid)',
                      color: '#FFFFFF',
                    };
                    statusLabel = isChosen ? 'Correcta' : 'Respuesta correcta';
                  } else if (isChosen) {
                    btnStyle = {
                      backgroundColor: 'var(--err-bg)',
                      borderColor: 'var(--err-border)',
                      color: 'var(--err-text)',
                      fontWeight: 500,
                    };
                    badgeStyle = {
                      backgroundColor: 'var(--err-solid)',
                      borderColor: 'var(--err-solid)',
                      color: '#FFFFFF',
                    };
                    statusLabel = 'Tu respuesta';
                  } else {
                    btnStyle = {
                      backgroundColor: 'var(--bg-input)',
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--text-muted)',
                      opacity: 0.72,
                    };
                  }
                }

                return (
                  <button
                    key={`${currentQuestion.id}-opt-${idx}`}
                    type="button"
                    disabled={isCurrentAnswered}
                    onClick={() => handleSelectOption(currentQuestion.id, idx)}
                    style={btnStyle}
                    className={`w-full text-left flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 px-4 py-2.5 rounded-xl border text-[0.95rem] transition-colors ${
                      isCurrentAnswered
                        ? 'cursor-default'
                        : 'cursor-pointer hover:border-[var(--accent)] hover:bg-[var(--accent-soft)]'
                    }`}
                  >
                    <span className="flex items-start gap-3">
                      <span
                        style={badgeStyle}
                        className="w-7 h-7 rounded-lg font-mono text-xs font-semibold flex items-center justify-center shrink-0 border mt-0.5"
                      >
                        {OPTION_LETTERS[idx] ?? idx + 1}
                      </span>
                      <span className="leading-[1.45] pt-0.5">{opt}</span>
                    </span>

                    {statusLabel && (
                      <span
                        className="inline-flex items-center gap-1 text-xs font-semibold shrink-0 whitespace-nowrap ml-10 sm:ml-0"
                        style={{ color: isCorrectOpt ? 'var(--ok-text)' : 'var(--err-text)' }}
                      >
                        {isCorrectOpt ? (
                          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                        ) : (
                          <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                        )}
                        {statusLabel}
                      </span>
                    )}
                  </button>
                );
              })}
            </fieldset>

            {/* Didactic feedback */}
            {isCurrentAnswered && (
              <div
                role="status"
                aria-live="polite"
                className="rounded-xl border px-4 py-3 space-y-2"
                style={{
                  backgroundColor: isCurrentCorrect ? 'var(--ok-bg)' : 'var(--err-bg)',
                  borderColor: isCurrentCorrect ? 'var(--ok-border)' : 'var(--err-border)',
                  color: isCurrentCorrect ? 'var(--ok-text)' : 'var(--err-text)',
                }}
              >
                <div className="flex items-start gap-2 text-sm font-semibold">
                  {isCurrentCorrect ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                      <span>Correcta.</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                      <span>
                        Incorrecta. La correcta es{' '}
                        <strong className="font-mono">
                          {OPTION_LETTERS[currentQuestion.correctIndex] ??
                            currentQuestion.correctIndex + 1}
                        </strong>
                        .
                      </span>
                    </>
                  )}
                </div>

                {shouldShowExplanation && (
                  <div
                    className="rounded-lg border px-3 py-2 flex items-start gap-2 text-sm leading-relaxed"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    <BookOpen
                      className="w-4 h-4 shrink-0 mt-0.5 text-[var(--accent-text)]"
                      aria-hidden="true"
                    />
                    <p>
                      <strong className="text-[var(--text-primary)]">Explicación:</strong>{' '}
                      {explanationText}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Footer nav */}
            <div className="pt-3 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2.5">
              <button
                type="button"
                disabled={currentIndex === 0}
                onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
                className="btn-neutral inline-flex items-center gap-1 px-3.5 py-2 text-sm font-medium rounded-xl disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                Anterior
              </button>

              <div className="flex items-center gap-2">
                {answeredCount > 0 && !isLastQuestion && (
                  <button
                    type="button"
                    onClick={() => setShowResults(true)}
                    className="btn-neutral inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium rounded-xl cursor-pointer whitespace-nowrap"
                  >
                    <Flag className="w-3.5 h-3.5" aria-hidden="true" />
                    Resultado
                  </button>
                )}

                {!isLastQuestion ? (
                  <button
                    type="button"
                    onClick={() =>
                      setCurrentIndex((prev) => Math.min(deck.length - 1, prev + 1))
                    }
                    className="btn-accent inline-flex items-center gap-1 px-5 py-2 text-sm font-semibold rounded-xl cursor-pointer whitespace-nowrap"
                  >
                    Siguiente
                    <ChevronRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowResults(true)}
                    className="btn-accent inline-flex items-center gap-1 px-5 py-2 text-sm font-semibold rounded-xl cursor-pointer whitespace-nowrap"
                  >
                    Ver resultado
                    <ChevronRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
          </article>
        )}
      </div>

      {/* Clean compact sidebar */}
      <aside className="lg:col-span-4 xl:col-span-3 surface-card p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-bold text-[var(--text-primary)]">Estudio</h2>
          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Abrir configuración"
            title="Configuración"
            className="btn-neutral p-1.5 rounded-lg cursor-pointer"
          >
            <Settings className="w-3.5 h-3.5 text-[var(--text-secondary)]" aria-hidden="true" />
          </button>
        </div>

        {/* Live score strip */}
        <div className="grid grid-cols-3 gap-2 py-2.5 border-y border-[var(--border-subtle)] text-center">
          <div>
            <p className="text-[11px] text-[var(--text-muted)]">Hechas</p>
            <p className="text-lg font-bold font-mono tabular-nums text-[var(--text-primary)]">
              {answeredCount}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-[var(--text-muted)]">Bien</p>
            <p
              className="text-lg font-bold font-mono tabular-nums"
              style={{ color: 'var(--ok-text)' }}
            >
              {summary.correct}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-[var(--text-muted)]">Mal</p>
            <p
              className="text-lg font-bold font-mono tabular-nums"
              style={{ color: 'var(--err-text)' }}
            >
              {summary.incorrect}
            </p>
          </div>
        </div>

        {/* Quick filters */}
        <div className="space-y-3.5">
          <div className="space-y-1">
            <label
              htmlFor="study-topic-filter"
              className="block text-xs font-semibold text-[var(--text-secondary)]"
            >
              Tema
            </label>
            <select
              id="study-topic-filter"
              value={selectedTopic}
              onChange={(e) => startNewSession(e.target.value, selectedScope, sessionSize)}
              className="w-full px-3 py-2 text-sm text-[var(--text-primary)] bg-[var(--bg-input)] border border-[var(--border-subtle)] rounded-xl focus:border-[var(--accent)] focus:outline-none"
            >
              <option value="all">Todos</option>
              {topics.map((topic) => (
                <option key={topic} value={topic}>
                  {topic}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <span className="block text-xs font-semibold text-[var(--text-secondary)]">
              Alcance
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              {(['all', 'general', 'short', 'long'] as const).map((scope) => {
                const count = scopeCounts[scope];
                const isDisabled = scope !== 'all' && count === 0;
                const isActive = selectedScope === scope;
                return (
                  <button
                    key={scope}
                    type="button"
                    disabled={isDisabled}
                    onClick={() => startNewSession(selectedTopic, scope, sessionSize)}
                    className={`px-2 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                      isActive
                        ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--accent-text)] font-semibold'
                        : 'bg-[var(--bg-input)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                    }`}
                  >
                    {scope === 'all' ? 'Todas' : SCOPE_LABELS[scope]}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1">
            <span className="block text-xs font-semibold text-[var(--text-secondary)]">
              Ronda
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              {([10, 20, 40, 'all'] as const).map((opt) => {
                const disabled = opt !== 'all' && opt > poolCount;
                const active = sessionSize === opt;
                return (
                  <button
                    key={String(opt)}
                    type="button"
                    disabled={disabled}
                    onClick={() => startNewSession(selectedTopic, selectedScope, opt)}
                    className={`px-2 py-1.5 text-xs font-mono font-semibold rounded-lg border transition-colors tabular-nums cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                      active
                        ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--accent-text)]'
                        : 'bg-[var(--bg-input)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                    }`}
                  >
                    {opt === 'all' ? `Todas (${poolCount})` : `${opt}`}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="space-y-2 pt-2 border-t border-[var(--border-subtle)]">
          <button
            type="button"
            onClick={() => startNewSession(selectedTopic, selectedScope, sessionSize, true)}
            className="btn-neutral w-full inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium rounded-xl cursor-pointer"
          >
            <Shuffle className="w-3.5 h-3.5" aria-hidden="true" />
            Mezclar
          </button>
          <button
            type="button"
            onClick={onStartExam}
            className="btn-accent w-full inline-flex items-center justify-center px-4 py-2 text-sm font-semibold rounded-xl cursor-pointer"
          >
            Simulacro
          </button>
        </div>
      </aside>
    </section>
  );
}
