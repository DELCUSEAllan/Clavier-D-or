import {DarkTheme, DefaultTheme, Stack, ThemeProvider} from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import {useColorScheme} from '@/hooks/use-color-scheme';
import {SessionProvider} from '@/context/SessionContext';

import {AnimatedSplashOverlay} from '@/components/animated-icon';

SplashScreen.preventAutoHideAsync();

export default function TabLayout() {
  const colorScheme = useColorScheme();
  return (
      <SessionProvider>
        <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
          <AnimatedSplashOverlay />
            <Stack screenOptions={{ headerShown: false }} />
        </ThemeProvider>
      </SessionProvider>
  );
}
