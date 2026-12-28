import l1Data from './balotarios/L1.json';
import l2Data from './balotarios/L2.json';
import l3Data from './balotarios/L3.json';
import l4Data from './balotarios/L4.json';
import l5Data from './balotarios/L5.json';
import type {
  BalotarioFile,
  LicenseCategory,
  QuestionItem,
  QuestionScope,
  ValidationIssue,
} from '../types/exam';
import { LICENSE_CATEGORIES } from '../types/exam';

const VALID_SCOPES: QuestionScope[] = ['general', 'short', 'long'];

export const BALOTARIOS: Record<LicenseCategory, BalotarioFile> = {
  L1: l1Data as BalotarioFile,
  L2: l2Data as BalotarioFile,
  L3: l3Data as BalotarioFile,
  L4: l4Data as BalotarioFile,
  L5: l5Data as BalotarioFile,
};

/**
 * Valida que la estructura del balotario y cada `correctIndex` estén dentro del rango de `options`.
 */
export function validateBalotario(balotario: BalotarioFile): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const seenIds = new Set<string>();

  if (!Array.isArray(balotario.questions) || balotario.questions.length === 0) {
    issues.push({
      category: balotario.category,
      message: 'El balotario no contiene preguntas cargadas.',
    });
    return issues;
  }

  for (const question of balotario.questions) {
    if (!question.id || seenIds.has(question.id)) {
      issues.push({
        category: balotario.category,
        questionId: question.id,
        message: `ID de pregunta inválido o duplicado: "${question.id}".`,
      });
    }
    seenIds.add(question.id);

    if (!Array.isArray(question.options) || question.options.length < 2) {
      issues.push({
        category: balotario.category,
        questionId: question.id,
        message: 'La pregunta debe tener al menos 2 opciones.',
      });
      continue;
    }

    if (
      !Number.isInteger(question.correctIndex) ||
      question.correctIndex < 0 ||
      question.correctIndex >= question.options.length
    ) {
      issues.push({
        category: balotario.category,
        questionId: question.id,
        message: `correctIndex (${String(question.correctIndex)}) fuera de rango para ${question.options.length} opciones.`,
      });
    }

    if (question.scope !== undefined && !VALID_SCOPES.includes(question.scope)) {
      issues.push({
        category: balotario.category,
        questionId: question.id,
        message: `scope no reconocido: "${String(question.scope)}".`,
      });
    }
  }

  return issues;
}

export function validateAllBalotarios(): ValidationIssue[] {
  return LICENSE_CATEGORIES.flatMap((category) => validateBalotario(BALOTARIOS[category]));
}

export function getBalotarioTopics(balotario: BalotarioFile): string[] {
  const topics = new Set<string>();
  for (const q of balotario.questions) {
    topics.add(q.topic);
  }
  return Array.from(topics);
}

export function getAvailableScopes(balotario: BalotarioFile): QuestionScope[] {
  const present = new Set<QuestionScope>();
  for (const q of balotario.questions) {
    if (q.scope) {
      present.add(q.scope);
    }
  }
  return VALID_SCOPES.filter((s) => present.has(s));
}

export function getQuestionsByScope(
  questions: QuestionItem[],
  scope: 'all' | QuestionScope
): QuestionItem[] {
  if (scope === 'all') {
    return questions;
  }
  return questions.filter((q) => (q.scope ?? 'general') === scope);
}

export const BALOTARIO_VALIDATION_ISSUES: ValidationIssue[] = validateAllBalotarios();
