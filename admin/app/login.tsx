import React, { useState } from 'react';
import { View, StyleSheet, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/contexts/AuthContext';
import { BorderRadius, FontSize, FontWeight, Spacing } from '@/constants/styles';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors } from '@/constants/theme';

export default function LoginScreen() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const { login } = useAuth();
  const router = useRouter();
  const colorScheme = useColorScheme();
  const theme = colorScheme ?? 'light';

  const handleLogin = async () => {
    if (!username.trim() || !password.trim()) {
      setError('Please enter both username and password');
      return;
    }

    setError('');
    setIsLoading(true);

    try {
      const success = await login(username, password);
      
      if (success) {
        router.replace('/(tabs)');
      } else {
        setError('Invalid username or password');
      }
    } catch (err) {
      setError('An error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ThemedView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled">
          <View style={styles.content}>
            {/* Logo/Header */}
            <View style={styles.header}>
              <View
                style={[
                  styles.logoContainer,
                  {
                    backgroundColor: theme === 'dark' ? '#1A2332' : '#E8F0FE',
                  },
                ]}>
                <ThemedText style={styles.logoText}>ADMIN</ThemedText>
              </View>
              <ThemedText style={styles.title}>Welcome Back</ThemedText>
              <ThemedText
                style={[styles.subtitle, { color: Colors[theme].textMuted }]}>
                Sign in to access the admin dashboard
              </ThemedText>
            </View>

            {/* Login Form */}
            <View
              style={[
                styles.formCard,
                {
                  backgroundColor: theme === 'dark' ? '#151B23' : '#FFFFFF',
                  borderColor: Colors[theme].border,
                },
              ]}>
              <Input
                label="Username"
                value={username}
                onChangeText={(text) => {
                  setUsername(text);
                  setError('');
                }}
                placeholder="Enter your username"
                autoCapitalize="none"
                autoCorrect={false}
                editable={!isLoading}
              />

              <Input
                label="Password"
                value={password}
                onChangeText={(text) => {
                  setPassword(text);
                  setError('');
                }}
                placeholder="Enter your password"
                secureTextEntry
                autoCapitalize="none"
                autoCorrect={false}
                editable={!isLoading}
              />

              {error ? (
                <View
                  style={[
                    styles.errorContainer,
                    {
                      backgroundColor:
                        theme === 'dark' ? '#2D1515' : '#FEE2E2',
                      borderColor: Colors[theme].danger,
                    },
                  ]}>
                  <ThemedText
                    style={[styles.errorText, { color: Colors[theme].danger }]}>
                    {error}
                  </ThemedText>
                </View>
              ) : null}

              <Button
                label={isLoading ? 'Signing in...' : 'Sign In'}
                variant="primary"
                size="lg"
                fullWidth
                onPress={handleLogin}
                disabled={isLoading}
              />

              {/* Demo Credentials Info */}

            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: Spacing.lg,
  },
  content: {
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: Spacing.xxxl,
  },
  logoContainer: {
    width: 80,
    height: 80,
    borderRadius: BorderRadius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.lg,
  },
  logoText: {
    fontSize: FontSize.xxl,
    fontWeight: FontWeight.black,
  },
  title: {
    fontSize: FontSize.hero,
    fontWeight: FontWeight.bold,
    marginBottom: Spacing.xs,
  },
  subtitle: {
    fontSize: FontSize.base,
    textAlign: 'center',
  },
  formCard: {
    borderWidth: 1,
    borderRadius: BorderRadius.lg,
    padding: Spacing.xxl,
    gap: Spacing.lg,
  },
  errorContainer: {
    borderWidth: 1,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
  },
  errorText: {
    fontSize: FontSize.sm,
    textAlign: 'center',
  },
  demoInfo: {
    borderWidth: 1,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    gap: Spacing.xs,
    marginTop: Spacing.sm,
  },
  demoTitle: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
    marginBottom: Spacing.xs,
  },
  demoText: {
    fontSize: FontSize.xs,
    fontFamily: 'monospace',
  },
});
