import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Alert,
  PixelRatio,
  Platform,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { router } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width, height } = Dimensions.get('window');

// Cross-platform responsive helper functions
const pixelRatio = PixelRatio.get();
const fontScale = PixelRatio.getFontScale();

// Normalize function for consistent sizing across devices and platforms
const normalize = (size: number) => {
  const scale = width / 320;
  const newSize = size * scale;
  
  if (pixelRatio >= 3.5) {
    return Math.round(newSize * 0.95);
  } else if (pixelRatio >= 3) {
    return Math.round(newSize * 0.98);
  } else if (pixelRatio >= 2) {
    return Math.round(newSize);
  } else {
    return Math.round(newSize * 1.05);
  }
};

// Font size normalization
const normalizeFont = (size: number) => {
  const normalized = normalize(size);
  const scaledSize = normalized * Math.min(fontScale, 1.3);
  return Math.round(scaledSize);
};

// Universal responsive functions
const wp = (percentage: number) => normalize((width * percentage) / 100);
const hp = (percentage: number) => normalize((height * percentage) / 100);

// Device categorization
const isVerySmallDevice = width < 320;
const isSmallDevice = width >= 320 && width < 375;
const isMediumDevice = width >= 375 && width < 414;
const isLargeDevice = width >= 414 && width < 480;
const isTablet = width >= 480;

// Platform-specific considerations
const isAndroid = Platform.OS === 'android';

// Adaptive sizing
const adaptiveSize = (verySmall: number, small: number, medium: number, large: number, tablet: number) => {
  if (isVerySmallDevice) return normalize(verySmall);
  if (isSmallDevice) return normalize(small);
  if (isMediumDevice) return normalize(medium);
  if (isLargeDevice) return normalize(large);
  return normalize(tablet);
};

const fontSize = (base: number) => {
  const size = adaptiveSize(base * 0.8, base * 0.9, base, base * 1.1, base * 1.2);
  return normalizeFont(size);
};

const spacing = (base: number) => {
  const size = adaptiveSize(base * 0.7, base * 0.8, base, base * 1.1, base * 1.3);
  return isAndroid ? normalize(size * 1.05) : normalize(size);
};

const minTouchTarget = isAndroid ? normalize(48) : normalize(44);

interface CustomHeaderProps {
  title: string;
  counter?: number;
}

export default function CustomHeader({ title, counter = 1 }: CustomHeaderProps) {
  const [showDropdown, setShowDropdown] = useState(false);

  const handleLogout = async () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            try {
              // Clear all stored authentication data and sessions
              await AsyncStorage.multiRemove([
                'userToken',
                'userId',
                'username',
                'sessionId',
                'authData',
                'tellerData',
                'loginTime'
              ]);
              
              setShowDropdown(false);
              router.replace('/login');
            } catch (error) {
              console.error('Error during logout:', error);
              // Still navigate to login even if clearing storage fails
              setShowDropdown(false);
              router.replace('/login');
            }
          },
        },
      ]
    );
  };

  const toggleDropdown = () => {
    setShowDropdown(!showDropdown);
  };

  return (
    <>
      <StatusBar style="light" backgroundColor="#1e40af" />
      <SafeAreaView style={styles.safeAreaHeader} edges={['top']}>
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <TouchableOpacity style={styles.tellerIcon} onPress={toggleDropdown}>
              <Text style={styles.tellerIconText}>T</Text>
              <View style={styles.hamburgerIcon}>
                <Ionicons name="menu" size={fontSize(wp(3))} color="#fff" />
              </View>
            </TouchableOpacity>
            <View>
              <Text style={styles.headerTitle}>teller</Text>
              <Text style={styles.headerSubtitle}>Counter {counter}</Text>
            </View>
          </View>
          <View style={styles.headerCenter}>
            <Text style={styles.dashboardTitle}>{title}</Text>
          </View>
        </View>
      </SafeAreaView>

      {/* Dropdown Menu */}
      <Modal
        visible={showDropdown}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowDropdown(false)}
      >
        <TouchableOpacity 
          style={styles.dropdownOverlay} 
          activeOpacity={1} 
          onPress={() => setShowDropdown(false)}
        >
          <SafeAreaView style={styles.dropdownSafeArea} edges={['top']}>
            <View style={styles.dropdownContainer}>
              <View style={styles.dropdownHeader}>
                <Text style={styles.dropdownHeaderText}>Menu</Text>
              </View>
              <TouchableOpacity style={styles.dropdownItem} onPress={handleLogout}>
                <Ionicons name="log-out-outline" size={fontSize(wp(4.5))} color="#dc2626" />
                <Text style={styles.dropdownText}>Logout</Text>
              </TouchableOpacity>
            </View>
          </SafeAreaView>
        </TouchableOpacity>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  safeAreaHeader: {
    backgroundColor: '#1e40af',
  },
  header: {
    backgroundColor: '#1e40af',
    paddingHorizontal: spacing(4),
    paddingVertical: spacing(2.5),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: hp(8),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  tellerIcon: {
    width: adaptiveSize(wp(8), wp(9), wp(10), wp(11), wp(8)),
    height: adaptiveSize(wp(8), wp(9), wp(10), wp(11), wp(8)),
    backgroundColor: '#1d4ed8',
    borderRadius: spacing(3),
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing(3),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 5,
    position: 'relative',
  },
  tellerIconText: {
    color: '#fff',
    fontSize: fontSize(wp(4.5)),
    fontWeight: 'bold',
  },
  hamburgerIcon: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    backgroundColor: '#1e40af',
    borderRadius: spacing(1.5),
    padding: spacing(0.5),
    borderWidth: 1,
    borderColor: '#fff',
  },
  headerTitle: {
    color: '#fff',
    fontSize: fontSize(wp(4)),
    fontWeight: 'bold',
  },
  headerSubtitle: {
    color: '#9ca3af',
    fontSize: fontSize(wp(2.8)),
    marginTop: hp(0.2),
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  dashboardTitle: {
    color: '#fff',
    fontSize: fontSize(wp(4.5)),
    fontWeight: 'bold',
  },
  dropdownOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-start',
    alignItems: 'flex-start',
  },
  dropdownSafeArea: {
    width: '60%',
  },
  dropdownContainer: {
    backgroundColor: '#fff',
    marginTop: spacing(57.5), // Position below header
    marginLeft: spacing(4),
    borderRadius: spacing(3),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 8,
    minWidth: wp(40),
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.1)',
    overflow: 'hidden',
  },
  dropdownHeader: {
    backgroundColor: '#f8fafc',
    paddingVertical: spacing(2),
    paddingHorizontal: spacing(4),
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 0, 0.1)',
  },
  dropdownHeaderText: {
    fontSize: fontSize(wp(3)),
    color: '#6b7280',
    fontWeight: '600',
    textAlign: 'center',
  },
  dropdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing(3),
    paddingHorizontal: spacing(4),
    gap: spacing(2),
    minHeight: minTouchTarget,
    backgroundColor: '#fff',
  },
  dropdownText: {
    fontSize: fontSize(wp(3.5)),
    color: '#dc2626',
    fontWeight: '600',
  },
});