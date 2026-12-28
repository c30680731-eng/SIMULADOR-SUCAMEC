export type LicenseCategory = 'L1' | 'L2' | 'L3' | 'L4' | 'L5';

export type WeaponPlatform = 'pistol' | 'shotgun';

export type QuestionScope = 'general' | 'short' | 'long';

export type AppMode = 'study' | 'settings' | 'manipulation' | 'exam';

export interface QuestionItem {
  id: string;
  topic: string;
  scope?: QuestionScope;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation?: string;
}

export interface BalotarioFile {
  category: LicenseCategory;
  version: string;
  questions: QuestionItem[];
}

export interface CategoryPlatformConfig {
  code: LicenseCategory;
  title: string;
  shortTitle: string;
  description: string;
  allowedPlatforms: WeaponPlatform[];
  defaultPlatform: WeaponPlatform;
  restrictionNote: string;
  defaultPassingScore: number;
}

export const LICENSE_CATEGORIES: LicenseCategory[] = ['L1', 'L2', 'L3', 'L4', 'L5'];

export const CATEGORY_PLATFORMS: Record<LicenseCategory, CategoryPlatformConfig> = {
  L1: {
    code: 'L1',
    title: 'Defensa personal',
    shortTitle: 'Defensa',
    description: 'Arma corta para defensa personal.',
    allowedPlatforms: ['pistol'],
    defaultPlatform: 'pistol',
    restrictionNote: 'Solo pistola (arma corta).',
    defaultPassingScore: 75,
  },
  L2: {
    code: 'L2',
    title: 'Caza',
    shortTitle: 'Caza',
    description: 'Arma larga para caza autorizada.',
    allowedPlatforms: ['shotgun'],
    defaultPlatform: 'shotgun',
    restrictionNote: 'Solo escopeta (arma larga).',
    defaultPassingScore: 75,
  },
  L3: {
    code: 'L3',
    title: 'Deporte y tiro',
    shortTitle: 'Deporte',
    description: 'Arma corta o larga en tiro deportivo.',
    allowedPlatforms: ['pistol', 'shotgun'],
    defaultPlatform: 'pistol',
    restrictionNote: 'Pistola y escopeta habilitadas.',
    defaultPassingScore: 75,
  },
  L4: {
    code: 'L4',
    title: 'Seguridad privada',
    shortTitle: 'Seguridad',
    description: 'Personal de seguridad privada.',
    allowedPlatforms: ['pistol', 'shotgun'],
    defaultPlatform: 'pistol',
    restrictionNote: 'Pistola y escopeta habilitadas.',
    defaultPassingScore: 75,
  },
  L5: {
    code: 'L5',
    title: 'SISPE y Colección',
    shortTitle: 'SISPE / Col.',
    description: 'Preguntas oficiales SISPE (L5) y Colección (L6).',
    allowedPlatforms: ['pistol', 'shotgun'],
    defaultPlatform: 'pistol',
    restrictionNote: 'Pistola y escopeta habilitadas.',
    defaultPassingScore: 75,
  },
};

export const PLATFORM_LABELS: Record<WeaponPlatform, { name: string; kind: string }> = {
  pistol: { name: 'Pistola', kind: 'Corta' },
  shotgun: { name: 'Escopeta', kind: 'Larga' },
};

export const SCOPE_LABELS: Record<QuestionScope, string> = {
  general: 'General',
  short: 'Corta',
  long: 'Larga',
};

export interface ExamConfig {
  questionCount: number;
  durationMinutes: number;
  passingScorePercent: number;
  scopeFilter: 'all' | QuestionScope;
  shuffleQuestions: boolean;
}

export interface ExamAttemptResult {
  category: LicenseCategory;
  balotarioVersion: string;
  questions: QuestionItem[];
  answers: Record<string, number | null>;
  flaggedIds: string[];
  elapsedSeconds: number;
  durationLimitSeconds: number;
  passingScorePercent: number;
  finishedByTimeout: boolean;
  finishedAtIso: string;
}

export interface ValidationIssue {
  category: LicenseCategory;
  questionId?: string;
  message: string;
}
