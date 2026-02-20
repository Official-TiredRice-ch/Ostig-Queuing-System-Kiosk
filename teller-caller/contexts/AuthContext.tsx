import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';

interface TellerData {
  id: number;
  name: string;
  username: string;
  is_active: string;
}

interface AuthContextType {
  isAuthenticated: boolean;
  teller: TellerData | null;
  loading: boolean;
  login: (tellerData: TellerData) => Promise<void>;
  logout: () => Promise<void>;
  checkAuthStatus: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: React.ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [teller, setTeller] = useState<TellerData | null>(null);
  const [loading, setLoading] = useState(true);

  const checkAuthStatus = async () => {
    try {
      // Don't check for saved tokens - always require fresh login
      setIsAuthenticated(false);
      setTeller(null);
    } catch (error) {
      console.error('Error checking auth status:', error);
      setIsAuthenticated(false);
      setTeller(null);
    } finally {
      setLoading(false);
    }
  };

  const login = async (tellerData: TellerData) => {
    try {
      // Don't save to AsyncStorage - session only lasts while app is open
      setTeller(tellerData);
      setIsAuthenticated(true);
    } catch (error) {
      console.error('Error during login:', error);
      throw error;
    }
  };

  const logout = async () => {
    try {
      // Clear any existing storage (just in case)
      await AsyncStorage.multiRemove([
        'userToken',
        'userId',
        'username',
        'tellerName',
        'tellerData',
        'loginTime',
      ]);

      setTeller(null);
      setIsAuthenticated(false);
      router.replace('/login');
    } catch (error) {
      console.error('Error during logout:', error);
      // Still navigate to login even if clearing storage fails
      setTeller(null);
      setIsAuthenticated(false);
      router.replace('/login');
    }
  };

  useEffect(() => {
    checkAuthStatus();
  }, []);

  const value: AuthContextType = {
    isAuthenticated,
    teller,
    loading,
    login,
    logout,
    checkAuthStatus,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};