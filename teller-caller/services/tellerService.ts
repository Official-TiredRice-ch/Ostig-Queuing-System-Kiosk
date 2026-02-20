// Teller Service for Teller Caller App
import { getAPIEndpoints, apiRequest } from '../config/api';

export interface TellerAccount {
  id: number;
  teller_name: string;
  teller_username: string;
  is_active: string;
  created_at: string;
}

class TellerService {
  // Get all tellers
  async getAllTellers(): Promise<TellerAccount[]> {
    try {
      const endpoints = await getAPIEndpoints();
      const data = await apiRequest(endpoints.TELLER_ACCOUNTS);
      return data;
    } catch (error) {
      console.error('Error fetching tellers:', error);
      throw error;
    }
  }

  // Get active tellers only
  async getActiveTellers(): Promise<TellerAccount[]> {
    try {
      const allTellers = await this.getAllTellers();
      return allTellers.filter(teller => teller.is_active === 'Active');
    } catch (error) {
      console.error('Error fetching active tellers:', error);
      throw error;
    }
  }
}

export const tellerService = new TellerService();
