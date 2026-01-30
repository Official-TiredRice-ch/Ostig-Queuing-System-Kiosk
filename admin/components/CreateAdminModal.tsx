import React, { useState } from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  TextInput,
  View,
  ActivityIndicator,
  ScrollView,
  useWindowDimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ThemedText } from '@/components/themed-text';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors } from '@/constants/theme';
import { API_ENDPOINTS } from '@/config/api';

interface CreateAdminModalProps {
  visible: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function CreateAdminModal({ visible, onClose, onSuccess }: CreateAdminModalProps) {
  const colorScheme = useColorScheme();
  const theme = colorScheme ?? 'light';
  const { height } = useWindowDimensions();
  
  console.log('CreateAdminModal rendered, visible:', visible);
  
  const palette = {
    bg: theme === 'dark' ? '#0D1117' : '#F4F7FB',
    card: theme === 'dark' ? '#151B23' : '#FFFFFF',
    border: theme === 'dark' ? '#263040' : '#DDE6F4',
    ink: Colors[theme].text,
    muted: theme === 'dark' ? '#9BA1A6' : '#6B7280',
    overlay: theme === 'dark' ? 'rgba(0, 0, 0, 0.8)' : 'rgba(0, 0, 0, 0.5)',
  };

  // Calculate max height for modal (90% of screen height minus padding)
  const maxModalHeight = height * 0.9;

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    username: '',
    password: '',
    confirmPassword: '',
  });

  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<{ title: string; message: string } | null>(null);

  const handleClose = () => {
    setFormData({
      name: '',
      email: '',
      username: '',
      password: '',
      confirmPassword: '',
    });
    setShowPassword(false);
    setErrorMessage(null);
    onClose();
  };

  const validateForm = () => {
    if (!formData.name.trim()) {
      setErrorMessage({ title: 'Validation Error', message: 'Name is required' });
      return false;
    }
    if (!formData.email.trim()) {
      setErrorMessage({ title: 'Validation Error', message: 'Email is required' });
      return false;
    }
    if (!formData.username.trim()) {
      setErrorMessage({ title: 'Validation Error', message: 'Username is required' });
      return false;
    }
    if (!formData.password) {
      setErrorMessage({ title: 'Validation Error', message: 'Password is required' });
      return false;
    }
    if (formData.password.length < 6) {
      setErrorMessage({ title: 'Validation Error', message: 'Password must be at least 6 characters long' });
      return false;
    }
    if (formData.password !== formData.confirmPassword) {
      setErrorMessage({ title: 'Validation Error', message: 'Passwords do not match' });
      return false;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      setErrorMessage({ title: 'Validation Error', message: 'Please enter a valid email address' });
      return false;
    }

    return true;
  };

  const handleSubmit = async () => {
    console.log('=== SUBMIT STARTED - NEW VERSION ===');
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      console.log('Sending request to create admin...');
      const response = await fetch(API_ENDPOINTS.ADMIN_CREATE, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          username: formData.username,
          password: formData.password,
        }),
      });

      console.log('Response received:', response.status);

      let data;
      try {
        data = await response.json();
        console.log('Response data:', data);
      } catch (jsonError) {
        console.error('Failed to parse JSON:', jsonError);
        setErrorMessage({ title: 'Error', message: 'Invalid response from server' });
        return;
      }

      if (!response.ok) {
        console.log('Error response:', { status: response.status, data });
        
        // Handle specific error cases
        if (response.status === 409) {
          // Duplicate username or email
          if (data.error === 'Username already exists') {
            setErrorMessage({
              title: 'Username Already Exists',
              message: `The username "${formData.username}" is already in use. Please choose a different username.`
            });
          } else if (data.error === 'Email already exists') {
            setErrorMessage({
              title: 'Email Already Exists',
              message: `The email "${formData.email}" is already registered. Please use a different email address.`
            });
          } else {
            setErrorMessage({ title: 'Duplicate Entry', message: data.error || 'This account already exists' });
          }
        } else {
          // Other errors
          setErrorMessage({ title: 'Error', message: data.error || 'Failed to create admin account' });
        }
        return;
      }

      // Close modal and refresh list immediately
      handleClose();
      onSuccess();
      
      // Show success message after modal is closed
      setTimeout(() => {
        window.alert('Success\n\nAdmin account created successfully!');
      }, 300);
    } catch (error) {
      console.error('Error creating admin:', error);
      setErrorMessage({
        title: 'Connection Error',
        message: 'Unable to connect to the server. Please check your connection and try again.'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleClose}
    >
      <View style={[styles.overlay, { backgroundColor: palette.overlay }]}>
        <Pressable style={styles.overlayPress} onPress={handleClose} />
        
        <View style={[styles.modal, { backgroundColor: palette.card, borderColor: palette.border, maxHeight: maxModalHeight }]}>
          <View style={styles.modalHeader}>
            <ThemedText style={styles.modalTitle}>Create Admin Account</ThemedText>
            <Pressable onPress={handleClose} style={styles.closeButton}>
              <ThemedText style={styles.closeButtonText}>✕</ThemedText>
            </Pressable>
          </View>

          <ScrollView 
            style={styles.modalBodyScroll}
            contentContainerStyle={styles.modalBody}
            showsVerticalScrollIndicator={true}
            bounces={false}
          >
            {/* Error Banner */}
            {errorMessage && (
              <View style={styles.errorBanner}>
                <View style={styles.errorIcon}>
                  <ThemedText style={styles.errorIconText}>⚠️</ThemedText>
                </View>
                <View style={styles.errorContent}>
                  <ThemedText style={styles.errorTitle}>{errorMessage.title}</ThemedText>
                  <ThemedText style={styles.errorMessage}>{errorMessage.message}</ThemedText>
                </View>
                <Pressable onPress={() => setErrorMessage(null)} style={styles.errorClose}>
                  <ThemedText style={styles.errorCloseText}>✕</ThemedText>
                </Pressable>
              </View>
            )}

            <View style={styles.field}>
              <ThemedText style={styles.label}>Full Name *</ThemedText>
              <TextInput
                value={formData.name}
                onChangeText={(text) => setFormData({ ...formData, name: text })}
                style={[styles.input, { borderColor: palette.border, color: palette.ink }]}
                placeholder="Enter full name"
                placeholderTextColor={palette.muted}
                editable={!loading}
              />
            </View>

            <View style={styles.field}>
              <ThemedText style={styles.label}>Email Address *</ThemedText>
              <TextInput
                value={formData.email}
                onChangeText={(text) => setFormData({ ...formData, email: text })}
                style={[styles.input, { borderColor: palette.border, color: palette.ink }]}
                placeholder="admin@example.com"
                placeholderTextColor={palette.muted}
                keyboardType="email-address"
                autoCapitalize="none"
                editable={!loading}
              />
            </View>

            <View style={styles.field}>
              <ThemedText style={styles.label}>Username *</ThemedText>
              <TextInput
                value={formData.username}
                onChangeText={(text) => setFormData({ ...formData, username: text })}
                style={[styles.input, { borderColor: palette.border, color: palette.ink }]}
                placeholder="Enter username"
                placeholderTextColor={palette.muted}
                autoCapitalize="none"
                editable={!loading}
              />
            </View>

            <View style={styles.field}>
              <ThemedText style={styles.label}>Password *</ThemedText>
              <View style={styles.passwordContainer}>
                <TextInput
                  value={formData.password}
                  onChangeText={(text) => setFormData({ ...formData, password: text })}
                  style={[styles.input, styles.passwordInput, { borderColor: palette.border, color: palette.ink }]}
                  placeholder="Minimum 6 characters"
                  placeholderTextColor={palette.muted}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  editable={!loading}
                />
                <Pressable
                  onPress={() => setShowPassword(!showPassword)}
                  style={styles.eyeButton}
                >
                  <Ionicons 
                    name={showPassword ? 'eye-outline' : 'eye-off-outline'} 
                    size={20} 
                    color={palette.muted}
                  />
                </Pressable>
              </View>
            </View>

            <View style={styles.field}>
              <ThemedText style={styles.label}>Confirm Password *</ThemedText>
              <TextInput
                value={formData.confirmPassword}
                onChangeText={(text) => setFormData({ ...formData, confirmPassword: text })}
                style={[styles.input, { borderColor: palette.border, color: palette.ink }]}
                placeholder="Re-enter password"
                placeholderTextColor={palette.muted}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                editable={!loading}
              />
            </View>

            <View style={styles.infoBox}>
              <ThemedText style={[styles.infoText, { color: palette.muted }]}>
                🔒 Password will be encrypted using bcrypt for security
              </ThemedText>
            </View>
          </ScrollView>

          <View style={styles.modalFooter}>
            <Pressable
              onPress={handleClose}
              style={[styles.button, styles.buttonCancel, { borderColor: palette.border }]}
              disabled={loading}
            >
              <ThemedText style={styles.buttonCancelText}>Cancel</ThemedText>
            </Pressable>

            <Pressable
              onPress={handleSubmit}
              style={[styles.button, styles.buttonSubmit, loading && styles.buttonDisabled]}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" size="small" />
              ) : (
                <ThemedText style={styles.buttonSubmitText}>Create Account</ThemedText>
              )}
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  overlayPress: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  modal: {
    width: '100%',
    maxWidth: 500,
    borderRadius: 16,
    borderWidth: 1,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    overflow: 'hidden',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#00000010',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#00000008',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeButtonText: {
    fontSize: 18,
    fontWeight: '600',
  },
  modalBodyScroll: {
    flexGrow: 0,
    flexShrink: 1,
  },
  modalBody: {
    padding: 20,
    gap: 16,
  },
  field: {
    gap: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
  },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
  },
  passwordContainer: {
    position: 'relative',
  },
  passwordInput: {
    paddingRight: 50,
  },
  eyeButton: {
    position: 'absolute',
    right: 12,
    top: 12,
    padding: 4,
    borderRadius: 4,
  },
  infoBox: {
    backgroundColor: '#0A7EA410',
    borderRadius: 8,
    padding: 12,
    marginTop: 8,
  },
  infoText: {
    fontSize: 13,
    lineHeight: 18,
  },
  modalFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#00000010',
  },
  button: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 10,
    minWidth: 120,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonCancel: {
    backgroundColor: 'transparent',
    borderWidth: 1,
  },
  buttonCancelText: {
    fontSize: 15,
    fontWeight: '600',
  },
  buttonSubmit: {
    backgroundColor: '#0A7EA4',
  },
  buttonSubmitText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  errorBanner: {
    backgroundColor: '#FEE2E2',
    borderRadius: 10,
    padding: 14,
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    borderWidth: 1,
    borderColor: '#FCA5A5',
  },
  errorIcon: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorIconText: {
    fontSize: 20,
  },
  errorContent: {
    flex: 1,
    gap: 4,
  },
  errorTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#991B1B',
  },
  errorMessage: {
    fontSize: 13,
    color: '#7F1D1D',
    lineHeight: 18,
  },
  errorClose: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: '#00000010',
  },
  errorCloseText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#991B1B',
  },
});
