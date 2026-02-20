// Forward Service for Teller Caller App
import { getAPIEndpoints, apiRequest } from '../config/api';

export interface ForwardServiceRecord {
  id: number;
  forward_by: string;
  service_id?: number;
  service_ticket: string;
  service_type: string;
  message: string;
  group_by: string;
  waiting_time?: string;
  forwarded_at: string;
}

class ForwardService {
  // Get all forwarded services (optionally filtered by group_by)
  async getAllForward(groupBy?: string): Promise<ForwardServiceRecord[]> {
    try {
      const endpoints = await getAPIEndpoints();
      const url = groupBy 
        ? `${endpoints.FORWARD}?group_by=${encodeURIComponent(groupBy)}`
        : endpoints.FORWARD;
      const data = await apiRequest(url);
      return data;
    } catch (error) {
      console.error('Error fetching forwarded services:', error);
      throw error;
    }
  }

  // Create new forward service record
  async createForward(forwardData: {
    forward_by: string;
    service_id?: number;
    service_ticket: string;
    service_type: string;
    message: string;
    group_by: string;
    waiting_time?: string;
  }): Promise<ForwardServiceRecord> {
    try {
      const endpoints = await getAPIEndpoints();
      const data = await apiRequest(endpoints.FORWARD, {
        method: 'POST',
        body: JSON.stringify(forwardData),
      });
      return data;
    } catch (error) {
      console.error('Error creating forward service record:', error);
      throw error;
    }
  }

  // Delete forward service record
  async deleteForward(id: number): Promise<void> {
    try {
      const endpoints = await getAPIEndpoints();
      await apiRequest(`${endpoints.FORWARD}/${id}`, {
        method: 'DELETE',
      });
    } catch (error) {
      console.error('Error deleting forward service record:', error);
      throw error;
    }
  }
}

export const forwardService = new ForwardService();
