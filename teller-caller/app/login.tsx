import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Dimensions,
  TouchableWithoutFeedback,
  Keyboard,
  SafeAreaView,
  Modal,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import * as NavigationBar from 'expo-navigation-bar';
import { tellerAPI } from '../config/api';
import { useAuth } from '../contexts/AuthContext';
import ConnectionTroubleshoot from '../components/ConnectionTroubleshoot';

const { width, height } = Dimensions.get('window');

// Responsive helper functions
const wp = (percentage: number) => (width * percentage) / 100;
const hp = (percentage: number) => (height * percentage) / 100;
const isSmallDevice = width < 375;
const isMediumDevice = width >= 375 && width < 414;
const isLargeDevice = width >= 414;

export default function LoginScreen() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showTroubleshoot, setShowTroubleshoot] = useState(false);
  const { login, isAuthenticated } = useAuth();

  // Ensure navigation bar stays hidden
  useEffect(() => {
    if (Platform.OS === 'android') {
      NavigationBar.setVisibilityAsync('hidden');
    }
  }, []);

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      router.replace('/(tabs)');
    }
  }, [isAuthenticated]);

  const handleLogin = async () => {
    if (!username.trim() || !password.trim()) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    setLoading(true);
    
    try {
      // Call the backend API for teller login
      const response = await tellerAPI.login(username.trim(), password);
      
      if (response.success) {
        // Use auth context to handle login
        await login(response.teller);
        
        // Navigate to dashboard
        router.replace('/(tabs)');
      } else {
        Alert.alert('Error', response.message || 'Login failed');
      }
    } catch (error) {
      console.error('Login error:', error);
      
      // Handle specific error messages
      if (error instanceof Error) {
        if (error.message.includes('Invalid credentials')) {
          Alert.alert('Log In Failed', 'Invalid username or password');
        } else if (error.message.includes('Account is not active')) {
          Alert.alert('Log In Failed', 'Your account is not active. Please contact an administrator.');
        } else if (error.message.includes('Unable to connect to server') || error.message.includes('Network request failed')) {
          Alert.alert(
            'Connection Failed',
            'Unable to connect to the backend server. Would you like to troubleshoot the connection?',
            [
              { text: 'Cancel', style: 'cancel' },
              { 
                text: 'Troubleshoot', 
                onPress: () => setShowTroubleshoot(true)
              },
            ]
          );
        } else {
          Alert.alert('Error', error.message);
        }
      } else {
        Alert.alert('Error', 'Login failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const dismissKeyboard = () => {
    Keyboard.dismiss();
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="light" backgroundColor="#3b82f6" />
      <TouchableWithoutFeedback onPress={dismissKeyboard}>
        <View style={styles.container}>
          <KeyboardAvoidingView 
            style={styles.keyboardView}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            keyboardVerticalOffset={0}
          >
            <ScrollView 
              contentContainerStyle={styles.scrollContainer}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
              bounces={false}
            >
              <View style={styles.contentWrapper}>
                <View style={styles.loginContainer}>
                  {/* Header */}
                  <View style={styles.header}>
                    <View style={styles.iconContainer}>
                      <Ionicons name="call" size={wp(10)} color="#fff" />
                    </View>
                    <Text style={styles.title}>Teller Caller</Text>
                    <Text style={styles.subtitle}>Sign in to continue</Text>
                  </View>

                  {/* Login Form */}
                  <View style={styles.formContainer}>
                    {/* Username Input */}
                    <View style={styles.inputContainer}>
                      <Ionicons name="person-outline" size={wp(5)} color="#666" style={styles.inputIcon} />
                      <TextInput
                        style={styles.input}
                        placeholder="Username"
                        placeholderTextColor="#999"
                        value={username}
                        onChangeText={setUsername}
                        autoCapitalize="none"
                        autoCorrect={false}
                        returnKeyType="next"
                        blurOnSubmit={false}
                      />
                    </View>

                    {/* Password Input */}
                    <View style={styles.inputContainer}>
                      <Ionicons name="lock-closed-outline" size={wp(5)} color="#666" style={styles.inputIcon} />
                      <TextInput
                        style={[styles.input, styles.passwordInput]}
                        placeholder="Password"
                        placeholderTextColor="#999"
                        value={password}
                        onChangeText={setPassword}
                        secureTextEntry={!showPassword}
                        autoCapitalize="none"
                        autoCorrect={false}
                        returnKeyType="done"
                        onSubmitEditing={handleLogin}
                      />
                      <TouchableOpacity
                        style={styles.eyeIcon}
                        onPress={() => setShowPassword(!showPassword)}
                      >
                        <Ionicons 
                          name={showPassword ? "eye-outline" : "eye-off-outline"} 
                          size={wp(5)} 
                          color="#666" 
                        />
                      </TouchableOpacity>
                    </View>

                    {/* Login Button */}
                    <TouchableOpacity
                      style={[styles.loginButton, loading && styles.loginButtonDisabled]}
                      onPress={handleLogin}
                      disabled={loading}
                      activeOpacity={0.8}
                    >
                      <Text style={styles.loginButtonText}>
                        {loading ? 'Signing In...' : 'Sign In'}
                      </Text>
                    </TouchableOpacity>

                    {/* Connection Troubleshoot Button */}
                    <TouchableOpacity
                      style={styles.troubleshootButton}
                      onPress={() => setShowTroubleshoot(true)}
                    >
                      <Ionicons name="settings-outline" size={wp(4)} color="#6b7280" />
                      <Text style={styles.troubleshootButtonText}>
                        Connection Issues?
                      </Text>
                    </TouchableOpacity>

                    {/* Demo Credentials */}
                    <View style={styles.demoContainer}>
                      <Text style={styles.demoTitle}>Login with your teller account:</Text>
                      <Text style={styles.demoText}>Use your assigned username and password</Text>
                      <Text style={styles.demoText}>Contact admin if you need account access</Text>
                    </View>
                  </View>
                </View>
              </View>
            </ScrollView>
          </KeyboardAvoidingView>
        </View>
      </TouchableWithoutFeedback>

      {/* Connection Troubleshoot Modal */}
      <Modal
        visible={showTroubleshoot}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <ConnectionTroubleshoot
          onConnectionFixed={() => {
            setShowTroubleshoot(false);
            Alert.alert('Success', 'Connection fixed! You can now try logging in again.');
          }}
          onCancel={() => setShowTroubleshoot(false)}
        />
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#3b82f6',
  },
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  keyboardView: {
    flex: 1,
  },
  scrollContainer: {
    flexGrow: 1,
    paddingHorizontal: wp(5),
    paddingVertical: hp(2),
  },
  contentWrapper: {
    flex: 1,
    justifyContent: 'center',
    minHeight: height - hp(10),
  },
  loginContainer: {
    backgroundColor: '#fff',
    borderRadius: wp(5),
    padding: wp(8),
    marginVertical: hp(2),
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 10,
  },
  header: {
    alignItems: 'center',
    marginBottom: hp(3),
  },
  iconContainer: {
    width: wp(18),
    height: wp(18),
    borderRadius: wp(9),
    backgroundColor: '#3b82f6',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: hp(1.5),
  },
  title: {
    fontSize: isSmallDevice ? wp(6.5) : isMediumDevice ? wp(6) : wp(5.5),
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: hp(0.5),
    textAlign: 'center',
  },
  subtitle: {
    fontSize: isSmallDevice ? wp(3.8) : wp(3.5),
    color: '#6b7280',
    textAlign: 'center',
  },
  formContainer: {
    gap: hp(2),
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f9fafb',
    borderRadius: wp(3),
    borderWidth: 1,
    borderColor: '#e5e7eb',
    paddingHorizontal: wp(4),
    height: hp(6.5),
    minHeight: 48,
  },
  inputIcon: {
    marginRight: wp(3),
  },
  input: {
    flex: 1,
    fontSize: isSmallDevice ? wp(3.8) : wp(3.5),
    color: '#1f2937',
    paddingVertical: 0,
  },
  passwordInput: {
    paddingRight: wp(10),
  },
  eyeIcon: {
    position: 'absolute',
    right: wp(4),
    padding: wp(1),
  },
  loginButton: {
    backgroundColor: '#3b82f6',
    borderRadius: wp(3),
    height: hp(6.5),
    minHeight: 48,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: hp(1),
  },
  loginButtonDisabled: {
    backgroundColor: '#9ca3af',
  },
  loginButtonText: {
    color: '#fff',
    fontSize: isSmallDevice ? wp(4.2) : wp(3.8),
    fontWeight: '600',
  },
  demoContainer: {
    backgroundColor: '#f3f4f6',
    borderRadius: wp(3),
    padding: wp(4),
    marginTop: hp(1.5),
  },
  demoTitle: {
    fontSize: isSmallDevice ? wp(3.3) : wp(3),
    fontWeight: '600',
    color: '#374151',
    marginBottom: hp(0.8),
  },
  demoText: {
    fontSize: isSmallDevice ? wp(3) : wp(2.8),
    color: '#6b7280',
    marginBottom: hp(0.3),
  },
  troubleshootButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: hp(1.5),
    gap: wp(2),
    marginTop: hp(1),
  },
  troubleshootButtonText: {
    fontSize: isSmallDevice ? wp(3.2) : wp(3),
    color: '#6b7280',
    fontWeight: '500',
  },
});