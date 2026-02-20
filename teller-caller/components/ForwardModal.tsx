import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Modal,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Dimensions,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { tellerService, TellerAccount } from '../services/tellerService';

const { width } = Dimensions.get('window');

interface ForwardModalProps {
  visible: boolean;
  onClose: () => void;
  onForward: (tellerName: string, message: string) => void;
  customerNumber: string;
  waitingTime: string;
  currentTellerName?: string; // Add current teller name to filter out
}

export default function ForwardModal({
  visible,
  onClose,
  onForward,
  customerNumber,
  waitingTime,
  currentTellerName,
}: ForwardModalProps) {
  const [tellers, setTellers] = useState<TellerAccount[]>([]);
  const [selectedTeller, setSelectedTeller] = useState<string>('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);

  useEffect(() => {
    if (visible) {
      fetchTellers();
      // Clear message when modal opens
      setMessage('');
    }
  }, [visible]);

  const fetchTellers = async () => {
    try {
      setLoading(true);
      const activeTellers = await tellerService.getActiveTellers();
      // Filter out the current logged-in teller
      const filteredTellers = activeTellers.filter(
        teller => teller.teller_name !== currentTellerName
      );
      setTellers(filteredTellers);
    } catch (error) {
      console.error('Error fetching tellers:', error);
      Alert.alert('Error', 'Failed to load tellers');
    } finally {
      setLoading(false);
    }
  };

  const handleForward = () => {
    if (!selectedTeller) {
      Alert.alert('Error', 'Please select a teller to forward to');
      return;
    }

    if (!message.trim()) {
      Alert.alert('Error', 'Please enter a message');
      return;
    }

    onForward(selectedTeller, message);
    handleClose();
  };

  const handleClose = () => {
    setSelectedTeller('');
    setMessage('');
    setShowDropdown(false);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleClose}
    >
      <View style={styles.overlay}>
        <View style={styles.modalContainer}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>Forward Customer</Text>
            <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
              <Ionicons name="close" size={24} color="#64748b" />
            </TouchableOpacity>
          </View>

          {/* Content */}
          <ScrollView style={styles.content}>
            {/* Customer Info */}
            <View style={styles.infoCard}>
              <Text style={styles.infoLabel}>Customer Number</Text>
              <Text style={styles.infoValue}>{customerNumber}</Text>
            </View>

            {/* Teller Dropdown */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Forward To</Text>
              <TouchableOpacity
                style={styles.dropdown}
                onPress={() => setShowDropdown(!showDropdown)}
              >
                <Text style={[styles.dropdownText, !selectedTeller && styles.placeholder]}>
                  {selectedTeller || 'Select a teller...'}
                </Text>
                <Ionicons
                  name={showDropdown ? 'chevron-up' : 'chevron-down'}
                  size={20}
                  color="#64748b"
                />
              </TouchableOpacity>

              {showDropdown && (
                <View style={styles.dropdownList}>
                  {loading ? (
                    <View style={styles.loadingContainer}>
                      <ActivityIndicator size="small" color="#1d4ed8" />
                    </View>
                  ) : (
                    <ScrollView 
                      style={styles.dropdownScroll}
                      nestedScrollEnabled={true}
                    >
                      {tellers.map((teller) => (
                        <TouchableOpacity
                          key={teller.id}
                          style={styles.dropdownItem}
                          onPress={() => {
                            setSelectedTeller(teller.teller_name);
                            setShowDropdown(false);
                          }}
                        >
                          <Text style={styles.dropdownItemText}>{teller.teller_name}</Text>
                        </TouchableOpacity>
                      ))}
                    </ScrollView>
                  )}
                </View>
              )}
            </View>

            {/* Message Input */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Message</Text>
              <TextInput
                style={styles.textArea}
                value={message}
                onChangeText={setMessage}
                placeholder="Enter message..."
                placeholderTextColor="#94a3b8"
                multiline
                numberOfLines={4}
                textAlignVertical="top"
              />
            </View>
          </ScrollView>

          {/* Footer */}
          <View style={styles.footer}>
            <TouchableOpacity style={styles.cancelButton} onPress={handleClose}>
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.forwardButton} onPress={handleForward}>
              <Ionicons name="play-forward" size={20} color="#fff" />
              <Text style={styles.forwardButtonText}>Forward</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    width: width * 0.9,
    maxWidth: 500,
    backgroundColor: '#fff',
    borderRadius: 16,
    overflow: 'hidden',
    maxHeight: '80%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1e293b',
  },
  closeButton: {
    padding: 4,
  },
  content: {
    padding: 20,
  },
  infoCard: {
    backgroundColor: '#f8fafc',
    padding: 16,
    borderRadius: 8,
    marginBottom: 20,
  },
  infoLabel: {
    fontSize: 12,
    color: '#64748b',
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1e293b',
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#475569',
    marginBottom: 8,
  },
  dropdown: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    padding: 12,
    backgroundColor: '#fff',
  },
  dropdownText: {
    fontSize: 16,
    color: '#1e293b',
  },
  placeholder: {
    color: '#94a3b8',
  },
  dropdownList: {
    marginTop: 8,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    backgroundColor: '#fff',
    maxHeight: 200,
    overflow: 'hidden',
  },
  dropdownScroll: {
    maxHeight: 200,
  },
  dropdownItem: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  dropdownItemText: {
    fontSize: 16,
    color: '#1e293b',
  },
  loadingContainer: {
    padding: 20,
    alignItems: 'center',
  },
  textArea: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: '#1e293b',
    minHeight: 100,
  },
  footer: {
    flexDirection: 'row',
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    padding: 14,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#64748b',
  },
  forwardButton: {
    flex: 1,
    padding: 14,
    borderRadius: 8,
    backgroundColor: '#1d4ed8',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  forwardButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
});
