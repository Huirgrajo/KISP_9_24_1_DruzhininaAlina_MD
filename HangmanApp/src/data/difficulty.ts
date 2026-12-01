import { WORD_ENTRIES, LengthCategory, CefrGroup } from './words';

export type DifficultyLevel = 'easy' | 'medium' | 'hard' | 'mixed';

export interface DifficultyModifiers {
  lengthCategories: LengthCategory[];
  cefrGroups: CefrGroup[];
  minLength?: number;          // доп. нижняя граница длины (для "сложного")
  hintWinThreshold: number;    // задел на РАЗДЕЛ 2 (строка 45)
  maxHints: number;
  excludeLetters: number;      // 3 (лёгкий/средний) или 1 (сложный)
}

export interface DifficultyConfig {
  title: string;
  description: string;
  modifiers: DifficultyModifiers;
}

export const DIFFICULTY_CONFIG: Record<DifficultyLevel, DifficultyConfig> = {
  easy: {
    title: 'Лёгкий',
    description: 'Частые и короткие слова',
    modifiers: { lengthCategories: ['micro', 'short'], cefrGroups: ['easy'], hintWinThreshold: 2, maxHints: 7, excludeLetters: 3 },
  },
  medium: {
    title: 'Средний',
    description: 'Микс частых и редких, коротких (2–4) и средних (5–7)',
    modifiers: { lengthCategories: ['micro', 'short'], cefrGroups: ['easy', 'medium', 'hard'], hintWinThreshold: 3, maxHints: 5, excludeLetters: 3 },
  },
  hard: {
    title: 'Сложный',
    description: 'Без лёгких слов, только слова длиннее 8',
    // minLength: 9 = строго "длиннее 8". Если хотите включить 8-буквенные — поставьте 8
    // (тогда уберите minLength совсем) — но тогда 8-буквенные слова попадут и в сложный.
    modifiers: { lengthCategories: ['medium', 'long'], cefrGroups: ['medium', 'hard'], minLength: 9, hintWinThreshold: 5, maxHints: 3, excludeLetters: 1 },
  },
  mixed: {
    title: 'Микс',
    description: 'Все слова словаря',
    modifiers: { lengthCategories: ['micro', 'short', 'medium', 'long'], cefrGroups: ['easy', 'medium', 'hard'], hintWinThreshold: 3, maxHints: 5, excludeLetters: 3 },
  },
};

export const DIFFICULTY_ORDER: DifficultyLevel[] = ['easy', 'medium', 'hard', 'mixed'];

/* [Backend] Пул слов для выбранного уровня */
export const getWordPool = (level: DifficultyLevel): string[] => {
  const m = DIFFICULTY_CONFIG[level].modifiers;
  const minLen = m.minLength ?? 0;
  const pool = WORD_ENTRIES
    .filter((e) => m.lengthCategories.includes(e.length) && m.cefrGroups.includes(e.group) && e.word.length >= minLen)
    .map((e) => e.word);
  return pool.length > 0 ? pool : WORD_ENTRIES.map((e) => e.word); // защита от пустого пула
};