// History Service for Teller Caller App
import { getAPIEndpoints, apiRequest } from '../config/api';

export interface HistoryRecord {
  id: number;
  service_id?: number;
  service_by: string;
  service_type: string;
  service_ticket: string;
  created_at: string;
  status: 'completed' | 'cancelled' | 'forwarded';
  duration?: number;
  call_rec?: string;
}

class HistoryService {
  // Get history records (optionally filtered by teller name)
  async getHistory(serviceBy?: string): Promise<HistoryRecord[]> {
    try {
      const endpoints = await getAPIEndpoints();
      const url = serviceBy 
        ? `${endpoints.HISTORY}?service_by=${encodeURIComponent(serviceBy)}`
        : endpoints.HISTORY;
      const data = await apiRequest(url);
      return data;
    } catch (error) {
      console.error('Error fetching history:', error);
      throw error;
    }
  }
}

export const historyService = new HistoryService();
