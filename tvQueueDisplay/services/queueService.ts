import { API_CONFIG, API_ENDPOINTS, getBaseURL } from '../config/api';

export interface QueueTicket {
  id: number;
  customer_name?: string;
  service_type: string;
  service_number?: string;
  service_ticket?: string;
  phone_number?: string;
  priority?: string;
  status: string;
  created_at: string;
  served_at?: string;
  teller_name?: string;
  service_by?: string;
  counter_number?: string;
  service_name?: string;
}

class QueueService {
  async getCurrentServing(): Promise<QueueTicket | null> {
    try {
      const baseUrl = await getBaseURL();
      const response = await fetch(`${baseUrl}${API_ENDPOINTS.SERVING}/current`);
      if (!response.ok) {
        throw new Error('Failed to fetch serving ticket');
      }
      const data = await response.json();
      // Get the latest one (first in array since it's ordered by created_at DESC)
      if (data.length > 0) {
        const serving = data[0];
        // Map serving table fields to our interface
        return {
          id: serving.id,
          service_type: serving.service_type,
          service_ticket: serving.service_ticket,
          service_by: serving.service_by,
          status: serving.status,
          created_at: serving.created_at,
        };
      }
      return null;
    } catch (error) {
      console.error('Error fetching current serving:', error);
      return null;
    }
  }

  async getWaitingQueue(): Promise<QueueTicket[]> {
    try {
      const baseUrl = await getBaseURL();
      const response = await fetch(`${baseUrl}${API_ENDPOINTS.WAITING}`);
      if (!response.ok) {
        throw new Error('Failed to fetch waiting queue');
      }
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error fetching waiting queue:', error);
      return [];
    }
  }

  async getAllQueue(): Promise<QueueTicket[]> {
    try {
      const baseUrl = await getBaseURL();
      const response = await fetch(`${baseUrl}${API_ENDPOINTS.QUEUE}`);
      if (!response.ok) {
        throw new Error('Failed to fetch queue');
      }
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error fetching queue:', error);
      return [];
    }
  }
}

export default new QueueService();
