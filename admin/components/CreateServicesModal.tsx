import { ThemedText } from '@/components/themed-text';
import { API_ENDPOINTS } from '@/config/api';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Modal,
    Pressable,
    ScrollView,
    StyleSheet,
    TextInput,
    useWindowDimensions,
    View,
} from 'react-native';

interface CreateServicesModalProps {
  visible: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function CreateServicesModal({ visible, onClose, onSuccess }: CreateServicesModalProps) {
  const colorScheme = useColorScheme();
  const theme = colorScheme ?? 'light';
  const { height } = useWindowDimensions();
  
  const palette = {
    bg: theme === 'dark' ? '#0D1117' : '#F4F7FB',
    card: theme === 'dark' ? '#151B23' : '#FFFFFF',
    border: theme === 'dark' ? '#263040' : '#DDE6F4',
    ink: Colors[theme].text,
    muted: theme === 'dark' ? '#9BA1A6' : '#6B7280',
    overlay: theme === 'dark' ? 'rgba(0, 0, 0, 0.8)' : 'rgba(0, 0, 0, 0.5)',
  };

  const maxModalHeight = height * 0.9;

  const [formData, setFormData] = useState({
    serviceName: '',
    shortName: '',
    reg: '',
    prio: '',
  });

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<{ title: string; message: string } | null>(null);

  const handleClose = () => {
    setFormData({
      serviceName: '',
      shortName: '',
      reg: '',
      prio: '',
    });
    setErrorMessage(null);
    onClose();
  };

  const validateForm = () => {
    if (!formData.serviceName.trim()) {
      setErrorMessage({ title: 'Validation Error', message: 'Service name is required' });
      return false;
    }
    if (!formData.shortName.trim()) {
      setErrorMessage({ title: 'Validation Error', message: 'Short name is required' });
      return false;
    }
    if (!formData.reg.trim()) {
      setErrorMessage({ title: 'Validation Error', message: 'Regular code is required' });
      return false;
    }
    if (!formData.prio.trim()) {
      setErrorMessage({ title: 'Validation Error', message: 'Priority code is required' });
      return false;
    }

    return true;
  };

  const handleSubmit = async () => {
    console.log('=== SERVICE SUBMIT STARTED ===');
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      // Get URL with fallback
      let url = API_ENDPOINTS.SERVICES_CREATE;
      if (!url || url.includes('undefined')) {
        const hostname = typeof window !== 'undefined' ? window.location.hostname : 'localhost';
        const baseUrl = hostname !== 'localhost' && hostname !== '127.0.0.1' 
          ? `http://${hostname}:3000` 
          : 'http://localhost:3000';
        url = `${baseUrl}/api/services`;
        console.warn('⚠️ API_ENDPOINTS.SERVICES_CREATE was undefined, using fallback:', url);
      }
      
      console.log('Sending request to create service...');
      console.log('URL:', url);
      
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          service_name: formData.serviceName,
          short_Name: formData.shortName,
          reg: formData.reg,
          prio: formData.prio,
          status: 'on',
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
        
        if (response.status === 409) {
          setErrorMessage({
            title: 'Service Already Exists',
            message: `The service "${formData.serviceName}" already exists. Please use a different name.`
          });
        } else {
          setErrorMessage({ title: 'Error', message: data.error || 'Failed to create service' });
        }
        return;
      }

      // Close modal and refresh list
      handleClose();
      onSuccess();
      
      // Show success message
      setTimeout(() => {
        Alert.alert('Success', 'Service created successfully!');
      }, 300);
    } catch (error) {
      console.error('Error creating service:', error);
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
            <ThemedText style={styles.modalTitle}>Create Service</ThemedText>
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
              <ThemedText style={styles.label}>Service Name *</ThemedText>
              <TextInput
                value={formData.serviceName}
                onChangeText={(text) => setFormData({ ...formData, serviceName: text })}
                style={[styles.input, { borderColor: palette.border, color: palette.ink }]}
                placeholder="e.g., TELLER, SALARY_LOAN"
                placeholderTextColor={palette.muted}
                editable={!loading}
              />
            </View>

            <View style={styles.field}>
              <ThemedText style={styles.label}>Short Name *</ThemedText>
              <TextInput
                value={formData.shortName}
                onChangeText={(text) => setFormData({ ...formData, shortName: text })}
                style={[styles.input, { borderColor: palette.border, color: palette.ink }]}
                placeholder="e.g., Teller, Salary Loan"
                placeholderTextColor={palette.muted}
                editable={!loading}
              />
            </View>

            <View style={styles.field}>
              <ThemedText style={styles.label}>Regular Code (Req) *</ThemedText>
              <TextInput
                value={formData.reg}
                onChangeText={(text) => setFormData({ ...formData, reg: text })}
                style={[styles.input, { borderColor: palette.border, color: palette.ink }]}
                placeholder="e.g., T, SL, V"
                placeholderTextColor={palette.muted}
                editable={!loading}
              />
            </View>

            <View style={styles.field}>
              <ThemedText style={styles.label}>Priority Code (Prio) *</ThemedText>
              <TextInput
                value={formData.prio}
                onChangeText={(text) => setFormData({ ...formData, prio: text })}
                style={[styles.input, { borderColor: palette.border, color: palette.ink }]}
                placeholder="e.g., RPTEL, PSL, PV"
                placeholderTextColor={palette.muted}
                editable={!loading}
              />
            </View>

            <View style={styles.infoBox}>
              <ThemedText style={[styles.infoText, { color: palette.muted }]}>
                ℹ️ Service will be turned ON by default. You can toggle it later.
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
                <ThemedText style={styles.buttonSubmitText}>Create Service</ThemedText>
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
