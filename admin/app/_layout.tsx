import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import 'react-native-reanimated';

// Suppress React Native Web deprecation warnings
import '../suppress-warnings';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';

export const unstable_settings = {
  anchor: '(tabs)',
};

function RootLayoutNav() {
  const colorScheme = useColorScheme();
  const { isAuthenticated, isLoading } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) {
      console.log('Navigation: Still loading auth state...');
      return;
    }

    const inAuthGroup = segments[0] === '(tabs)';
    const inLoginScreen = segments[0] === 'login' || !segments[0];

    console.log('Navigation check:', { 
      isAuthenticated, 
      isLoading, 
      segments, 
      inAuthGroup,
      inLoginScreen,
      currentPath: segments.join('/')
    });

    if (!isAuthenticated && inAuthGroup) {
      // User logged out or not authenticated, redirect to login
      console.log('Navigation: Not authenticated in protected area, redirecting to login...');
      router.replace('/login');
    } else if (isAuthenticated && inLoginScreen) {
      // User is authenticated but on login screen, redirect to tabs
      console.log('Navigation: Authenticated on login screen, redirecting to tabs...');
      router.replace('/(tabs)');
    }
  }, [isAuthenticated, isLoading, segments]);

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack>
        <Stack.Screen name="login" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
      </Stack>
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <RootLayoutNav />
    </AuthProvider>
  );
}
