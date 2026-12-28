import { useEffect, useState } from 'react';
import { AlertTriangle, Moon, Sun } from 'lucide-react';
import type { AppMode, ExamAttemptResult, LicenseCategory } from './types/exam';
import { CATEGORY_PLATFORMS, LICENSE_CATEGORIES } from './types/exam';
import type { AppSettings } from './types/settings';
import { DEFAULT_SETTINGS, loadSettings, saveSettings } from './types/settings';
import { BALOTARIOS, BALOTARIO_VALIDATION_ISSUES } from './data';
import { StudyMode } from './components/StudyMode';
import { MtcExamMode } from './components/MtcExamMode';
import { ExamResults } from './components/ExamResults';
import { ManipulationSim } from './components/ManipulationSim';
import { SettingsView } from './components/SettingsView';

export default function App() {
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [category, setCategory] = useState<LicenseCategory>('L4');
  const [mode, setMode] = useState<AppMode>('study');
  const [lastExamResult, setLastExamResult] = useState<ExamAttemptResult | null>(null);
  const [examInProgress, setExamInProgress] = useState(false);
  const [pendingCategory, setPendingCategory] = useState<LicenseCategory | null>(null);
  const [pendingMode, setPendingMode] = useState<AppMode | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-appearance', settings.appearance);
    root.setAttribute('data-theme', settings.theme);
    root.setAttribute('data-font-scale', settings.fontScale);
    saveSettings(settings);
  }, [settings]);

  const updateSettings = (patch: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  };

  const resetSettings = () => {
    setSettings(DEFAULT_SETTINGS);
  };

  const toggleAppearance = () => {
    setSettings((prev) => ({
      ...prev,
      appearance: prev.appearance === 'day' ? 'night' : 'day',
    }));
  };

  const activeBalotario = BALOTARIOS[category];
  const activeConfig = CATEGORY_PLATFORMS[category];

  const applyCategory = (next: LicenseCategory) => {
    setCategory(next);
    setLastExamResult(null);
    setExamInProgress(false);
    setPendingCategory(null);
    setPendingMode(null);
  };

  const applyMode = (next: AppMode) => {
    if (next === 'exam') {
      setLastExamResult(null);
    }
    setMode(next);
    setExamInProgress(false);
    setPendingMode(null);
    setPendingCategory(null);
  };

  const handleCategorySelect = (next: LicenseCategory) => {
    if (next === category) return;
    if (mode === 'exam' && examInProgress) {
      setPendingCategory(next);
      setPendingMode(null);
      return;
    }
    applyCategory(next);
  };

  const handleModeSelect = (next: AppMode) => {
    if (next === mode && !(next === 'exam' && lastExamResult)) return;
    if (mode === 'exam' && examInProgress && next !== 'exam') {
      setPendingMode(next);
      setPendingCategory(null);
      return;
    }
    applyMode(next);
  };

  const handleFinishExam = (result: ExamAttemptResult) => {
    setExamInProgress(false);
    setLastExamResult(result);
  };

  // Button 2 is explicitly "Configuración" per user selection
  const navItems: { id: AppMode; label: string }[] = [
    { id: 'study', label: 'Estudio' },
    { id: 'settings', label: 'Configuración' },
    { id: 'manipulation', label: 'Manipulación' },
  ];

  const isNight = settings.appearance === 'night';

  return (
    <div className="min-h-screen flex flex-col text-[var(--text-primary)]">
      {/* Clean frosted 3-zone header */}
      <header
        className="sticky top-0 z-30 backdrop-blur-md border-b border-[var(--border-subtle)]"
        style={{ backgroundColor: 'var(--bg-header)' }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-6">
          <a
            href="#inicio"
            onClick={(e) => {
              e.preventDefault();
              handleModeSelect('study');
            }}
            className="font-display text-lg font-bold tracking-tight text-[var(--text-primary)] whitespace-nowrap shrink-0"
          >
            SUCAMEC
          </a>

          <nav
            aria-label="Navegación principal"
            className="hidden md:flex items-center gap-7 text-[15px] font-medium"
          >
            {navItems.map((item) => {
              const active = mode === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleModeSelect(item.id)}
                  className={`py-2 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'border-[var(--accent)] text-[var(--accent-text)] font-semibold'
                      : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleAppearance}
              aria-label={isNight ? 'Cambiar a modo día' : 'Cambiar a modo noche'}
              title={isNight ? 'Modo día' : 'Modo noche'}
              className="btn-neutral w-9 h-9 rounded-xl flex items-center justify-center cursor-pointer"
            >
              {isNight ? (
                <Sun className="w-4 h-4 text-[var(--accent-text)]" aria-hidden="true" />
              ) : (
                <Moon className="w-4 h-4 text-[var(--text-secondary)]" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={() => handleModeSelect('exam')}
              className="btn-accent px-4 py-2 text-sm font-semibold rounded-xl whitespace-nowrap shrink-0 cursor-pointer"
            >
              Simulacro
            </button>
          </div>
        </div>
      </header>

      {/* Mobile mode tabs */}
      <div
        className="md:hidden border-b border-[var(--border-subtle)] px-4 py-2 overflow-x-auto"
        style={{ backgroundColor: 'var(--bg-header)' }}
      >
        <div className="flex items-center gap-1 p-1 bg-[var(--bg-subtle)] rounded-xl min-w-max">
          {navItems.map((item) => {
            const active = mode === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleModeSelect(item.id)}
                className={`px-3.5 py-1.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[var(--bg-surface)] text-[var(--accent-text)] font-semibold shadow-xs'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main workspace */}
      <main id="inicio" className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-5">
        {/* Compact category bar (hidden inside Configuración where full selector lives) */}
        {mode !== 'settings' && (
          <div className="surface-soft px-4 py-2 sm:px-5 mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-2.5">
              <div
                role="group"
                aria-label="Categoría L1 a L5"
                className="inline-flex items-center gap-1 p-0.5 bg-[var(--bg-subtle)] rounded-lg"
              >
                {LICENSE_CATEGORIES.map((code) => {
                  const active = category === code;
                  return (
                    <button
                      key={code}
                      type="button"
                      onClick={() => handleCategorySelect(code)}
                      className={`px-2.5 py-1 text-xs font-mono font-semibold rounded-md transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'btn-accent'
                          : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {code}
                    </button>
                  );
                })}
              </div>
              <span className="text-sm font-semibold text-[var(--text-primary)]">
                {activeConfig.title}
              </span>
            </div>

            <div className="flex items-center gap-x-2 text-xs text-[var(--text-muted)]">
              <span className="font-mono tabular-nums text-[var(--text-secondary)]">
                {activeBalotario.questions.length} preguntas
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {activeConfig.allowedPlatforms.length === 2
                  ? 'Pistola y Escopeta'
                  : activeConfig.allowedPlatforms[0] === 'pistol'
                    ? 'Solo Pistola'
                    : 'Solo Escopeta'}
              </span>
            </div>
          </div>
        )}

        {/* Validation alert only if JSON bank has errors */}
        {BALOTARIO_VALIDATION_ISSUES.length > 0 && (
          <div
            className="mb-4 rounded-xl border p-4 text-sm space-y-1"
            style={{
              backgroundColor: 'var(--err-bg)',
              borderColor: 'var(--err-border)',
              color: 'var(--err-text)',
            }}
          >
            <p className="font-semibold flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
              Observaciones en el banco de preguntas
            </p>
            <ul className="list-disc list-inside text-xs">
              {BALOTARIO_VALIDATION_ISSUES.map((issue, idx) => (
                <li key={`${issue.category}-${issue.questionId ?? idx}`}>
                  [{issue.category}] {issue.message}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Inline confirmation when leaving an exam in progress */}
        {(pendingCategory || pendingMode) && (
          <div
            className="mb-4 rounded-xl border p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
            style={{
              backgroundColor: 'var(--warn-bg)',
              borderColor: 'var(--warn-border)',
              color: 'var(--warn-text)',
            }}
          >
            <div className="flex items-center gap-2.5 text-sm font-medium">
              <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <p>
                Tienes un simulacro en curso. ¿Deseas salir y perder el progreso?
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setPendingCategory(null);
                  setPendingMode(null);
                }}
                className="btn-neutral px-3.5 py-1.5 text-xs font-semibold rounded-lg cursor-pointer whitespace-nowrap"
              >
                Seguir
              </button>
              <button
                type="button"
                onClick={() => {
                  if (pendingCategory) {
                    applyCategory(pendingCategory);
                  } else if (pendingMode) {
                    applyMode(pendingMode);
                  }
                }}
                className="px-3.5 py-1.5 text-xs font-semibold text-white rounded-lg cursor-pointer whitespace-nowrap"
                style={{ backgroundColor: 'var(--warn-solid)' }}
              >
                Salir
              </button>
            </div>
          </div>
        )}

        {mode === 'study' && (
          <StudyMode
            key={`study-${category}-${settings.studySessionSize}-${settings.studyRandomOrder}-${settings.studyDefaultTopic}-${settings.studyDefaultScope}`}
            balotario={activeBalotario}
            settings={settings}
            onStartExam={() => handleModeSelect('exam')}
            onOpenSettings={() => handleModeSelect('settings')}
          />
        )}

        {mode === 'settings' && (
          <SettingsView
            settings={settings}
            category={category}
            balotario={activeBalotario}
            onChangeSettings={updateSettings}
            onResetSettings={resetSettings}
            onSelectCategory={handleCategorySelect}
            onGoToStudy={() => handleModeSelect('study')}
            onStartExam={() => handleModeSelect('exam')}
          />
        )}

        {mode === 'exam' && !lastExamResult && (
          <MtcExamMode
            key={`exam-${category}-${settings.examQuestionCount}-${settings.examDurationMinutes}-${settings.examPassingPercent}-${settings.examShuffleQuestions}`}
            balotario={activeBalotario}
            settings={settings}
            onFinishExam={handleFinishExam}
            onExamActiveChange={setExamInProgress}
          />
        )}

        {mode === 'exam' && lastExamResult && (
          <ExamResults
            result={lastExamResult}
            onRetry={() => setLastExamResult(null)}
            onGoToManipulation={() => handleModeSelect('manipulation')}
            onGoToStudy={() => handleModeSelect('study')}
          />
        )}

        {mode === 'manipulation' && (
          <ManipulationSim
            category={category}
            defaultGuidedMode={settings.manipGuidedMode}
            defaultStrictMode={settings.manipStrictMode}
          />
        )}
      </main>

      {/* Quiet minimal footer */}
      <footer
        className="border-t border-[var(--border-subtle)] mt-8"
        style={{ backgroundColor: 'var(--bg-header)' }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 text-xs text-[var(--text-muted)]">
          <span>Simulador SUCAMEC · Balotario Oficial (L1–L5)</span>
          <span>Práctica educativa · Sin conexión a terceros</span>
        </div>
      </footer>
    </div>
  );
}
