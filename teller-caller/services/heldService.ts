// Held Service for Teller Caller App
import { getAPIEndpoints, apiRequest } from '../config/api';

export interface HeldServiceRecord {
  id: number;
  serving_id: number;
  held_by: string;
  service_name: string;
  service_ticket: string;
  serve_at: string;
  waiting_time?: string;
  status: string;
  helder_by_id?: number;
}

class HeldService {
  // Get all held services (optionally filtered by teller ID)
  async getAllHeld(tellerId?: number): Promise<HeldServiceRecord[]> {
    try {
      const endpoints = await getAPIEndpoints();
      let url = endpoints.HELD;
      
      // Add query parameter if tellerId is provided
      if (tellerId) {
        url += `?helder_by_id=${tellerId}`;
      }
      
      const data = await apiRequest(url);
      return data;
    } catch (error) {
      console.error('Error fetching held services:', error);
      throw error;
    }
  }

  // Create new held service record
  async createHeld(heldData: {
    serving_id: number;
    held_by: string;
    service_name: string;
    service_ticket: string;
    waiting_time?: string;
    helder_by_id?: number;
  }): Promise<HeldServiceRecord> {
    try {
      const endpoints = await getAPIEndpoints();
      const data = await apiRequest(endpoints.HELD, {
        method: 'POST',
        body: JSON.stringify(heldData),
      });
      return data;
    } catch (error) {
      console.error('Error creating held service record:', error);
      throw error;
    }
  }

  // Delete held service record
  async deleteHeld(id: number): Promise<void> {
    try {
      const endpoints = await getAPIEndpoints();
      await apiRequest(`${endpoints.HELD}/${id}`, {
        method: 'DELETE',
      });
    } catch (error) {
      console.error('Error deleting held service record:', error);
      throw error;
    }
  }
}

export const heldService = new HeldService();
