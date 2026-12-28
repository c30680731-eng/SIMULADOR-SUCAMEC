import {
  BookOpen,
  Check,
  ClipboardCheck,
  Moon,
  RotateCcw,
  Shield,
  Sun,
  Type,
} from 'lucide-react';
import type { BalotarioFile, LicenseCategory, QuestionScope } from '../types/exam';
import { CATEGORY_PLATFORMS, LICENSE_CATEGORIES, SCOPE_LABELS } from '../types/exam';
import type { AppSettings, FontScale } from '../types/settings';
import { DEFAULT_SETTINGS, TACTICAL_THEMES } from '../types/settings';
import { getBalotarioTopics, getQuestionsByScope } from '../data';
import { useMemo } from 'react';

interface SettingsViewProps {
  settings: AppSettings;
  category: LicenseCategory;
  balotario: BalotarioFile;
  onChangeSettings: (patch: Partial<AppSettings>) => void;
  onResetSettings: () => void;
  onSelectCategory: (cat: LicenseCategory) => void;
  onGoToStudy: () => void;
  onStartExam: () => void;
}

function ToggleRow({
  label,
  hint,
  checked,
  onToggle,
}: {
  label: string;
  hint: string;
  checked: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-2.5">
      <div className="min-w-0">
        <p className="text-sm font-semibold text-[var(--text-primary)]">{label}</p>
        <p className="text-xs text-[var(--text-muted)]">{hint}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={onToggle}
        className="relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer"
        style={{
          backgroundColor: checked ? 'var(--accent)' : 'var(--border-strong)',
        }}
      >
        <span
          className={`inline-block h-4.5 w-4.5 transform rounded-full bg-white shadow-xs transition-transform ${
            checked ? 'translate-x-5.5' : 'translate-x-1'
          }`}
        />
      </button>
    </div>
  );
}

export function SettingsView({
  settings,
  category,
  balotario,
  onChangeSettings,
  onResetSettings,
  onSelectCategory,
  onGoToStudy,
  onStartExam,
}: SettingsViewProps) {
  const topics = useMemo(() => getBalotarioTopics(balotario), [balotario]);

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
  }, [balotario.questions]);

  const poolCount = useMemo(() => {
    const byScope = getQuestionsByScope(balotario.questions, settings.studyDefaultScope);
    return settings.studyDefaultTopic === 'all'
      ? byScope.length
      : byScope.filter((q) => q.topic === settings.studyDefaultTopic).length;
  }, [balotario.questions, settings.studyDefaultScope, settings.studyDefaultTopic]);

  const fontScales: { id: FontScale; label: string; sample: string }[] = [
    { id: 'normal', label: 'Normal', sample: 'Aa' },
    { id: 'comfortable', label: 'Cómodo', sample: 'Aa' },
    { id: 'large', label: 'Grande', sample: 'Aa' },
  ];

  const isNight = settings.appearance === 'night';

  return (
    <section className="space-y-5">
      {/* Top heading + direct actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
            Configuración
          </h1>
          <p className="text-sm text-[var(--text-muted)]">
            Personaliza el aspecto visual y cómo prefieres estudiar y practicar.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onResetSettings}
            className="btn-neutral inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium rounded-xl cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Restablecer
          </button>
          <button
            type="button"
            onClick={onGoToStudy}
            className="btn-neutral inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-xl cursor-pointer whitespace-nowrap"
          >
            <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
            Ir a Estudio
          </button>
          <button
            type="button"
            onClick={onStartExam}
            className="btn-accent inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold rounded-xl cursor-pointer whitespace-nowrap"
          >
            <ClipboardCheck className="w-3.5 h-3.5" aria-hidden="true" />
            Simulacro
          </button>
        </div>
      </div>

      {/* Main 2-column balanced grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Column A: Apariencia y Temas tácticos */}
        <div className="lg:col-span-6 space-y-5">
          {/* Día / Noche + Tema Táctico */}
          <div className="surface-card p-5 sm:p-6 space-y-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-base font-bold text-[var(--text-primary)]">
                Apariencia y tema
              </h2>
              {/* Modo Día / Noche segmented toggle */}
              <div className="inline-flex p-1 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)]">
                <button
                  type="button"
                  onClick={() => onChangeSettings({ appearance: 'day' })}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                    !isNight
                      ? 'bg-[var(--bg-surface)] text-[var(--accent-text)] shadow-xs'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                  Día
                </button>
                <button
                  type="button"
                  onClick={() => onChangeSettings({ appearance: 'night' })}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                    isNight
                      ? 'bg-[var(--bg-surface)] text-[var(--accent-text)] shadow-xs'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                  Noche
                </button>
              </div>
            </div>

            {/* 4 Military/Tactical Theme Swatches */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {TACTICAL_THEMES.map((theme) => {
                const active = settings.theme === theme.id;
                const swatches = isNight ? theme.nightSwatches : theme.daySwatches;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => onChangeSettings({ theme: theme.id })}
                    className={`text-left p-3.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                      active
                        ? 'bg-[var(--accent-soft)] border-[var(--accent)]'
                        : 'bg-[var(--bg-input)] border-[var(--border-subtle)] hover:border-[var(--border-strong)]'
                    }`}
                  >
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex items-center gap-1.5">
                        {swatches.map((hex, i) => (
                          <span
                            key={`${theme.id}-${i}`}
                            className="w-5 h-5 rounded-md border border-black/15 shrink-0"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-[var(--text-primary)] leading-tight">
                          {theme.name}
                        </p>
                        <p className="text-xs text-[var(--text-muted)]">{theme.tag}</p>
                      </div>
                    </div>
                    {active && (
                      <span
                        className="w-6 h-6 rounded-full flex items-center justify-center shrink-0"
                        style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-fg)' }}
                      >
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Tamaño de lectura */}
            <div className="pt-4 border-t border-[var(--border-subtle)] space-y-2.5">
              <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
                <Type className="w-4 h-4 text-[var(--accent-text)]" aria-hidden="true" />
                <span>Tamaño de lectura</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {fontScales.map((scale, idx) => {
                  const active = settings.fontScale === scale.id;
                  const sizeClass = idx === 0 ? 'text-sm' : idx === 1 ? 'text-base' : 'text-lg';
                  return (
                    <button
                      key={scale.id}
                      type="button"
                      onClick={() => onChangeSettings({ fontScale: scale.id })}
                      className={`py-2.5 px-3 rounded-xl border text-center transition-colors cursor-pointer ${
                        active
                          ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--accent-text)] font-semibold'
                          : 'bg-[var(--bg-input)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                      }`}
                    >
                      <span className={`block font-display font-bold leading-none ${sizeClass}`}>
                        {scale.sample}
                      </span>
                      <span className="block text-xs mt-1">{scale.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Licencia + Manipulación */}
          <div className="surface-card p-5 sm:p-6 space-y-4">
            <h2 className="text-base font-bold text-[var(--text-primary)]">
              Licencia de estudio
            </h2>
            <div className="grid grid-cols-5 gap-2">
              {LICENSE_CATEGORIES.map((code) => {
                const active = category === code;
                const cfg = CATEGORY_PLATFORMS[code];
                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => {
                      onSelectCategory(code);
                      onChangeSettings({ studyDefaultTopic: 'all', studyDefaultScope: 'all' });
                    }}
                    className={`py-2.5 px-2 rounded-xl border text-center transition-colors cursor-pointer ${
                      active
                        ? 'btn-accent'
                        : 'bg-[var(--bg-input)] border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--border-strong)]'
                    }`}
                  >
                    <span className="block font-mono text-sm font-bold">{code}</span>
                    <span
                      className={`block text-[11px] truncate mt-0.5 ${
                        active ? 'opacity-90' : 'text-[var(--text-muted)]'
                      }`}
                    >
                      {cfg.shortTitle}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="pt-4 border-t border-[var(--border-subtle)] space-y-1">
              <div className="flex items-center gap-2 text-sm font-bold text-[var(--text-primary)] mb-1">
                <Shield className="w-4 h-4 text-[var(--accent-text)]" aria-hidden="true" />
                <span>Práctica de manipulación</span>
              </div>
              <ToggleRow
                label="Guía visual en el diagrama"
                hint="Resalta el siguiente paso en el esquema técnico."
                checked={settings.manipGuidedMode}
                onToggle={() => onChangeSettings({ manipGuidedMode: !settings.manipGuidedMode })}
              />
              <ToggleRow
                label="Criterio estricto (0 errores)"
                hint="Sin tolerancia a fallos de secuencia."
                checked={settings.manipStrictMode}
                onToggle={() => onChangeSettings({ manipStrictMode: !settings.manipStrictMode })}
              />
            </div>
          </div>
        </div>

        {/* Column B: Aprendizaje en Estudio + Simulacro */}
        <div className="lg:col-span-6 space-y-5">
          {/* Estudio y aprendizaje */}
          <div className="surface-card p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[var(--accent-text)]" aria-hidden="true" />
              <h2 className="text-base font-bold text-[var(--text-primary)]">
                Aprendizaje (Estudio)
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="cfg-study-topic"
                  className="block text-xs font-semibold text-[var(--text-secondary)]"
                >
                  Tema de enfoque
                </label>
                <select
                  id="cfg-study-topic"
                  value={settings.studyDefaultTopic}
                  onChange={(e) => onChangeSettings({ studyDefaultTopic: e.target.value })}
                  className="w-full px-3 py-2 text-sm text-[var(--text-primary)] bg-[var(--bg-input)] border border-[var(--border-subtle)] rounded-xl focus:border-[var(--accent)] focus:outline-none"
                >
                  <option value="all">Todos los temas</option>
                  {topics.map((topic) => (
                    <option key={topic} value={topic}>
                      {topic}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <span className="block text-xs font-semibold text-[var(--text-secondary)]">
                  Alcance
                </span>
                <div className="grid grid-cols-2 gap-1.5">
                  {(['all', 'general', 'short', 'long'] as const).map((scope) => {
                    const count = scopeCounts[scope];
                    const disabled = scope !== 'all' && count === 0;
                    const active = settings.studyDefaultScope === scope;
                    return (
                      <button
                        key={scope}
                        type="button"
                        disabled={disabled}
                        onClick={() => onChangeSettings({ studyDefaultScope: scope })}
                        className={`px-2 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                          active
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
            </div>

            <div className="space-y-1.5">
              <span className="block text-xs font-semibold text-[var(--text-secondary)]">
                Preguntas por ronda ({poolCount} disponibles)
              </span>
              <div className="grid grid-cols-4 gap-2">
                {([10, 20, 40, 'all'] as const).map((opt) => {
                  const active = settings.studySessionSize === opt;
                  return (
                    <button
                      key={String(opt)}
                      type="button"
                      onClick={() => onChangeSettings({ studySessionSize: opt })}
                      className={`py-2 px-2 text-xs font-mono font-semibold rounded-xl border transition-colors cursor-pointer tabular-nums ${
                        active
                          ? 'btn-accent'
                          : 'bg-[var(--bg-input)] border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--border-strong)]'
                      }`}
                    >
                      {opt === 'all' ? 'Todas' : opt}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-2 border-t border-[var(--border-subtle)] divide-y divide-[var(--border-subtle)]">
              <ToggleRow
                label="Preguntas al azar"
                hint="Mezcla el orden en cada ronda."
                checked={settings.studyRandomOrder}
                onToggle={() => onChangeSettings({ studyRandomOrder: !settings.studyRandomOrder })}
              />
              <ToggleRow
                label="Explicar al fallar"
                hint="Muestra por qué la opción correcta es válida."
                checked={settings.studyExplainOnWrong}
                onToggle={() =>
                  onChangeSettings({ studyExplainOnWrong: !settings.studyExplainOnWrong })
                }
              />
              <ToggleRow
                label="Explicar también al acertar"
                hint="Refuerza el fundamento incluso en aciertos."
                checked={settings.studyExplainOnCorrect}
                onToggle={() =>
                  onChangeSettings({ studyExplainOnCorrect: !settings.studyExplainOnCorrect })
                }
              />
            </div>
          </div>

          {/* Valores por defecto del Simulacro */}
          <div className="surface-card p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2">
              <ClipboardCheck className="w-4 h-4 text-[var(--accent-text)]" aria-hidden="true" />
              <h2 className="text-base font-bold text-[var(--text-primary)]">
                Valores del Simulacro
              </h2>
            </div>

            <div className="space-y-1.5">
              <span className="block text-xs font-semibold text-[var(--text-secondary)]">
                Cantidad de preguntas
              </span>
              <div className="grid grid-cols-4 gap-2">
                {([10, 20, 40, 'all'] as const).map((opt) => {
                  const active = settings.examQuestionCount === opt;
                  return (
                    <button
                      key={String(opt)}
                      type="button"
                      onClick={() => onChangeSettings({ examQuestionCount: opt })}
                      className={`py-2 px-2 text-xs font-mono font-semibold rounded-xl border transition-colors cursor-pointer tabular-nums ${
                        active
                          ? 'btn-accent'
                          : 'bg-[var(--bg-input)] border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--border-strong)]'
                      }`}
                    >
                      {opt === 'all' ? 'Todas' : opt}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <span className="block text-xs font-semibold text-[var(--text-secondary)]">
                  Duración (minutos)
                </span>
                <div className="grid grid-cols-4 gap-1.5">
                  {[15, 20, 30, 40].map((mins) => {
                    const active = settings.examDurationMinutes === mins;
                    return (
                      <button
                        key={mins}
                        type="button"
                        onClick={() => onChangeSettings({ examDurationMinutes: mins })}
                        className={`py-2 text-xs font-mono font-semibold rounded-lg border transition-colors cursor-pointer tabular-nums ${
                          active
                            ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--accent-text)]'
                            : 'bg-[var(--bg-input)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                        }`}
                      >
                        {mins}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="block text-xs font-semibold text-[var(--text-secondary)]">
                  Nota mínima
                </span>
                <div className="grid grid-cols-4 gap-1.5">
                  {[70, 75, 80, 85].map((pct) => {
                    const active = settings.examPassingPercent === pct;
                    return (
                      <button
                        key={pct}
                        type="button"
                        onClick={() => onChangeSettings({ examPassingPercent: pct })}
                        className={`py-2 text-xs font-mono font-semibold rounded-lg border transition-colors cursor-pointer tabular-nums ${
                          active
                            ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--accent-text)]'
                            : 'bg-[var(--bg-input)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                        }`}
                      >
                        {pct}%
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-[var(--border-subtle)]">
              <ToggleRow
                label="Mezclar preguntas en el examen"
                hint="Presenta las preguntas en orden distinto cada vez."
                checked={settings.examShuffleQuestions}
                onToggle={() =>
                  onChangeSettings({ examShuffleQuestions: !settings.examShuffleQuestions })
                }
              />
            </div>

            <p className="text-xs text-[var(--text-muted)]">
              Tema actual: <strong className="text-[var(--text-primary)]">
                {TACTICAL_THEMES.find((t) => t.id === settings.theme)?.name ??
                  DEFAULT_SETTINGS.theme}
              </strong>{' '}
              · {isNight ? 'Modo noche' : 'Modo día'} · Los ajustes se guardan en tu navegador.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
