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
  is_calling?: string; // 'call' | 'called' | null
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
          is_calling: serving.is_calling, // Include is_calling field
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

  // Mark ticket as announced (update is_calling from 'call' to 'called')
  async markAsAnnounced(servingId: number): Promise<void> {
    try {
      const baseUrl = await getBaseURL();
      
      // First check current status to avoid unnecessary updates
      const currentResponse = await fetch(`${baseUrl}${API_ENDPOINTS.SERVING}/current`);
      if (currentResponse.ok) {
        const data = await currentResponse.json();
        const serving = data.find((s: any) => s.id === servingId);
        
        // Only update if currently 'call', not if already 'called'
        if (serving && serving.is_calling === 'call') {
          const response = await fetch(`${baseUrl}${API_ENDPOINTS.SERVING}/${servingId}`, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              is_calling: 'called',
            }),
          });
          
          if (!response.ok) {
            throw new Error('Failed to mark ticket as announced');
          }
          
          console.log('✅ Ticket marked as announced:', servingId);
        } else {
          console.log('⏭️ Skipping mark as announced (already called or not found):', servingId);
        }
      }
    } catch (error) {
      console.error('Error marking ticket as announced:', error);
    }
  }

  // Get serving history (last N tickets that were served)
  async getServingHistory(limit: number = 2): Promise<QueueTicket[]> {
    try {
      const baseUrl = await getBaseURL();
      const response = await fetch(`${baseUrl}${API_ENDPOINTS.SERVING}/current`);
      if (!response.ok) {
        throw new Error('Failed to fetch serving history');
      }
      const data = await response.json();
      
      // Skip the first one (current serving) and get the next 'limit' items
      const history = data.slice(1, limit + 1).map((serving: any) => ({
        id: serving.id,
        service_type: serving.service_type,
        service_ticket: serving.service_ticket,
        service_by: serving.service_by,
        status: serving.status,
        created_at: serving.created_at,
        is_calling: serving.is_calling,
      }));
      
      return history;
    } catch (error) {
      console.error('Error fetching serving history:', error);
      return [];
    }
  }
}

export default new QueueService();
