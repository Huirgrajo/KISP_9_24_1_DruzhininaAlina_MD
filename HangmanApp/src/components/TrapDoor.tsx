import React, { createContext, useContext, useRef, useState } from 'react';
import {
  View, Text, Pressable, Modal, StyleSheet, Dimensions, Animated, Easing,
} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useTheme } from '../context/ThemeContext';
import { useDifficulty } from '../context/DifficultyContext';
import { DIFFICULTY_CONFIG, DIFFICULTY_ORDER, DifficultyLevel } from '../data/difficulty';
import { LengthCategory, CefrGroup } from '../data/words';

const { width: W, height: H } = Dimensions.get('window');

const DOOR_H = 16;
const DOOR_COLOR = '#c98a5e';
const LOCK_COLOR = '#141414';
const OPEN_MS = 950;
const CLOSE_MS = 850;

const LENGTH_LABEL: Record<LengthCategory, string> = { micro: '≤4', short: '5–7', medium: '8–10', long: '≥11' };
const GROUP_LABEL: Record<CefrGroup, string> = { easy: 'A1–A2 (частые)', medium: 'B1–B2', hard: 'C1–C2 (редкие)' };

const GateContext = createContext<{ open: () => void }>({ open: () => {} });

export const SkullSprite = ({ level, size = 34 }: { level: DifficultyLevel; size?: number }) => {
  const { theme } = useTheme();
  const s = size;
  return (
    <View style={{ width: s, height: s, alignItems: 'center', justifyContent: 'center' }}>
      <Ionicons name="skull-outline" size={s} color={theme.primary} />
      {level === 'hard' && (
        <View style={{ position: 'absolute', top: -s * 0.14, width: s * 0.86, flexDirection: 'row', justifyContent: 'space-between' }}>
          <View style={{ width: 0, height: 0, borderLeftWidth: s * 0.08, borderRightWidth: s * 0.08, borderBottomWidth: s * 0.24, borderLeftColor: 'transparent', borderRightColor: 'transparent', borderBottomColor: theme.primary, transform: [{ rotate: '-22deg' }] }} />
          <View style={{ width: 0, height: 0, borderLeftWidth: s * 0.08, borderRightWidth: s * 0.08, borderBottomWidth: s * 0.24, borderLeftColor: 'transparent', borderRightColor: 'transparent', borderBottomColor: theme.primary, transform: [{ rotate: '22deg' }] }} />
        </View>
      )}
      {level === 'easy' && (
        <View style={{ position: 'absolute', bottom: s * 0.02, width: s * 0.24, height: s * 0.24, borderRadius: s * 0.12, backgroundColor: '#ff6fa5', alignItems: 'center', justifyContent: 'center' }}>
          <View style={{ width: s * 0.1, height: s * 0.1, borderRadius: s * 0.05, borderWidth: 2, borderColor: theme.bg }} />
        </View>
      )}
      {level === 'mixed' && (
        <View style={{ position: 'absolute', bottom: -s * 0.06, right: -s * 0.1, width: s * 0.34, height: s * 0.34, borderRadius: s * 0.17, backgroundColor: theme.primary, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ color: theme.bg, fontWeight: 'bold', fontSize: s * 0.22 }}>?</Text>
        </View>
      )}
    </View>
  );
};

export const DifficultySkullButton = ({ size = 70 }: { size?: number }) => {
  const { difficulty } = useDifficulty();
  const { open } = useContext(GateContext);
  return (
    <Pressable onPress={open} hitSlop={10}>
      <SkullSprite level={difficulty} size={size} />
    </Pressable>
  );
};

export const DifficultyGate = ({ children }: { children: React.ReactNode }) => {
  const { theme } = useTheme();
  const { difficulty, selectDifficulty } = useDifficulty();
  const [pendingLevel, setPendingLevel] = useState<DifficultyLevel | null>(null);
  const [isOpen, setIsOpen] = useState(false);

  // Мастер-значение люка: 0 = закрыто, 1 = открыто
  const m = useRef(new Animated.Value(0)).current;

  // Фазы: замок 0→0.12, двери 0.12→0.5, камера 0.5→1
  const camY = m.interpolate({ inputRange: [0.5, 1], outputRange: [0, -H], extrapolate: 'clamp' });
  const doorLeftRot = m.interpolate({ inputRange: [0.12, 0.5], outputRange: ['0deg', '90deg'], extrapolate: 'clamp' });
  const doorRightRot = m.interpolate({ inputRange: [0.12, 0.5], outputRange: ['0deg', '-90deg'], extrapolate: 'clamp' });
  const lockOp = m.interpolate({ inputRange: [0, 0.12], outputRange: [1, 0], extrapolate: 'clamp' });
  const lockY = m.interpolate({ inputRange: [0, 0.12], outputRange: [0, 26], extrapolate: 'clamp' });

  const open = () => {
    setIsOpen(true);
    m.stopAnimation();
    Animated.timing(m, { toValue: 1, duration: OPEN_MS, easing: Easing.in(Easing.quad), useNativeDriver: false }).start();
  };

  const close = () => {
    setIsOpen(false);
    setPendingLevel(null);
    m.stopAnimation();
    Animated.timing(m, { toValue: 0, duration: CLOSE_MS, easing: Easing.out(Easing.quad), useNativeDriver: false }).start();
  };

  const confirm = () => {
    if (pendingLevel) selectDifficulty(pendingLevel);
    close();
  };

  const mods = pendingLevel ? DIFFICULTY_CONFIG[pendingLevel].modifiers : null;

  return (
    <View style={{ flex: 1, backgroundColor: theme.bg, overflow: 'hidden' }}>
      <Animated.View style={[{ width: W, height: 2 * H }, { transform: [{ translateY: camY }] }]}>
        <View style={{ height: H, backgroundColor: theme.bg }} pointerEvents={isOpen ? 'none' : 'auto'}>
          <GateContext.Provider value={{ open }}>
            {children}
          </GateContext.Provider>
        </View>

        <View style={[styles.shaft, { backgroundColor: theme.card }]}>
          <Text style={[styles.shaftTitle, { color: theme.text }]}>Выбор сложности</Text>
          {DIFFICULTY_ORDER.map((level) => (
            <Pressable
              key={level}
              style={[styles.levelButton, { backgroundColor: theme.bg }, difficulty === level && { borderWidth: 2, borderColor: theme.primary }]}
              onPress={() => setPendingLevel(level)}
            >
              <SkullSprite level={level} size={38} />
              <Text style={[styles.levelButtonText, { color: theme.text }]}>{DIFFICULTY_CONFIG[level].title}</Text>
            </Pressable>
          ))}
          <Pressable onPress={close} style={styles.shaftClose}>
            <Text style={{ color: theme.textMuted, fontWeight: 'bold' }}>Закрыть ✕</Text>
          </Pressable>
        </View>

        <Animated.View pointerEvents="none" style={[styles.pivotLeft, { transform: [{ rotate: doorLeftRot }] }]}>
          <View style={[styles.plank, { left: 0, width: W / 2, backgroundColor: DOOR_COLOR }]} />
        </Animated.View>
        <Animated.View pointerEvents="none" style={[styles.pivotRight, { transform: [{ rotate: doorRightRot }] }]}>
          <View style={[styles.plank, { left: -W / 2, width: W / 2, backgroundColor: DOOR_COLOR }]} />
        </Animated.View>
        <Animated.View pointerEvents="none" style={[styles.lock, { opacity: lockOp, transform: [{ translateY: lockY }] }]} />
      </Animated.View>

      <Modal visible={pendingLevel !== null} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: theme.card }]}>
            <Text style={[styles.modalTitle, { color: theme.text }]}>{pendingLevel ? DIFFICULTY_CONFIG[pendingLevel].title : ''}</Text>
            <Text style={styles.modalSub}>{pendingLevel ? DIFFICULTY_CONFIG[pendingLevel].description : ''}</Text>
            {mods && (
              <>
                <Text style={[styles.modalLine, { color: theme.text }]}>
                  • Длина слов: {mods.minLength ? `≥ ${mods.minLength} букв` : mods.lengthCategories.map((c) => LENGTH_LABEL[c]).join(', ')}
                </Text>
                <Text style={[styles.modalLine, { color: theme.text }]}>• Лексика: {mods.cefrGroups.map((g) => GROUP_LABEL[g]).join(', ')}</Text>
                <Text style={[styles.modalLine, { color: theme.text }]}>• Подсказки: каждые {mods.hintWinThreshold} побед, макс. {mods.maxHints}</Text>
                <Text style={[styles.modalLine, { color: theme.text }]}>• «Исключить буквы»: {mods.excludeLetters}</Text>
              </>
            )}
            <Pressable style={[styles.modalButton, { backgroundColor: theme.primary }]} onPress={confirm}>
              <Text style={styles.modalButtonText}>Подтвердить</Text>
            </Pressable>
            <Pressable style={styles.modalButtonSecondary} onPress={() => setPendingLevel(null)}>
              <Text style={[styles.modalButtonSecondaryText, { color: theme.textMuted }]}>Отмена</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  shaft: { height: H, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 30, paddingVertical: 40 },
  shaftTitle: { fontSize: 24, fontWeight: 'bold', marginBottom: 18 },
  levelButton: {
    width: '100%', flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    paddingVertical: 12, borderRadius: 16, marginBottom: 14, columnGap: 10,
  },
  levelButtonText: { fontSize: 17, fontWeight: 'bold' },
  shaftClose: { alignItems: 'center', marginTop: 8, padding: 6 },
  pivotLeft: { position: 'absolute', left: 0, top: H - DOOR_H / 2, width: 0, height: 0, zIndex: 30 },
  pivotRight: { position: 'absolute', left: W, top: H - DOOR_H / 2, width: 0, height: 0, zIndex: 30 },
  plank: { position: 'absolute', top: -DOOR_H / 2, height: DOOR_H, borderBottomWidth: 2, borderBottomColor: 'rgba(0,0,0,0.35)' },
  lock: {
    position: 'absolute', top: H - DOOR_H - 5, left: W / 2 - 9,
    width: 18, height: 18, borderRadius: 3, backgroundColor: LOCK_COLOR, zIndex: 31,
  },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.75)', justifyContent: 'center', alignItems: 'center' },
  modalContent: { width: '85%', maxWidth: 400, borderRadius: 20, padding: 24, alignItems: 'center' },
  modalTitle: { fontSize: 24, fontWeight: 'bold', marginBottom: 4 },
  modalSub: { fontSize: 14, marginBottom: 10, color: '#aaaaaa' },
  modalLine: { fontSize: 15, lineHeight: 22, alignSelf: 'stretch' },
  modalButton: { width: '100%', paddingVertical: 13, borderRadius: 14, alignItems: 'center', marginTop: 18 },
  modalButtonText: { color: '#25292e', fontSize: 17, fontWeight: 'bold' },
  modalButtonSecondary: { width: '100%', paddingVertical: 12, alignItems: 'center' },
  modalButtonSecondaryText: { fontSize: 15, fontWeight: 'bold' },
});