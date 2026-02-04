import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, Modal, Pressable, ScrollView, Switch, TextInput, View, useWindowDimensions } from 'react-native';

import { modalStyles, settingsStyles as styles } from '@/app/src/styles/settingsStyles';
import CreateAdminModal from '@/components/CreateAdminModal';
import CreateServicesModal from '@/components/CreateServicesModal';
import CreateTellerModal from '@/components/CreateTellerModal';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { API_ENDPOINTS } from '@/config/api';
import { Colors } from '@/constants/theme';
import { useAuth } from '@/contexts/AuthContext';
import { useColorScheme } from '@/hooks/use-color-scheme';

type AdminUser = {
  id: string;
  name: string;
  role: 'superadmin' | 'admin' | 'user';
  status: 'Active' | 'Inactive';
};

type TellerGroup = {
  id: string;
  name: string;
};

type ServiceRow = {
  id: string;
  service_name: string;
  short_Name: string;
  reg: string;
  prio: string;
  status: string;
};

type ActivityLog = {
  id: string;
  action: string;
  table: string;
  recordId: string;
  performedBy: string;
  description: string;
  timestamp: string;
};

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

function ActionButton({
  label,
  tone,
  onPress,
}: {
  label: string;
  tone: 'primary' | 'neutral' | 'danger';
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.btn,
        tone === 'primary' ? styles.btnPrimary : tone === 'danger' ? styles.btnDanger : styles.btnNeutral,
        pressed ? { opacity: 0.85 } : undefined,
      ]}
      accessibilityRole="button">
      <ThemedText style={tone === 'neutral' ? styles.btnNeutralText : styles.btnText} numberOfLines={1}>
        {label}
      </ThemedText>
    </Pressable>
  );
}

function SmallSlider({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (n: number) => void;
}) {
  return (
    <View style={styles.sliderBlock}>
      <View style={styles.sliderHeader}>
        <ThemedText style={styles.sliderLabel}>{label}</ThemedText>
        <ThemedText style={styles.sliderValue}>{value}%</ThemedText>
      </View>
      <View style={styles.sliderRow}>
        <Pressable onPress={() => onChange(clamp(value - 1, 0, 100))} style={styles.sliderButton}>
          <ThemedText style={styles.sliderButtonText}>-</ThemedText>
        </Pressable>
        <View style={styles.sliderTrack}>
          <View style={[styles.sliderFill, { width: `${value}%` }]} />
        </View>
        <Pressable onPress={() => onChange(clamp(value + 1, 0, 100))} style={styles.sliderButton}>
          <ThemedText style={styles.sliderButtonText}>+</ThemedText>
        </Pressable>
      </View>
    </View>
  );
}

function Field({
  label,
  value,
  onChangeText,
  placeholder,
}: {
  label: string;
  value: string;
  onChangeText: (s: string) => void;
  placeholder: string;
}) {
  const colorScheme = useColorScheme();
  const theme = colorScheme ?? 'light';
  const palette = {
    border: theme === 'dark' ? '#263040' : '#DDE6F4',
    ink: Colors[theme].text,
    muted: theme === 'dark' ? '#9BA1A6' : '#6B7280',
  };

  return (
    <View style={styles.field}>
      <ThemedText style={styles.fieldLabel}>{label}</ThemedText>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        style={[styles.input, { borderColor: palette.border, color: palette.ink }]}
        placeholder={placeholder}
        placeholderTextColor={palette.muted}
      />
    </View>
  );
}

function SwatchField({
  label,
  value,
  onChangeText,
}: {
  label: string;
  value: string;
  onChangeText: (s: string) => void;
}) {
  return (
    <View style={styles.swatchRow}>
      <View style={{ flex: 1 }}>
        <Field label={label} value={value} onChangeText={onChangeText} placeholder="#000000" />
      </View>
      <View style={[styles.swatch, { backgroundColor: value }]} />
    </View>
  );
}

export default function SettingsScreen() {
  const colorScheme = useColorScheme();
  const theme = colorScheme ?? 'light';
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    console.log('Settings: Logout button clicked');
    
    try {
      console.log('Settings: Calling logout function...');
      await logout();
      console.log('Settings: Logout completed successfully');
      // Navigation will be handled automatically by _layout.tsx
    } catch (error) {
      console.error('Settings: Logout error:', error);
      Alert.alert('Error', 'Failed to logout. Please try again.');
    }
  };
  const { width } = useWindowDimensions();
  const isWide = width >= 1100;
  const isNarrow = width < 720;
  const contentPadding = width < 420 ? 12 : 20;

  const palette = useMemo(
    () => ({
      bg: theme === 'dark' ? '#0D1117' : '#F4F7FB',
      card: theme === 'dark' ? '#151B23' : '#FFFFFF',
      border: theme === 'dark' ? '#263040' : '#DDE6F4',
      ink: Colors[theme].text,
      muted: theme === 'dark' ? '#9BA1A6' : '#6B7280',
      overlay: theme === 'dark' ? 'rgba(0, 0, 0, 0.8)' : 'rgba(0, 0, 0, 0.5)',
    }),
    [theme]
  );

  const [users, setUsers] = useState<AdminUser[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [tellerModalVisible, setTellerModalVisible] = useState(false);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [isDeleteModalVisible, setIsDeleteModalVisible] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isDeleteTellerModalVisible, setIsDeleteTellerModalVisible] = useState(false);
  const [deleteTellerTargetId, setDeleteTellerTargetId] = useState<string | null>(null);
  const [isDeletingTeller, setIsDeletingTeller] = useState(false);
  const [isDeleteServiceModalVisible, setIsDeleteServiceModalVisible] = useState(false);
  const [deleteServiceTargetId, setDeleteServiceTargetId] = useState<string | null>(null);
  const [isDeletingService, setIsDeletingService] = useState(false);
  const [dialog, setDialog] = useState<{ visible: boolean; title: string; message: string }>({
    visible: false,
    title: '',
    message: '',
  });
  const [auditLogs, setAuditLogs] = useState<ActivityLog[]>([]);
  const [loadingLogs, setLoadingLogs] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const logsPerPage = 5;
  const [currentUserPage, setCurrentUserPage] = useState(1);
  const usersPerPage = 5;

  // Fetch admin users from API
  useEffect(() => {
    fetchAdminUsers();
    fetchAuditLogs();
    fetchTellers();
    fetchServices();
  }, []);

  const fetchAdminUsers = async () => {
    try {
      setLoadingUsers(true);
      
      // Get URL with fallback
      let url = API_ENDPOINTS.ADMIN_LIST;
      if (!url || url.includes('undefined')) {
        const hostname = typeof window !== 'undefined' ? window.location.hostname : 'localhost';
        const baseUrl = hostname !== 'localhost' && hostname !== '127.0.0.1' 
          ? `http://${hostname}:3000` 
          : 'http://localhost:3000';
        url = `${baseUrl}/api/admin`;
        console.warn('⚠️ API_ENDPOINTS.ADMIN_LIST was undefined, using fallback:', url);
      }
      
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error('Failed to fetch admin users');
      }

      const data = await response.json();
      
      // Transform API data to match AdminUser type
      const transformedUsers = data.map((user: any) => ({
        id: String(user.id),
        name: user.name,
        role: 'admin' as const, // You can add role field to database later
        status: 'Active' as const, // You can add status field to database later
      }));

      setUsers(transformedUsers);
    } catch (error) {
      console.error('Error fetching admin users:', error);
      Alert.alert('Error', 'Failed to load admin users');
    } finally {
      setLoadingUsers(false);
    }
  };

  const fetchAuditLogs = async () => {
    try {
      setLoadingLogs(true);
      
      // Get URL with fallback
      let url = API_ENDPOINTS.AUDIT_LOGS;
      
      // Safety check - if URL is undefined, construct it manually
      if (!url || url.includes('undefined')) {
        const hostname = typeof window !== 'undefined' ? window.location.hostname : 'localhost';
        const baseUrl = hostname !== 'localhost' && hostname !== '127.0.0.1' 
          ? `http://${hostname}:3000` 
          : 'http://localhost:3000';
        url = `${baseUrl}/api/audit-logs`;
        console.warn('⚠️ API_ENDPOINTS.AUDIT_LOGS was undefined, using fallback:', url);
      }
      
      console.log('=== AUDIT LOGS FETCH START ===');
      console.log('Fetching audit logs from:', url);
      
      const response = await fetch(url);
      console.log('Response status:', response.status);
      console.log('Response ok:', response.ok);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('Error response:', errorText);
        throw new Error(`Failed to fetch audit logs: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      console.log('Raw data received:', data);
      console.log('Data type:', typeof data);
      console.log('Is array:', Array.isArray(data));
      console.log('Number of logs:', data?.length || 0);
      
      if (!Array.isArray(data)) {
        console.error('Data is not an array!');
        setAuditLogs([]);
        return;
      }

      // Transform API data to match ActivityLog type
      const transformedLogs = data.map((log: any) => ({
        id: String(log.id),
        action: log.action_taken,
        table: log.table_changes,
        recordId: String(log.record_id),
        performedBy: log.perform_by,
        description: log.description,
        timestamp: new Date(log.date_timestamp).toLocaleString('en-US', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: true,
        }),
      }));

      console.log('Transformed logs:', transformedLogs);
      console.log('Setting audit logs state with', transformedLogs.length, 'items');
      setAuditLogs(transformedLogs);
      console.log('=== AUDIT LOGS FETCH END ===');
    } catch (error) {
      console.error('=== AUDIT LOGS FETCH ERROR ===');
      console.error('Error fetching audit logs:', error);
      setAuditLogs([]);
    } finally {
      setLoadingLogs(false);
    }
  };

  const fetchTellers = async () => {
    try {
      setLoadingTellers(true);
      
      // Get URL with fallback
      let url = API_ENDPOINTS.TELLER_LIST;
      if (!url || url.includes('undefined')) {
        const hostname = typeof window !== 'undefined' ? window.location.hostname : 'localhost';
        const baseUrl = hostname !== 'localhost' && hostname !== '127.0.0.1' 
          ? `http://${hostname}:3000` 
          : 'http://localhost:3000';
        url = `${baseUrl}/api/teller`;
        console.warn('⚠️ API_ENDPOINTS.TELLER_LIST was undefined, using fallback:', url);
      }
      
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error('Failed to fetch tellers');
      }

      const data = await response.json();
      
      // Transform API data to match TellerGroup type
      const transformedTellers = data.map((teller: any) => ({
        id: String(teller.id),
        name: teller.teller_name,
      }));

      setTellers(transformedTellers);
    } catch (error) {
      console.error('Error fetching tellers:', error);
      Alert.alert('Error', 'Failed to load tellers');
    } finally {
      setLoadingTellers(false);
    }
  };

  const [tellers, setTellers] = useState<TellerGroup[]>([]);
  const [loadingTellers, setLoadingTellers] = useState(true);
  const [currentTellerPage, setCurrentTellerPage] = useState(1);
  const tellersPerPage = 5;

  const [tellerEditModalVisible, setTellerEditModalVisible] = useState(false);
  const [editingTellerId, setEditingTellerId] = useState<string | null>(null);
  const [editingTellerName, setEditingTellerName] = useState('');
  const [savingTeller, setSavingTeller] = useState(false);

  const [services, setServices] = useState<ServiceRow[]>([]);
  const [loadingServices, setLoadingServices] = useState(true);
  const [servicesModalVisible, setServicesModalVisible] = useState(false);

  const [serviceEditModalVisible, setServiceEditModalVisible] = useState(false);
  const [editingServiceId, setEditingServiceId] = useState<string | null>(null);
  const [editingServiceName, setEditingServiceName] = useState('');
  const [editingServiceShortName, setEditingServiceShortName] = useState('');
  const [editingServiceReg, setEditingServiceReg] = useState('');
  const [editingServicePrio, setEditingServicePrio] = useState('');
  const [savingService, setSavingService] = useState(false);

  const [voiceRate, setVoiceRate] = useState(31);
  const [voicePitch, setVoicePitch] = useState(50);
  const [voiceVolume, setVoiceVolume] = useState(80);
  const [adsVolume, setAdsVolume] = useState(0);
  const [bellVolume, setBellVolume] = useState(70);

  const [timeTextColor, setTimeTextColor] = useState('#000000');
  const [timeShadowColor, setTimeShadowColor] = useState('#000000');
  const [dateTextColor, setDateTextColor] = useState('#000000');
  const [servingBgColor, setServingBgColor] = useState('#FFFFFF');
  const [servingTextColor, setServingTextColor] = useState('#000000');

  const [dbSize] = useState('300 KB');
  const [dataRetention, setDataRetention] = useState('30');
  const [smsFeature, setSmsFeature] = useState(false);
  const [cfsSwitch, setCfsSwitch] = useState(false);
  const [counterDisplay, setCounterDisplay] = useState(true);
  const [dateFrom, setDateFrom] = useState('dd/mm/yyyy');
  const [dateTo, setDateTo] = useState('dd/mm/yyyy');

  function toast(msg: string) {
    Alert.alert('Settings', msg);
  }

  function addUser() {
    console.log('Create button clicked - opening modal');
    setModalVisible(true);
  }

  function editUser(id: string) {
    const target = users.find((u) => u.id === id);
    setDialog({
      visible: true,
      title: 'Edit Admin',
      message: `Edit functionality is coming soon.\n\nFor now, you can delete and recreate the admin account.${target?.name ? `\n\nSelected: ${target.name}` : ''}`,
    });
  }

  function handleModalSuccess() {
    // Refresh the user list and audit logs after successful creation
    fetchAdminUsers();
    fetchAuditLogs();
  }

  function handleTellerModalSuccess() {
    // Refresh the teller list and audit logs after successful creation
    fetchTellers();
    fetchAuditLogs();
  }

  // Get displayed users with pagination
  const totalUserPages = Math.ceil(users.length / usersPerPage);
  const userStartIndex = (currentUserPage - 1) * usersPerPage;
  const userEndIndex = userStartIndex + usersPerPage;
  const displayedUsers = users.slice(userStartIndex, userEndIndex);
  const hasMoreUsers = users.length > usersPerPage;

  // Get displayed logs with pagination
  const totalPages = Math.ceil(auditLogs.length / logsPerPage);
  const startIndex = (currentPage - 1) * logsPerPage;
  const endIndex = startIndex + logsPerPage;
  const displayedLogs = auditLogs.slice(startIndex, endIndex);
  const hasMoreLogs = auditLogs.length > logsPerPage;

  // Get displayed tellers with pagination
  const totalTellerPages = Math.ceil(tellers.length / tellersPerPage);
  const tellerStartIndex = (currentTellerPage - 1) * tellersPerPage;
  const tellerEndIndex = tellerStartIndex + tellersPerPage;
  const displayedTellers = tellers.slice(tellerStartIndex, tellerEndIndex);
  const hasMoreTellers = tellers.length > tellersPerPage;

  function deleteUser(id: string) {
    setDeleteTargetId(id);
    setIsDeleteModalVisible(true);
  }

  async function confirmDeleteUser() {
    if (!deleteTargetId) return;

    try {
      setIsDeleting(true);
      const response = await fetch(API_ENDPOINTS.ADMIN_DELETE(deleteTargetId), {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete admin account');
      }

      setIsDeleteModalVisible(false);
      setDeleteTargetId(null);
      setDialog({ visible: true, title: 'Success', message: 'Admin account deleted successfully.' });
      fetchAdminUsers();
      fetchAuditLogs();
    } catch (error) {
      console.error('Error deleting admin:', error);
      setIsDeleteModalVisible(false);
      setDialog({ visible: true, title: 'Error', message: 'Failed to delete admin account.' });
    } finally {
      setIsDeleting(false);
    }
  }

  function addTeller() {
    console.log('Add Teller button clicked - opening modal');
    setTellerModalVisible(true);
  }

  function editTeller(id: string) {
    const target = tellers.find((t) => t.id === id);
    setEditingTellerId(id);
    setEditingTellerName(target?.name ?? '');
    setTellerEditModalVisible(true);
  }

  async function saveTellerEdit() {
    if (!editingTellerId) return;

    const nextName = editingTellerName.trim();
    if (!nextName) {
      setDialog({ visible: true, title: 'Validation', message: 'Teller name is required.' });
      return;
    }

    const prevTellers = tellers;
    setTellers((prev) => prev.map((t) => (t.id === editingTellerId ? { ...t, name: nextName } : t)));

    try {
      setSavingTeller(true);

      let url: string | undefined;
      try {
        url = typeof (API_ENDPOINTS as any).TELLER_UPDATE === 'function' ? (API_ENDPOINTS as any).TELLER_UPDATE(editingTellerId) : (API_ENDPOINTS as any).TELLER_UPDATE;
      } catch {
        url = undefined;
      }

      if (!url || String(url).includes('undefined')) {
        const hostname = typeof window !== 'undefined' ? window.location.hostname : 'localhost';
        const baseUrl = hostname !== 'localhost' && hostname !== '127.0.0.1' ? `http://${hostname}:3000` : 'http://localhost:3000';
        url = `${baseUrl}/api/teller/${editingTellerId}`;
      }

      const response = await fetch(url, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ teller_name: nextName }),
      });

      if (!response.ok) {
        throw new Error('Failed to update teller');
      }

      setTellerEditModalVisible(false);
      setEditingTellerId(null);
      setEditingTellerName('');
      setDialog({ visible: true, title: 'Success', message: 'Teller updated successfully.' });
      fetchTellers();
      fetchAuditLogs();
    } catch (e) {
      console.error('Error updating teller:', e);
      setTellers(prevTellers);
      setDialog({ visible: true, title: 'Error', message: 'Failed to update teller.' });
    } finally {
      setSavingTeller(false);
    }
  }

  function closeTellerEditModal() {
    if (savingTeller) return;
    setTellerEditModalVisible(false);
    setEditingTellerId(null);
    setEditingTellerName('');
  }

  function deleteTeller(id: string) {
    setDeleteTellerTargetId(id);
    setIsDeleteTellerModalVisible(true);
  }

  async function confirmDeleteTeller() {
    if (!deleteTellerTargetId) return;

    try {
      setIsDeletingTeller(true);
      const response = await fetch(API_ENDPOINTS.TELLER_DELETE(deleteTellerTargetId), {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete teller account');
      }

      setIsDeleteTellerModalVisible(false);
      setDeleteTellerTargetId(null);
      setDialog({ visible: true, title: 'Success', message: 'Teller account deleted successfully.' });
      fetchTellers();
      fetchAuditLogs();
    } catch (error) {
      console.error('Error deleting teller:', error);
      setIsDeleteTellerModalVisible(false);
      setDialog({ visible: true, title: 'Error', message: 'Failed to delete teller account.' });
    } finally {
      setIsDeletingTeller(false);
    }
  }

  const fetchServices = async () => {
    try {
      setLoadingServices(true);
      
      let url = API_ENDPOINTS.SERVICES_LIST;
      if (!url || url.includes('undefined')) {
        const hostname = typeof window !== 'undefined' ? window.location.hostname : 'localhost';
        const baseUrl = hostname !== 'localhost' && hostname !== '127.0.0.1' 
          ? `http://${hostname}:3000` 
          : 'http://localhost:3000';
        url = `${baseUrl}/api/services`;
        console.warn('⚠️ API_ENDPOINTS.SERVICES_LIST was undefined, using fallback:', url);
      }
      
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error('Failed to fetch services');
      }

      const data = await response.json();
      
      const transformedServices = data.map((service: any) => ({
        id: String(service.id),
        service_name: service.service_name,
        short_Name: service.short_Name || service.short_name, // Handle both cases
        reg: service.reg,
        prio: service.prio,
        status: service.status,
      }));

      setServices(transformedServices);
    } catch (error) {
      console.error('Error fetching services:', error);
      Alert.alert('Error', 'Failed to load services');
    } finally {
      setLoadingServices(false);
    }
  };

  async function toggleService(id: string) {
    // Optimistic update - toggle the status immediately in the UI
    setServices((prevServices) =>
      prevServices.map((service) =>
        service.id === id
          ? { ...service, status: service.status === 'on' ? 'off' : 'on' }
          : service
      )
    );

    try {
      // Construct URL with fallback (in case API_ENDPOINTS is cached)
      let url;
      try {
        url = typeof API_ENDPOINTS.SERVICES_TOGGLE === 'function' 
          ? API_ENDPOINTS.SERVICES_TOGGLE(id) 
          : undefined;
      } catch (e) {
        console.warn('API_ENDPOINTS.SERVICES_TOGGLE not available, using fallback');
        url = undefined;
      }
      
      if (!url || url.includes('undefined')) {
        const hostname = typeof window !== 'undefined' ? window.location.hostname : 'localhost';
        const baseUrl = hostname !== 'localhost' && hostname !== '127.0.0.1' 
          ? `http://${hostname}:3000` 
          : 'http://localhost:3000';
        url = `${baseUrl}/api/services/${id}/toggle`;
        console.warn('⚠️ Using fallback URL for toggle:', url);
      }
      
      const response = await fetch(url, {
        method: 'PATCH',
      });

      if (!response.ok) {
        // If the API call fails, revert the optimistic update
        setServices((prevServices) =>
          prevServices.map((service) =>
            service.id === id
              ? { ...service, status: service.status === 'on' ? 'off' : 'on' }
              : service
          )
        );
        throw new Error('Failed to toggle service status');
      }

      // Refresh audit logs in the background (without showing loading)
      fetchAuditLogs();
    } catch (error) {
      console.error('Error toggling service:', error);
      Alert.alert('Error', 'Failed to toggle service status');
    }
  }

  function deleteService(id: string) {
    setDeleteServiceTargetId(id);
    setIsDeleteServiceModalVisible(true);
  }

  async function confirmDeleteService() {
    if (!deleteServiceTargetId) return;

    try {
      setIsDeletingService(true);
      const response = await fetch(API_ENDPOINTS.SERVICES_DELETE(deleteServiceTargetId), {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete service');
      }

      setIsDeleteServiceModalVisible(false);
      setDeleteServiceTargetId(null);
      setDialog({ visible: true, title: 'Success', message: 'Service deleted successfully.' });
      fetchServices();
      fetchAuditLogs();
    } catch (error) {
      console.error('Error deleting service:', error);
      setIsDeleteServiceModalVisible(false);
      setDialog({ visible: true, title: 'Error', message: 'Failed to delete service.' });
    } finally {
      setIsDeletingService(false);
    }
  }

  function addService() {
    console.log('Add Service button clicked - opening modal');
    setServicesModalVisible(true);
  }

  function handleServicesModalSuccess() {
    fetchServices();
    fetchAuditLogs();
  }

  function editService(service: ServiceRow) {
    setEditingServiceId(service.id);
    setEditingServiceName(service.service_name ?? '');
    setEditingServiceShortName(service.short_Name ?? '');
    setEditingServiceReg(service.reg ?? '');
    setEditingServicePrio(service.prio ?? '');
    setServiceEditModalVisible(true);
  }

  function closeServiceEditModal() {
    if (savingService) return;
    setServiceEditModalVisible(false);
    setEditingServiceId(null);
    setEditingServiceName('');
    setEditingServiceShortName('');
    setEditingServiceReg('');
    setEditingServicePrio('');
  }

  async function saveServiceEdit() {
    if (!editingServiceId) return;

    const nextServiceName = editingServiceName.trim();
    const nextShortName = editingServiceShortName.trim();
    const nextReg = editingServiceReg.trim();
    const nextPrio = editingServicePrio.trim();

    if (!nextServiceName || !nextShortName || !nextReg || !nextPrio) {
      setDialog({ visible: true, title: 'Validation', message: 'Please fill out all fields.' });
      return;
    }

    const prevServices = services;
    setServices((prev) =>
      prev.map((s) =>
        s.id === editingServiceId
          ? { ...s, service_name: nextServiceName, short_Name: nextShortName, reg: nextReg, prio: nextPrio }
          : s
      )
    );

    try {
      setSavingService(true);

      let url: string | undefined;
      try {
        url = typeof (API_ENDPOINTS as any).SERVICES_UPDATE === 'function' ? (API_ENDPOINTS as any).SERVICES_UPDATE(editingServiceId) : undefined;
      } catch {
        url = undefined;
      }

      if (!url || String(url).includes('undefined')) {
        const hostname = typeof window !== 'undefined' ? window.location.hostname : 'localhost';
        const baseUrl = hostname !== 'localhost' && hostname !== '127.0.0.1' ? `http://${hostname}:3000` : 'http://localhost:3000';
        url = `${baseUrl}/api/services/${editingServiceId}`;
      }

      const response = await fetch(url, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          service_name: nextServiceName,
          short_Name: nextShortName,
          reg: nextReg,
          prio: nextPrio,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to update service');
      }

      closeServiceEditModal();
      setDialog({ visible: true, title: 'Success', message: 'Service updated successfully.' });
      fetchServices();
      fetchAuditLogs();
    } catch (e) {
      console.error('Error updating service:', e);
      setServices(prevServices);
      setDialog({ visible: true, title: 'Error', message: 'Failed to update service.' });
    } finally {
      setSavingService(false);
    }
  }

  return (
    <ThemedView style={[styles.screen, { backgroundColor: palette.bg }]}>
      <ScrollView contentContainerStyle={[styles.scrollContent, { padding: contentPadding }]}>
        <View style={styles.container}>
          <View style={styles.header}>
            <View style={styles.headerTop}>
              <View style={{ flex: 1 }}>
                <ThemedText type="title" style={styles.headerTitle}>
                  Settings
                </ThemedText>
                <ThemedText style={[styles.headerSubtitle, { color: palette.muted }]}>Admin configuration and controls.</ThemedText>
              </View>
              <View style={styles.userInfo}>
                <View style={styles.userBadge}>
                  <ThemedText style={styles.userBadgeText}>
                    {user?.username?.charAt(0).toUpperCase() || 'U'}
                  </ThemedText>
                </View>
                <View>
                  <ThemedText style={styles.userName}>{user?.username || 'User'}</ThemedText>
                  <ThemedText style={[styles.userRole, { color: palette.muted }]}>
                    {user?.role || 'admin'}
                  </ThemedText>
                </View>
                <ActionButton label="Logout" tone="danger" onPress={handleLogout} />
              </View>
            </View>
          </View>

          <ScrollView contentContainerStyle={{ paddingBottom: 24 }} showsVerticalScrollIndicator={false}>
          {/* Services Settings Card - Full Width */}
          <View style={[styles.card, { backgroundColor: palette.card, borderColor: palette.border }]}>
            <View style={styles.cardHeaderRow}>
              <ThemedText type="subtitle" style={styles.cardTitle}>
                Services Settings
              </ThemedText>
              <ActionButton label="Add Service" tone="primary" onPress={addService} />
            </View>

            <View style={styles.cardContent}>
              {loadingServices ? (
                <View style={styles.loadingContainer}>
                  <ThemedText style={[styles.loadingText, { color: palette.muted }]}>
                    Loading services...
                  </ThemedText>
                </View>
              ) : services.length === 0 ? (
                <View style={styles.emptyContainer}>
                  <ThemedText style={[styles.emptyText, { color: palette.muted }]}>
                    No services yet. Click "Add Service" to create one.
                  </ThemedText>
                </View>
              ) : (
                <ScrollView horizontal={isNarrow} showsHorizontalScrollIndicator={false}>
                  <View style={[styles.tableInner, isNarrow ? styles.tableInnerNarrow : undefined]}>
                    <View style={[styles.tableHeader, { borderColor: palette.border }]}>
                      <ThemedText style={[styles.th, { flex: 1.3 }]}>Service</ThemedText>
                      <ThemedText style={[styles.th, { width: 52 }]}>Req</ThemedText>
                      <ThemedText style={[styles.th, { width: 72 }]}>Prio</ThemedText>
                      <ThemedText style={[styles.th, { flex: 1.2 }]}>Short Name</ThemedText>
                      <ThemedText style={[styles.th, { width: 210, textAlign: 'center' }]}>Status</ThemedText>
                      <ThemedText style={[styles.th, { width: 180, textAlign: 'center' }]}>Actions</ThemedText>
                    </View>

                    {services.map((s) => (
                      <View key={s.id} style={[styles.tableRow, { borderColor: palette.border }]}>
                        <ThemedText style={[styles.td, { flex: 1.3 }]} numberOfLines={1}>
                          {s.service_name}
                        </ThemedText>
                        <ThemedText style={[styles.td, { width: 52 }]}>{s.reg}</ThemedText>
                        <ThemedText style={[styles.td, { width: 72 }]}>{s.prio}</ThemedText>
                        <ThemedText style={[styles.td, { flex: 1.2 }]} numberOfLines={1}>
                          {s.short_Name}
                        </ThemedText>
                        <View style={[styles.tableSwitchCell, { width: 210 }]}>
                          <Switch 
                            value={s.status === 'on'} 
                            onValueChange={() => toggleService(s.id)} 
                          />
                        </View>
                        <View style={[styles.rowActions, { width: 180, justifyContent: 'center' }]}>
                          <ActionButton label="Edit" tone="neutral" onPress={() => editService(s)} />
                          <ActionButton label="Delete" tone="danger" onPress={() => deleteService(s.id)} />
                        </View>
                      </View>
                    ))}
                  </View>
                </ScrollView>
              )}
            </View>
          </View>

          {/* Admin and Teller Row */}
          <View style={[styles.rowGrid, { flexDirection: isWide ? 'row' : 'column' }]}>
            {/* Admin Accounts Card */}
            <View style={[styles.card, { backgroundColor: palette.card, borderColor: palette.border, flex: 1 }]}>
              <View style={styles.cardHeaderRow}>
                <ThemedText type="subtitle" style={styles.cardTitle}>
                  Admin Account Creation
                </ThemedText>
                <ActionButton label="Create" tone="primary" onPress={addUser} />
              </View>
              
              <View style={styles.cardContent}>
                {loadingUsers ? (
                  <View style={styles.loadingContainer}>
                    <ThemedText style={[styles.loadingText, { color: palette.muted }]}>
                      Loading admin accounts...
                    </ThemedText>
                  </View>
                ) : users.length === 0 ? (
                  <View style={styles.emptyContainer}>
                    <ThemedText style={[styles.emptyText, { color: palette.muted }]}>
                      No admin accounts yet. Click "Create" to add one.
                    </ThemedText>
                  </View>
                ) : (
                  <>
                    {displayedUsers.map((u) => (
                      <View key={u.id} style={[styles.listRow, { borderColor: palette.border }]}>
                        <View style={{ flex: 1, minWidth: 0 }}>
                          <ThemedText style={styles.rowMain} numberOfLines={1}>
                            {u.name}
                          </ThemedText>
                          <ThemedText style={[styles.rowSub, { color: palette.muted }]} numberOfLines={1}>
                            {u.role} • {u.status}
                          </ThemedText>
                        </View>
                        <View style={styles.rowActions}>
                          <ActionButton label="Edit" tone="neutral" onPress={() => editUser(u.id)} />
                          <ActionButton label="Delete" tone="danger" onPress={() => deleteUser(u.id)} />
                        </View>
                      </View>
                    ))}
                    
                    {/* Pagination Controls for Admin Users */}
                    {hasMoreUsers && (
                      <View style={styles.paginationContainer}>
                        <Pressable 
                          onPress={() => setCurrentUserPage(Math.max(1, currentUserPage - 1))}
                          disabled={currentUserPage === 1}
                          style={({ pressed }) => [
                            styles.paginationButton,
                            { borderColor: palette.border },
                            currentUserPage === 1 && { opacity: 0.3 },
                            pressed && { opacity: 0.7 }
                          ]}
                        >
                          <ThemedText style={[styles.paginationButtonText, { color: palette.ink }]}>←</ThemedText>
                        </Pressable>

                        <View style={styles.paginationNumbers}>
                          {Array.from({ length: Math.min(5, totalUserPages) }, (_, i) => {
                            let pageNum;
                            if (totalUserPages <= 5) {
                              pageNum = i + 1;
                            } else if (currentUserPage <= 3) {
                              pageNum = i + 1;
                            } else if (currentUserPage >= totalUserPages - 2) {
                              pageNum = totalUserPages - 4 + i;
                            } else {
                              pageNum = currentUserPage - 2 + i;
                            }
                            
                            return (
                              <Pressable
                                key={pageNum}
                                onPress={() => setCurrentUserPage(pageNum)}
                                style={({ pressed }) => [
                                  styles.paginationNumber,
                                  { borderColor: palette.border },
                                  currentUserPage === pageNum && { backgroundColor: palette.ink },
                                  pressed && { opacity: 0.7 }
                                ]}
                              >
                                <ThemedText style={[
                                  styles.paginationNumberText,
                                  { color: currentUserPage === pageNum ? palette.card : palette.ink }
                                ]}>
                                  {pageNum}
                                </ThemedText>
                              </Pressable>
                            );
                          })}
                          
                          {totalUserPages > 5 && currentUserPage < totalUserPages - 2 && (
                            <>
                              <ThemedText style={[styles.paginationDots, { color: palette.muted }]}>...</ThemedText>
                              <Pressable
                                onPress={() => setCurrentUserPage(totalUserPages)}
                                style={({ pressed }) => [
                                  styles.paginationNumber,
                                  { borderColor: palette.border },
                                  pressed && { opacity: 0.7 }
                                ]}
                              >
                                <ThemedText style={[styles.paginationNumberText, { color: palette.ink }]}>
                                  {totalUserPages}
                                </ThemedText>
                              </Pressable>
                            </>
                          )}
                        </View>

                        <Pressable 
                          onPress={() => setCurrentUserPage(Math.min(totalUserPages, currentUserPage + 1))}
                          disabled={currentUserPage === totalUserPages}
                          style={({ pressed }) => [
                            styles.paginationButton,
                            { borderColor: palette.border },
                            currentUserPage === totalUserPages && { opacity: 0.3 },
                            pressed && { opacity: 0.7 }
                          ]}
                        >
                          <ThemedText style={[styles.paginationButtonText, { color: palette.ink }]}>→</ThemedText>
                        </Pressable>
                      </View>
                    )}
                  </>
                )}
              </View>
            </View>

            {/* Teller Settings Card */}
            <View style={[styles.card, { backgroundColor: palette.card, borderColor: palette.border, flex: 1 }]}>
              <View style={styles.cardHeaderRow}>
                <ThemedText type="subtitle" style={styles.cardTitle}>
                  Teller Account Creation
                </ThemedText>
                <ActionButton label="Add Teller" tone="primary" onPress={addTeller} />
              </View>

              <View style={styles.cardContent}>
                {loadingTellers ? (
                  <View style={styles.loadingContainer}>
                    <ThemedText style={[styles.loadingText, { color: palette.muted }]}>
                      Loading teller accounts...
                    </ThemedText>
                  </View>
                ) : tellers.length === 0 ? (
                  <View style={styles.emptyContainer}>
                    <ThemedText style={[styles.emptyText, { color: palette.muted }]}>
                      No teller accounts yet. Click "Add Teller" to create one.
                    </ThemedText>
                  </View>
                ) : (
                  <>
                    {displayedTellers.map((t) => (
                      <View key={t.id} style={[styles.listRow, { borderColor: palette.border }]}>
                        <View style={{ flex: 1, minWidth: 0 }}>
                          <ThemedText style={styles.rowMain} numberOfLines={1}>
                            {t.name}
                          </ThemedText>
                        </View>
                        <View style={styles.rowActions}>
                          <ActionButton label="Edit" tone="neutral" onPress={() => editTeller(t.id)} />
                          <ActionButton label="Delete" tone="danger" onPress={() => deleteTeller(t.id)} />
                        </View>
                      </View>
                    ))}
                    
                    {/* Pagination Controls for Tellers */}
                    {hasMoreTellers && (
                      <View style={styles.paginationContainer}>
                        <Pressable 
                          onPress={() => setCurrentTellerPage(Math.max(1, currentTellerPage - 1))}
                          disabled={currentTellerPage === 1}
                          style={({ pressed }) => [
                            styles.paginationButton,
                            { borderColor: palette.border },
                            currentTellerPage === 1 && { opacity: 0.3 },
                            pressed && { opacity: 0.7 }
                          ]}
                        >
                          <ThemedText style={[styles.paginationButtonText, { color: palette.ink }]}>←</ThemedText>
                        </Pressable>

                        <View style={styles.paginationNumbers}>
                          {Array.from({ length: Math.min(5, totalTellerPages) }, (_, i) => {
                            let pageNum;
                            if (totalTellerPages <= 5) {
                              pageNum = i + 1;
                            } else if (currentTellerPage <= 3) {
                              pageNum = i + 1;
                            } else if (currentTellerPage >= totalTellerPages - 2) {
                              pageNum = totalTellerPages - 4 + i;
                            } else {
                              pageNum = currentTellerPage - 2 + i;
                            }
                            
                            return (
                              <Pressable
                                key={pageNum}
                                onPress={() => setCurrentTellerPage(pageNum)}
                                style={({ pressed }) => [
                                  styles.paginationNumber,
                                  { borderColor: palette.border },
                                  currentTellerPage === pageNum && { backgroundColor: palette.ink },
                                  pressed && { opacity: 0.7 }
                                ]}
                              >
                                <ThemedText style={[
                                  styles.paginationNumberText,
                                  { color: currentTellerPage === pageNum ? palette.card : palette.ink }
                                ]}>
                                  {pageNum}
                                </ThemedText>
                              </Pressable>
                            );
                          })}
                          
                          {totalTellerPages > 5 && currentTellerPage < totalTellerPages - 2 && (
                            <>
                              <ThemedText style={[styles.paginationDots, { color: palette.muted }]}>...</ThemedText>
                              <Pressable
                                onPress={() => setCurrentTellerPage(totalTellerPages)}
                                style={({ pressed }) => [
                                  styles.paginationNumber,
                                  { borderColor: palette.border },
                                  pressed && { opacity: 0.7 }
                                ]}
                              >
                                <ThemedText style={[styles.paginationNumberText, { color: palette.ink }]}>
                                  {totalTellerPages}
                                </ThemedText>
                              </Pressable>
                            </>
                          )}
                        </View>

                        <Pressable 
                          onPress={() => setCurrentTellerPage(Math.min(totalTellerPages, currentTellerPage + 1))}
                          disabled={currentTellerPage === totalTellerPages}
                          style={({ pressed }) => [
                            styles.paginationButton,
                            { borderColor: palette.border },
                            currentTellerPage === totalTellerPages && { opacity: 0.3 },
                            pressed && { opacity: 0.7 }
                          ]}
                        >
                          <ThemedText style={[styles.paginationButtonText, { color: palette.ink }]}>→</ThemedText>
                        </Pressable>
                      </View>
                    )}
                  </>
                )}
              </View>
            </View>
          </View>

          {/* Voice and Color Row */}
          <View style={[styles.rowGrid, { flexDirection: isWide ? 'row' : 'column' }]}>
            {/* Voice Settings Card */}
            <View style={[styles.card, { backgroundColor: palette.card, borderColor: palette.border, flex: 1 }]}>
              <ThemedText type="subtitle" style={styles.cardTitle}>
                Voice and Audio Settings
              </ThemedText>
              
              <View style={styles.cardContent}>
                <SmallSlider label="Voice Rate" value={voiceRate} onChange={setVoiceRate} />
                <SmallSlider label="Voice Pitch" value={voicePitch} onChange={setVoicePitch} />
                <SmallSlider label="Voice Volume" value={voiceVolume} onChange={setVoiceVolume} />
                <SmallSlider label="Ads Volume" value={adsVolume} onChange={setAdsVolume} />
                <SmallSlider label="Bell Volume" value={bellVolume} onChange={setBellVolume} />
                
                <View style={styles.cardFooter}>
                  <ActionButton label="Try Voice" tone="primary" onPress={() => toast('Play test voice (demo).')} />
                </View>
              </View>
            </View>

            {/* Color Display Settings Card */}
            <View style={[styles.card, { backgroundColor: palette.card, borderColor: palette.border, flex: 1 }]}>
              <ThemedText type="subtitle" style={styles.cardTitle}>
                Color Display Settings
              </ThemedText>
              
              <View style={styles.cardContent}>
                <SwatchField label="Time text color" value={timeTextColor} onChangeText={setTimeTextColor} />
                <SwatchField label="Time shadow" value={timeShadowColor} onChangeText={setTimeShadowColor} />
                <SwatchField label="Date text color" value={dateTextColor} onChangeText={setDateTextColor} />
                <SwatchField label="Serving BG color" value={servingBgColor} onChangeText={setServingBgColor} />
                <SwatchField label="Serving text color" value={servingTextColor} onChangeText={setServingTextColor} />
              </View>
            </View>
          </View>

          {/* Image and System Row */}
          <View style={[styles.rowGrid, { flexDirection: isWide ? 'row' : 'column' }]}>
            {/* Image Settings Card */}
            <View style={[styles.card, { backgroundColor: palette.card, borderColor: palette.border, flex: 1 }]}>
              <ThemedText type="subtitle" style={styles.cardTitle}>
                Image Settings
              </ThemedText>
              
              <View style={styles.cardContent}>
                <View style={styles.uploadBox}>
                  <ThemedText style={styles.uploadTitle}>Choose Banner</ThemedText>
                  <ActionButton label="Upload" tone="primary" onPress={() => toast('Upload banner (demo).')} />
                </View>
                <View style={styles.uploadBox}>
                  <ThemedText style={styles.uploadTitle}>Choose Background</ThemedText>
                  <ActionButton label="Upload" tone="primary" onPress={() => toast('Upload background (demo).')} />
                </View>
              </View>
            </View>

            {/* System Settings Card */}
            <View style={[styles.card, { backgroundColor: palette.card, borderColor: palette.border, flex: 1 }]}>
              <ThemedText type="subtitle" style={styles.cardTitle}>
                System Settings
              </ThemedText>

              <View style={styles.cardContent}>
                <View style={styles.sysRow}>
                  <ThemedText style={styles.sysLabel}>Database Size</ThemedText>
                  <ThemedText style={[styles.sysValue, { color: palette.muted }]}>{dbSize}</ThemedText>
                </View>

                <View style={styles.sysRow}>
                  <ThemedText style={styles.sysLabel}>Data Retention (days)</ThemedText>
                  <TextInput
                    value={dataRetention}
                    onChangeText={setDataRetention}
                    keyboardType="numeric"
                    style={[styles.sysInput, { borderColor: palette.border, color: palette.ink }]}
                    placeholder="30"
                    placeholderTextColor={palette.muted}
                  />
                </View>

                <View style={styles.sysToggleRow}>
                  <ThemedText style={styles.sysLabel}>SMS Feature</ThemedText>
                  <Switch value={smsFeature} onValueChange={setSmsFeature} />
                </View>
                <View style={styles.sysToggleRow}>
                  <ThemedText style={styles.sysLabel}>CFS Switch</ThemedText>
                  <Switch value={cfsSwitch} onValueChange={setCfsSwitch} />
                </View>
                <View style={styles.sysToggleRow}>
                  <ThemedText style={styles.sysLabel}>Counter Display</ThemedText>
                  <Switch value={counterDisplay} onValueChange={setCounterDisplay} />
                </View>

                <View style={[styles.sysRow, isNarrow ? styles.sysRowStack : undefined]}>
                  <View style={{ flex: 1 }}>
                    <Field label="Date From" value={dateFrom} onChangeText={setDateFrom} placeholder="dd/mm/yyyy" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Field label="Date To" value={dateTo} onChangeText={setDateTo} placeholder="dd/mm/yyyy" />
                  </View>
                </View>

                <View style={styles.cardFooter}>
                  <ActionButton label="Save" tone="primary" onPress={() => toast('Saved (demo).')} />
                  <ActionButton label="Reset" tone="neutral" onPress={() => toast('Reset (demo).')} />
                </View>
              </View>
            </View>
          </View>

          {/* Activity Log Card - Full Width */}
          <View style={[styles.card, { backgroundColor: palette.card, borderColor: palette.border, marginTop: 16 }]}>
            <View style={styles.cardHeaderRow}>
              <ThemedText type="subtitle" style={styles.cardTitle}>
                Activity Log {auditLogs.length > 0 && `(${auditLogs.length})`}
              </ThemedText>
            </View>

            <View style={styles.cardContent}>
              <ScrollView horizontal={isNarrow} showsHorizontalScrollIndicator={false}>
                <View style={[styles.tableInner, isNarrow ? styles.activityTableNarrow : undefined]}>
                  <View style={[styles.tableHeader, { borderColor: palette.border }]}>
                    <ThemedText style={[styles.th, { width: 80 }]}>Action</ThemedText>
                    <ThemedText style={[styles.th, { width: 100 }]}>Table</ThemedText>
                    <ThemedText style={[styles.th, { width: 100 }]}>Record ID</ThemedText>
                    <ThemedText style={[styles.th, { width: 120 }]}>Performed By</ThemedText>
                    <ThemedText style={[styles.th, { flex: 1, minWidth: 200 }]}>Description</ThemedText>
                    <ThemedText style={[styles.th, { width: 150 }]}>Timestamp</ThemedText>
                  </View>

                  {loadingLogs ? (
                    <View style={styles.loadingContainer}>
                      <ThemedText style={[styles.loadingText, { color: palette.muted }]}>
                        Loading activity logs...
                      </ThemedText>
                    </View>
                  ) : auditLogs.length === 0 ? (
                    <View style={styles.emptyContainer}>
                      <ThemedText style={[styles.emptyText, { color: palette.muted }]}>
                        No activity logs yet.
                      </ThemedText>
                    </View>
                  ) : (
                    <>
                      {displayedLogs.map((log) => (
                        <View key={log.id} style={[styles.tableRow, { borderColor: palette.border }]}>
                          <View style={[styles.actionBadge, 
                            log.action === 'CREATE' ? styles.actionCreate : 
                            log.action === 'UPDATE' ? styles.actionUpdate : 
                            log.action === 'DELETE' ? styles.actionDelete :
                            log.action === 'LOGIN' ? styles.actionLogin : 
                            log.action === 'LOGOUT' ? styles.actionLogout : styles.actionBadge,
                            { width: 80 }
                          ]}>
                            <ThemedText style={styles.actionText}>{log.action}</ThemedText>
                          </View>
                          <ThemedText style={[styles.td, { width: 100 }]} numberOfLines={1}>{log.table}</ThemedText>
                          <ThemedText style={[styles.td, { width: 100 }]}>{log.recordId}</ThemedText>
                          <ThemedText style={[styles.td, { width: 120 }]} numberOfLines={1}>{log.performedBy}</ThemedText>
                          <ThemedText style={[styles.td, { flex: 1, minWidth: 200 }]} numberOfLines={2}>{log.description}</ThemedText>
                          <ThemedText style={[styles.td, { width: 180 }]} numberOfLines={1}>{log.timestamp}</ThemedText>
                        </View>
                      ))}
                      
                      {/* Pagination Controls */}
                      {hasMoreLogs && (
                        <View style={styles.paginationContainer}>
                          <Pressable 
                            onPress={() => setCurrentPage(Math.max(1, currentPage - 1))}
                            disabled={currentPage === 1}
                            style={({ pressed }) => [
                              styles.paginationButton,
                              { borderColor: palette.border },
                              currentPage === 1 && { opacity: 0.3 },
                              pressed && { opacity: 0.7 }
                            ]}
                          >
                            <ThemedText style={[styles.paginationButtonText, { color: palette.ink }]}>←</ThemedText>
                          </Pressable>

                          <View style={styles.paginationNumbers}>
                            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                              let pageNum;
                              if (totalPages <= 5) {
                                pageNum = i + 1;
                              } else if (currentPage <= 3) {
                                pageNum = i + 1;
                              } else if (currentPage >= totalPages - 2) {
                                pageNum = totalPages - 4 + i;
                              } else {
                                pageNum = currentPage - 2 + i;
                              }
                              
                              return (
                                <Pressable
                                  key={pageNum}
                                  onPress={() => setCurrentPage(pageNum)}
                                  style={({ pressed }) => [
                                    styles.paginationNumber,
                                    { borderColor: palette.border },
                                    currentPage === pageNum && { backgroundColor: palette.ink },
                                    pressed && { opacity: 0.7 }
                                  ]}
                                >
                                  <ThemedText style={[
                                    styles.paginationNumberText,
                                    { color: currentPage === pageNum ? palette.card : palette.ink }
                                  ]}>
                                    {pageNum}
                                  </ThemedText>
                                </Pressable>
                              );
                            })}
                            
                            {totalPages > 5 && currentPage < totalPages - 2 && (
                              <>
                                <ThemedText style={[styles.paginationDots, { color: palette.muted }]}>...</ThemedText>
                                <Pressable
                                  onPress={() => setCurrentPage(totalPages)}
                                  style={({ pressed }) => [
                                    styles.paginationNumber,
                                    { borderColor: palette.border },
                                    pressed && { opacity: 0.7 }
                                  ]}
                                >
                                  <ThemedText style={[styles.paginationNumberText, { color: palette.ink }]}>
                                    {totalPages}
                                  </ThemedText>
                                </Pressable>
                              </>
                            )}
                          </View>

                          <Pressable 
                            onPress={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                            disabled={currentPage === totalPages}
                            style={({ pressed }) => [
                              styles.paginationButton,
                              { borderColor: palette.border },
                              currentPage === totalPages && { opacity: 0.3 },
                              pressed && { opacity: 0.7 }
                            ]}
                          >
                            <ThemedText style={[styles.paginationButtonText, { color: palette.ink }]}>→</ThemedText>
                          </Pressable>
                        </View>
                      )}
                    </>
                  )}
                </View>
              </ScrollView>
            </View>
          </View>
        </ScrollView>
        </View>
      </ScrollView>

      {/* Delete Admin Modal */}
      <Modal
        visible={isDeleteModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => (isDeleting ? undefined : setIsDeleteModalVisible(false))}>
        <View style={[modalStyles.overlay, { backgroundColor: palette.overlay }]}>
          <Pressable
            style={modalStyles.overlayPress}
            onPress={() => {
              if (!isDeleting) setIsDeleteModalVisible(false);
            }}
          />
          <View style={[modalStyles.modal, { backgroundColor: palette.card, borderColor: palette.border }]}>
            <View style={modalStyles.modalHeader}>
              <ThemedText style={[modalStyles.modalTitle, { color: palette.ink }]}>Delete admin account?</ThemedText>
              <Pressable
                onPress={() => {
                  if (!isDeleting) setIsDeleteModalVisible(false);
                }}
                style={modalStyles.closeButton}
                disabled={isDeleting}>
                <ThemedText style={[modalStyles.closeButtonText, { color: palette.ink }]}>✕</ThemedText>
              </Pressable>
            </View>

            <View style={modalStyles.modalBody}>
              <ThemedText style={[modalStyles.modalText, { color: palette.muted }]}>
                This action cannot be undone.
              </ThemedText>
              <ThemedText style={[modalStyles.modalText, { color: palette.muted, marginTop: 6 }]}
                numberOfLines={2}>
                {(() => {
                  const target = users.find((u) => u.id === deleteTargetId);
                  return target?.name ? `Selected: ${target.name}` : 'Selected: (unknown)';
                })()}
              </ThemedText>
            </View>

            <View style={modalStyles.modalFooter}>
              <Pressable
                onPress={() => setIsDeleteModalVisible(false)}
                style={[modalStyles.modalBtn, modalStyles.modalBtnCancel, { borderColor: palette.border }]}
                disabled={isDeleting}>
                <ThemedText style={[modalStyles.modalBtnCancelText, { color: palette.ink }]}>Cancel</ThemedText>
              </Pressable>

              <Pressable
                onPress={confirmDeleteUser}
                style={[modalStyles.modalBtn, modalStyles.modalBtnDanger, isDeleting ? { opacity: 0.75 } : undefined]}
                disabled={isDeleting}>
                {isDeleting ? (
                  <ActivityIndicator color="#FFFFFF" size="small" />
                ) : (
                  <ThemedText style={modalStyles.modalBtnDangerText}>Delete</ThemedText>
                )}
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* Delete Teller Modal */}
      <Modal
        visible={isDeleteTellerModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => (isDeletingTeller ? undefined : setIsDeleteTellerModalVisible(false))}>
        <View style={[modalStyles.overlay, { backgroundColor: palette.overlay }]}> 
          <Pressable
            style={modalStyles.overlayPress}
            onPress={() => {
              if (!isDeletingTeller) setIsDeleteTellerModalVisible(false);
            }}
          />
          <View style={[modalStyles.modal, { backgroundColor: palette.card, borderColor: palette.border }]}> 
            <View style={modalStyles.modalHeader}>
              <ThemedText style={[modalStyles.modalTitle, { color: palette.ink }]}>Delete teller account?</ThemedText>
              <Pressable
                onPress={() => {
                  if (!isDeletingTeller) setIsDeleteTellerModalVisible(false);
                }}
                style={modalStyles.closeButton}
                disabled={isDeletingTeller}>
                <ThemedText style={[modalStyles.closeButtonText, { color: palette.ink }]}>✕</ThemedText>
              </Pressable>
            </View>

            <View style={modalStyles.modalBody}>
              <ThemedText style={[modalStyles.modalText, { color: palette.muted }]}>This action cannot be undone.</ThemedText>
              <ThemedText style={[modalStyles.modalText, { color: palette.muted, marginTop: 6 }]} numberOfLines={2}>
                {(() => {
                  const target = tellers.find((t) => t.id === deleteTellerTargetId);
                  return target?.name ? `Selected: ${target.name}` : 'Selected: (unknown)';
                })()}
              </ThemedText>
            </View>

            <View style={modalStyles.modalFooter}>
              <Pressable
                onPress={() => setIsDeleteTellerModalVisible(false)}
                style={[modalStyles.modalBtn, modalStyles.modalBtnCancel, { borderColor: palette.border }]}
                disabled={isDeletingTeller}>
                <ThemedText style={[modalStyles.modalBtnCancelText, { color: palette.ink }]}>Cancel</ThemedText>
              </Pressable>

              <Pressable
                onPress={confirmDeleteTeller}
                style={[modalStyles.modalBtn, modalStyles.modalBtnDanger, isDeletingTeller ? { opacity: 0.75 } : undefined]}
                disabled={isDeletingTeller}>
                {isDeletingTeller ? (
                  <ActivityIndicator color="#FFFFFF" size="small" />
                ) : (
                  <ThemedText style={modalStyles.modalBtnDangerText}>Delete</ThemedText>
                )}
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* Delete Service Modal */}
      <Modal
        visible={isDeleteServiceModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => (isDeletingService ? undefined : setIsDeleteServiceModalVisible(false))}>
        <View style={[modalStyles.overlay, { backgroundColor: palette.overlay }]}> 
          <Pressable
            style={modalStyles.overlayPress}
            onPress={() => {
              if (!isDeletingService) setIsDeleteServiceModalVisible(false);
            }}
          />
          <View style={[modalStyles.modal, { backgroundColor: palette.card, borderColor: palette.border }]}> 
            <View style={modalStyles.modalHeader}>
              <ThemedText style={[modalStyles.modalTitle, { color: palette.ink }]}>Delete service?</ThemedText>
              <Pressable
                onPress={() => {
                  if (!isDeletingService) setIsDeleteServiceModalVisible(false);
                }}
                style={modalStyles.closeButton}
                disabled={isDeletingService}>
                <ThemedText style={[modalStyles.closeButtonText, { color: palette.ink }]}>✕</ThemedText>
              </Pressable>
            </View>

            <View style={modalStyles.modalBody}>
              <ThemedText style={[modalStyles.modalText, { color: palette.muted }]}>This action cannot be undone.</ThemedText>
              <ThemedText style={[modalStyles.modalText, { color: palette.muted, marginTop: 6 }]} numberOfLines={2}>
                {(() => {
                  const target = services.find((s) => s.id === deleteServiceTargetId);
                  return target?.service_name ? `Selected: ${target.service_name}` : 'Selected: (unknown)';
                })()}
              </ThemedText>
            </View>

            <View style={modalStyles.modalFooter}>
              <Pressable
                onPress={() => setIsDeleteServiceModalVisible(false)}
                style={[modalStyles.modalBtn, modalStyles.modalBtnCancel, { borderColor: palette.border }]}
                disabled={isDeletingService}>
                <ThemedText style={[modalStyles.modalBtnCancelText, { color: palette.ink }]}>Cancel</ThemedText>
              </Pressable>

              <Pressable
                onPress={confirmDeleteService}
                style={[modalStyles.modalBtn, modalStyles.modalBtnDanger, isDeletingService ? { opacity: 0.75 } : undefined]}
                disabled={isDeletingService}>
                {isDeletingService ? (
                  <ActivityIndicator color="#FFFFFF" size="small" />
                ) : (
                  <ThemedText style={modalStyles.modalBtnDangerText}>Delete</ThemedText>
                )}
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* Edit Teller Modal */}
      <Modal
        visible={tellerEditModalVisible}
        transparent
        animationType="fade"
        onRequestClose={closeTellerEditModal}>
        <View style={[modalStyles.overlay, { backgroundColor: palette.overlay }]}>
          <Pressable style={modalStyles.overlayPress} onPress={closeTellerEditModal} />
          <View style={[modalStyles.modal, { backgroundColor: palette.card, borderColor: palette.border }]}>
            <View style={modalStyles.modalHeader}>
              <ThemedText style={[modalStyles.modalTitle, { color: palette.ink }]}>Edit Teller</ThemedText>
              <Pressable onPress={closeTellerEditModal} style={modalStyles.closeButton} disabled={savingTeller}>
                <ThemedText style={[modalStyles.closeButtonText, { color: palette.ink }]}>✕</ThemedText>
              </Pressable>
            </View>

            <View style={modalStyles.modalBody}>
              <View style={styles.modalForm}>
                <View style={styles.modalField}>
                  <ThemedText style={[styles.modalLabel, { color: palette.ink }]}>Teller Name</ThemedText>
                  <TextInput
                    value={editingTellerName}
                    onChangeText={setEditingTellerName}
                    style={[styles.modalInput, { borderColor: palette.border, color: palette.ink }]}
                    placeholder="e.g., TELLER 1"
                    placeholderTextColor={palette.muted}
                    editable={!savingTeller}
                  />
                </View>
              </View>
            </View>

            <View style={modalStyles.modalFooter}>
              <Pressable
                onPress={closeTellerEditModal}
                style={[modalStyles.modalBtn, modalStyles.modalBtnCancel, { borderColor: palette.border }]}
                disabled={savingTeller}>
                <ThemedText style={[modalStyles.modalBtnCancelText, { color: palette.ink }]}>Cancel</ThemedText>
              </Pressable>

              <Pressable
                onPress={saveTellerEdit}
                style={[modalStyles.modalBtn, modalStyles.modalBtnPrimary, savingTeller ? { opacity: 0.8 } : undefined]}
                disabled={savingTeller}>
                {savingTeller ? (
                  <ActivityIndicator color="#FFFFFF" size="small" />
                ) : (
                  <ThemedText style={modalStyles.modalBtnPrimaryText}>Save</ThemedText>
                )}
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* Edit Service Modal */}
      <Modal
        visible={serviceEditModalVisible}
        transparent
        animationType="fade"
        onRequestClose={closeServiceEditModal}>
        <View style={[modalStyles.overlay, { backgroundColor: palette.overlay }]}>
          <Pressable style={modalStyles.overlayPress} onPress={closeServiceEditModal} />
          <View style={[modalStyles.modal, { backgroundColor: palette.card, borderColor: palette.border }]}>
            <View style={modalStyles.modalHeader}>
              <ThemedText style={[modalStyles.modalTitle, { color: palette.ink }]}>Edit Service</ThemedText>
              <Pressable onPress={closeServiceEditModal} style={modalStyles.closeButton} disabled={savingService}>
                <ThemedText style={[modalStyles.closeButtonText, { color: palette.ink }]}>✕</ThemedText>
              </Pressable>
            </View>

            <View style={modalStyles.modalBody}>
              <View style={styles.modalForm}>
                <View style={styles.modalField}>
                  <ThemedText style={[styles.modalLabel, { color: palette.ink }]}>Service Name</ThemedText>
                  <TextInput
                    value={editingServiceName}
                    onChangeText={setEditingServiceName}
                    style={[styles.modalInput, { borderColor: palette.border, color: palette.ink }]}
                    placeholder="e.g., TELLER"
                    placeholderTextColor={palette.muted}
                    editable={!savingService}
                  />
                </View>

                <View style={styles.modalField}>
                  <ThemedText style={[styles.modalLabel, { color: palette.ink }]}>Short Name</ThemedText>
                  <TextInput
                    value={editingServiceShortName}
                    onChangeText={setEditingServiceShortName}
                    style={[styles.modalInput, { borderColor: palette.border, color: palette.ink }]}
                    placeholder="e.g., Teller"
                    placeholderTextColor={palette.muted}
                    editable={!savingService}
                  />
                </View>

                <View style={styles.modalField}>
                  <ThemedText style={[styles.modalLabel, { color: palette.ink }]}>Req (Reg)</ThemedText>
                  <TextInput
                    value={editingServiceReg}
                    onChangeText={setEditingServiceReg}
                    style={[styles.modalInput, { borderColor: palette.border, color: palette.ink }]}
                    placeholder="e.g., T"
                    placeholderTextColor={palette.muted}
                    editable={!savingService}
                  />
                </View>

                <View style={styles.modalField}>
                  <ThemedText style={[styles.modalLabel, { color: palette.ink }]}>Prio</ThemedText>
                  <TextInput
                    value={editingServicePrio}
                    onChangeText={setEditingServicePrio}
                    style={[styles.modalInput, { borderColor: palette.border, color: palette.ink }]}
                    placeholder="e.g., RPTEL"
                    placeholderTextColor={palette.muted}
                    editable={!savingService}
                  />
                </View>
              </View>
            </View>

            <View style={modalStyles.modalFooter}>
              <Pressable
                onPress={closeServiceEditModal}
                style={[modalStyles.modalBtn, modalStyles.modalBtnCancel, { borderColor: palette.border }]}
                disabled={savingService}>
                <ThemedText style={[modalStyles.modalBtnCancelText, { color: palette.ink }]}>Cancel</ThemedText>
              </Pressable>

              <Pressable
                onPress={saveServiceEdit}
                style={[modalStyles.modalBtn, modalStyles.modalBtnPrimary, savingService ? { opacity: 0.8 } : undefined]}
                disabled={savingService}>
                {savingService ? (
                  <ActivityIndicator color="#FFFFFF" size="small" />
                ) : (
                  <ThemedText style={modalStyles.modalBtnPrimaryText}>Save</ThemedText>
                )}
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* Dialog Modal */}
      <Modal
        visible={dialog.visible}
        transparent
        animationType="fade"
        onRequestClose={() => setDialog({ visible: false, title: '', message: '' })}>
        <View style={[modalStyles.overlay, { backgroundColor: palette.overlay }]}>
          <Pressable
            style={modalStyles.overlayPress}
            onPress={() => setDialog({ visible: false, title: '', message: '' })}
          />
          <View style={[modalStyles.modal, { backgroundColor: palette.card, borderColor: palette.border }]}>
            <View style={modalStyles.modalHeader}>
              <ThemedText style={[modalStyles.modalTitle, { color: palette.ink }]}>{dialog.title}</ThemedText>
              <Pressable
                onPress={() => setDialog({ visible: false, title: '', message: '' })}
                style={modalStyles.closeButton}>
                <ThemedText style={[modalStyles.closeButtonText, { color: palette.ink }]}>✕</ThemedText>
              </Pressable>
            </View>
            <View style={modalStyles.modalBody}>
              <ThemedText style={[modalStyles.modalText, { color: palette.muted }]}>{dialog.message}</ThemedText>
            </View>
            <View style={modalStyles.modalFooter}>
              <Pressable
                onPress={() => setDialog({ visible: false, title: '', message: '' })}
                style={[modalStyles.modalBtn, modalStyles.modalBtnPrimary]}>
                <ThemedText style={modalStyles.modalBtnPrimaryText}>OK</ThemedText>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* Create Admin Modal */}
      <CreateAdminModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onSuccess={handleModalSuccess}
      />

      {/* Create Teller Modal */}
      <CreateTellerModal
        visible={tellerModalVisible}
        onClose={() => setTellerModalVisible(false)}
        onSuccess={handleTellerModalSuccess}
      />

      {/* Create Services Modal */}
      <CreateServicesModal
        visible={servicesModalVisible}
        onClose={() => setServicesModalVisible(false)}
        onSuccess={handleServicesModalSuccess}
      />
    </ThemedView>
  );
}

