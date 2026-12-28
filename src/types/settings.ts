import type { QuestionScope } from './exam';

export type AppearanceMode = 'day' | 'night';

export type TacticalThemeId = 'olive' | 'desert' | 'steel' | 'obsidian';

export type FontScale = 'normal' | 'comfortable' | 'large';

export interface AppSettings {
  appearance: AppearanceMode;
  theme: TacticalThemeId;
  fontScale: FontScale;
  // Estudio y aprendizaje
  studySessionSize: number | 'all';
  studyRandomOrder: boolean;
  studyExplainOnWrong: boolean;
  studyExplainOnCorrect: boolean;
  studyDefaultTopic: string;
  studyDefaultScope: 'all' | QuestionScope;
  // Simulacro
  examQuestionCount: number | 'all';
  examDurationMinutes: number;
  examPassingPercent: number;
  examShuffleQuestions: boolean;
  // Manipulación
  manipGuidedMode: boolean;
  manipStrictMode: boolean;
}

export const DEFAULT_SETTINGS: AppSettings = {
  appearance: 'day',
  theme: 'olive',
  fontScale: 'normal',
  studySessionSize: 20,
  studyRandomOrder: true,
  studyExplainOnWrong: true,
  studyExplainOnCorrect: false,
  studyDefaultTopic: 'all',
  studyDefaultScope: 'all',
  examQuestionCount: 20,
  examDurationMinutes: 30,
  examPassingPercent: 75,
  examShuffleQuestions: true,
  manipGuidedMode: true,
  manipStrictMode: false,
};

export interface TacticalThemeOption {
  id: TacticalThemeId;
  name: string;
  tag: string;
  daySwatches: [string, string, string];
  nightSwatches: [string, string, string];
}

export const TACTICAL_THEMES: TacticalThemeOption[] = [
  {
    id: 'olive',
    name: 'Verde Oliva',
    tag: 'Campo táctico',
    daySwatches: ['#4B5E26', '#7A8C4F', '#F3F4EE'],
    nightSwatches: ['#9AB357', '#5E6F36', '#151911'],
  },
  {
    id: 'desert',
    name: 'Arena Desierto',
    tag: 'Coyote / Tan',
    daySwatches: ['#8A6230', '#C29B61', '#F7F3EC'],
    nightSwatches: ['#D4A96A', '#8B683B', '#181410'],
  },
  {
    id: 'steel',
    name: 'Gris Acero',
    tag: 'Naval / Blindado',
    daySwatches: ['#2E4A62', '#648099', '#F0F3F6'],
    nightSwatches: ['#7CA2C4', '#466179', '#11161C'],
  },
  {
    id: 'obsidian',
    name: 'Negro Táctico',
    tag: 'Nocturno / Ámbar',
    daySwatches: ['#27272A', '#B46914', '#F3F2EF'],
    nightSwatches: ['#E09A34', '#706C64', '#121213'],
  },
];

const STORAGE_KEY = 'sucamec_sim_settings_v1';

export function loadSettings(): AppSettings {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: AppSettings): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors
  }
}
