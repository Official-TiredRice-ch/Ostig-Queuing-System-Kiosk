// Serving Service for Teller Caller App
import { getAPIEndpoints, apiRequest } from '../config/api';

export interface ServingRecord {
  id: number;
  service_id?: number;
  service_by: string;
  service_type: string;
  service_ticket: string;
  created_at: string;
  status: 'serving' | 'completed';
  duration?: number;
  is_calling?: string; // 'call' | 'called' | null
}

class ServingService {
  // Get all serving records
  async getAllServing(): Promise<ServingRecord[]> {
    try {
      const endpoints = await getAPIEndpoints();
      const data = await apiRequest(endpoints.SERVING);
      return data;
    } catch (error) {
      console.error('Error fetching serving records:', error);
      throw error;
    }
  }

  // Get current serving records (status = 'serving')
  async getCurrentServing(): Promise<ServingRecord[]> {
    try {
      const endpoints = await getAPIEndpoints();
      const data = await apiRequest(`${endpoints.SERVING}/current`);
      return data;
    } catch (error) {
      console.error('Error fetching current serving:', error);
      throw error;
    }
  }

  // Create new serving record
  async createServing(servingData: {
    service_id?: number;
    service_by: string;
    service_type: string;
    service_ticket: string;
  }): Promise<ServingRecord> {
    try {
      const endpoints = await getAPIEndpoints();
      const data = await apiRequest(endpoints.SERVING, {
        method: 'POST',
        body: JSON.stringify(servingData),
      });
      return data;
    } catch (error) {
      console.error('Error creating serving record:', error);
      throw error;
    }
  }

  // Update serving record (complete service)
  async completeServing(id: number, duration?: number, callCount?: number): Promise<void> {
    try {
      const callRecValue = (callCount !== undefined ? callCount : 0).toString();
      // console.log('✅ Completing serving:', { id, duration, callCount, call_rec: callRecValue });
      
      const endpoints = await getAPIEndpoints();
      await apiRequest(`${endpoints.SERVING}/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ 
          status: 'completed',
          duration,
          call_rec: callRecValue
        }),
      });
      
      // console.log('✅ Serving completed successfully');
    } catch (error) {
      console.error('Error completing serving record:', error);
      throw error;
    }
  }

  // Update call record count
  async updateCallRecord(id: number, callCount: number): Promise<void> {
    try {
      const endpoints = await getAPIEndpoints();
      await apiRequest(`${endpoints.SERVING}/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ 
          call_rec: callCount.toString()
        }),
      });
    } catch (error) {
      console.error('Error updating call record:', error);
      throw error;
    }
  }

  // Update is_calling status (for TTS announcements)
  async updateIsCalling(id: number, isCalling: 'call' | 'called' | null): Promise<void> {
    try {
      const endpoints = await getAPIEndpoints();
      await apiRequest(`${endpoints.SERVING}/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ 
          is_calling: isCalling
        }),
      });
      console.log(`✅ Updated is_calling to: ${isCalling}`);
    } catch (error) {
      console.error('Error updating is_calling:', error);
      throw error;
    }
  }

  // Cancel serving record
  async cancelServing(id: number, duration?: number, callCount?: number): Promise<void> {
    try {
      const callRecValue = (callCount !== undefined ? callCount : 0).toString();
      console.log('🚫 Cancelling serving:', { id, duration, callCount, call_rec: callRecValue });
      
      const endpoints = await getAPIEndpoints();
      await apiRequest(`${endpoints.SERVING}/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ 
          status: 'cancelled',
          duration,
          call_rec: callRecValue
        }),
      });
      
      console.log('✅ Serving cancelled successfully');
    } catch (error) {
      console.error('Error cancelling serving record:', error);
      throw error;
    }
  }

  // Update serving status
  async updateServingStatus(id: number, status: string): Promise<void> {
    try {
      const endpoints = await getAPIEndpoints();
      await apiRequest(`${endpoints.SERVING}/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ status }),
      });
    } catch (error) {
      console.error('Error updating serving status:', error);
      throw error;
    }
  }

  // Delete serving record
  async deleteServing(id: number): Promise<void> {
    try {
      const endpoints = await getAPIEndpoints();
      await apiRequest(`${endpoints.SERVING}/${id}`, {
        method: 'DELETE',
      });
    } catch (error) {
      console.error('Error deleting serving record:', error);
      throw error;
    }
  }

  // Get serving statistics
  async getServingStats(): Promise<{
    total: number;
    currently_serving: number;
    completed: number;
    avg_duration: number;
  }> {
    try {
      const endpoints = await getAPIEndpoints();
      const data = await apiRequest(`${endpoints.SERVING}/stats`);
      return data;
    } catch (error) {
      console.error('Error fetching serving stats:', error);
      throw error;
    }
  }
}

export const servingService = new ServingService();