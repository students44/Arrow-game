import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useEffect } from 'react';
import { useGame } from '../src/store/game';
import { useTheme } from '../src/hooks/useTheme';
import { dark } from '../src/constants/theme';
import { Splash } from '../src/components/Brand';
import { Soundtrack } from '../src/services/audio';

export default function Layout() {
  const ready = useGame((s) => s.ready);
  const t = useTheme();
  useEffect(() => {
    void useGame.getState().hydrate();
  }, []);
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StatusBar style={t === dark ? 'light' : 'dark'} />
        {ready ? (
          <>
            <Soundtrack />
            <Stack
              screenOptions={{
                headerShown: false,
                contentStyle: { backgroundColor: t.bg },
                animation: 'fade_from_bottom',
              }}
            />
          </>
        ) : (
          <Splash />
        )}
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
