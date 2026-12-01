import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { DifficultyLevel, DifficultyModifiers, DIFFICULTY_CONFIG, getWordPool } from '../data/difficulty';

const STORAGE_KEY = '@difficulty_settings';

interface DifficultyContextValue {
  difficulty: DifficultyLevel;
  modifiers: DifficultyModifiers;
  wordPool: string[];
  selectDifficulty: (level: DifficultyLevel) => void;
}

const DifficultyContext = createContext<DifficultyContextValue | null>(null);

const defaultModifiers = (level: DifficultyLevel): DifficultyModifiers =>
  JSON.parse(JSON.stringify(DIFFICULTY_CONFIG[level].modifiers));

export const DifficultyProvider = ({ children }: { children: React.ReactNode }) => {
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('medium');
  const [modifiers, setModifiers] = useState<DifficultyModifiers>(defaultModifiers('medium'));

  // Восстановление после перезапуска приложения
  useEffect(() => {
    (async () => {
      try {
        const saved = await AsyncStorage.getItem(STORAGE_KEY);
        if (saved) {
          const { level } = JSON.parse(saved) as { level?: DifficultyLevel };
          if (level && DIFFICULTY_CONFIG[level]) {
            setDifficulty(level);
            setModifiers(defaultModifiers(level));
          }
        }
      } catch (e) {}
    })();
  }, []);

  // Смена уровня: сброс старых модификаторов -> применение новых -> сохранение
  const selectDifficulty = (level: DifficultyLevel) => {
    const next = defaultModifiers(level);
    setDifficulty(level);
    setModifiers(next);
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({ level, modifiers: next })).catch(() => {});
  };

  const wordPool = useMemo(() => getWordPool(difficulty), [difficulty]);

  return (
    <DifficultyContext.Provider value={{ difficulty, modifiers, wordPool, selectDifficulty }}>
      {children}
    </DifficultyContext.Provider>
  );
};

export const useDifficulty = () => {
  const ctx = useContext(DifficultyContext);
  if (!ctx) throw new Error('useDifficulty must be used within DifficultyProvider');
  return ctx;
};