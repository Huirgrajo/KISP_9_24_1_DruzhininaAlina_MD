import { ALL_WORDS } from './wordsData';

/* ===== РАЗДЕЛ 1, строка 30: классификация слов по длине ===== */
export type LengthCategory = 'micro' | 'short' | 'medium' | 'long';

export const getLengthCategory = (word: string): LengthCategory => {
  const len = word.length;
  if (len <= 4) return 'micro';
  if (len <= 7) return 'short';
  if (len <= 10) return 'medium';
  return 'long';
};

/* ===== РАЗДЕЛ 1, строка 31: классификация по лексическому уровню (CEFR) ===== */
export type CefrLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
export type CefrGroup = 'easy' | 'medium' | 'hard'; // A1–A2 / B1–B2 / C1–C2

export const CEFR_GROUP: Record<CefrLevel, CefrGroup> = {
  A1: 'easy', A2: 'easy', B1: 'medium', B2: 'medium', C1: 'hard', C2: 'hard',
};
const VALID_CEFR: CefrLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

/* Словарь частых бытовых слов (A1–A2). Слова вне wordsData игнорируются автоматически.
   Можно пополнять; если появится частотный словарь (например, РКЧ) — заменить classify(). */
const COMMON_WORDS = new Set((
  `день ночь утро вечер время вода огонь хлеб соль сахар масло молоко мясо рыба курица яйцо суп каша чай кофе сок сыр торт пища ужин обед завтрак мама папа брат сестра дочь дядя бабушка дедушка семья ребенок человек город улица дорога машина автобус поезд метро самолет работа школа учитель книга письмо стол стул окно дверь кровать диван кухня ванная комната одежда обувь шапка куртка пальто погода зима лето весна осень дождь снег ветер солнце небо земля трава дерево цветок собака кошка птица зверь глаз рука нога голова сердце волосы палец плечо спина живот хороший плохой большой новый старый молодой белый черный красный синий зеленый желтый быстрый тихий громкий умный добрый злой веселый идти ходить ехать бежать стоять сидеть лежать спать пить гулять играть читать писать думать знать любить учиться жить смотреть видеть слышать ждать взять купить продать один четыре пять шесть семь девять десять первый второй третий сегодня завтра вчера сейчас потом всегда никогда часто редко очень друг подруга фамилия адрес телефон номер паспорт деньги цена рубль магазин рынок банк врач доктор подарок музыка песня танец кино театр фильм спорт футбол игра команда матч урок класс оценка экзамен студент экран сайт буква слово текст язык страна война власть закон право сила голос свет путь цель план карта море океан река озеро поле гора камень песок воздух`
).split(/\s+/).map((w) => w.toUpperCase()));

export interface WordEntry {
  word: string;
  length: LengthCategory;
  cefr: CefrLevel;
  group: CefrGroup;
}

const classify = (word: string, tag?: string): { cefr: CefrLevel; group: CefrGroup } => {
  const t = (tag ?? '').trim().toUpperCase() as CefrLevel;
  if (VALID_CEFR.includes(t)) return { cefr: t, group: CEFR_GROUP[t] }; // разметка "СЛОВО|B1"
  if (COMMON_WORDS.has(word)) return { cefr: 'A1', group: 'easy' };    // частое бытовое
  if (word.length >= 11) return { cefr: 'C1', group: 'hard' };          // редкое длинное
  return { cefr: 'B1', group: 'medium' };
};

export const WORD_ENTRIES: WordEntry[] = (ALL_WORDS as string)
  .split('\n')
  .map((line) => line.trim())
  .filter((line) => line.length > 0)
  .map((line) => {
    const [rawWord, rawTag] = line.split('|');
    const word = rawWord.trim().toUpperCase();
    const { cefr, group } = classify(word, rawTag);
    return { word, length: getLengthCategory(word), cefr, group };
  })
  .filter((e) => e.word.length >= 4 && !e.word.includes('Ё'));
// ВАЖНО: убрали ограничение length <= 10, иначе категория long (>= 11) пуста

export const WORDS = WORD_ENTRIES.map((e) => e.word); // обратная совместимость