import { Stack } from 'expo-router';
import { ThemeProvider } from '../context/ThemeContext';
import { DifficultyProvider } from '../context/DifficultyContext'; // +

export default function RootLayout() {
  return (
    <ThemeProvider>
      <DifficultyProvider>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="game" />
          <Stack.Screen name="settings" />
        </Stack>
      </DifficultyProvider>
    </ThemeProvider>
  );
}