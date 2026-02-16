// Queue Service for Teller Caller App
import { getAPIEndpoints, apiRequest } from '../config/api';

export interface QueueItem {
  id: number;
  customer_name: string;
  service_type: string;
  priority: 'regular' | 'priority';
  status: 'waiting' | 'serving' | 'completed';
  created_at: string;
  served_at?: string;
  service_number?: string;
  phone_number?: string;
}

export interface ServiceQueueStats {
  service_type: string;
  total: number;
  regular_waiting: number;
  priority_waiting: number;
  last_served_number?: string;
  last_served_time?: string;
}

export interface ServiceData {
  name: string;
  last: string;
  regCount: number;
  priCount: number;
}

class QueueService {
  // Get all queue items
  async getAllQueue(): Promise<QueueItem[]> {
    try {
      const endpoints = await getAPIEndpoints();
      const data = await apiRequest(endpoints.QUEUE);
      return data;
    } catch (error) {
      console.error('Error fetching queue:', error);
      throw error;
    }
  }

  // Get queue statistics by service type
  async getQueueStatsByService(): Promise<ServiceQueueStats[]> {
    try {
      const endpoints = await getAPIEndpoints();
      const data = await apiRequest(endpoints.QUEUE_STATS_BY_SERVICE);
      return data;
    } catch (error) {
      console.error('Error fetching queue stats by service:', error);
      throw error;
    }
  }

  // Transform queue stats to service data format
  async getServicesData(): Promise<ServiceData[]> {
    try {
      const stats = await this.getQueueStatsByService();
      
      return stats.map(stat => ({
        name: stat.service_type,
        last: stat.last_served_number || 'None',
        regCount: stat.regular_waiting,
        priCount: stat.priority_waiting,
      }));
    } catch (error) {
      console.error('Error transforming services data:', error);
      // Return empty array on error to prevent app crash
      return [];
    }
  }

  // Add customer to queue
  async addToQueue(customerData: {
    customer_name: string;
    service_type: string;
    service_number?: string;
    priority?: 'regular' | 'priority';
    phone_number?: string;
  }): Promise<QueueItem> {
    try {
      const endpoints = await getAPIEndpoints();
      const data = await apiRequest(endpoints.QUEUE, {
        method: 'POST',
        body: JSON.stringify(customerData),
      });
      return data;
    } catch (error) {
      console.error('Error adding to queue:', error);
      throw error;
    }
  }

  // Update queue item status
  async updateQueueStatus(id: number, status: 'waiting' | 'serving' | 'completed'): Promise<void> {
    try {
      const endpoints = await getAPIEndpoints();
      await apiRequest(`${endpoints.QUEUE}/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ status }),
      });
    } catch (error) {
      console.error('Error updating queue status:', error);
      throw error;
    }
  }

  // Call next customer (regular priority)
  async callNextRegular(serviceType: string): Promise<QueueItem | null> {
    try {
      const queue = await this.getAllQueue();
      const nextCustomer = queue.find(
        item => item.service_type === serviceType && 
                item.priority === 'regular' && 
                item.status === 'waiting'
      );

      if (nextCustomer) {
        await this.updateQueueStatus(nextCustomer.id, 'serving');
        return { ...nextCustomer, status: 'serving' };
      }
      
      return null;
    } catch (error) {
      console.error('Error calling next regular customer:', error);
      throw error;
    }
  }

  // Call next customer (priority)
  async callNextPriority(serviceType: string): Promise<QueueItem | null> {
    try {
      const queue = await this.getAllQueue();
      const nextCustomer = queue.find(
        item => item.service_type === serviceType && 
                item.priority === 'priority' && 
                item.status === 'waiting'
      );

      if (nextCustomer) {
        await this.updateQueueStatus(nextCustomer.id, 'serving');
        return { ...nextCustomer, status: 'serving' };
      }
      
      return null;
    } catch (error) {
      console.error('Error calling next priority customer:', error);
      throw error;
    }
  }
}

export const queueService = new QueueService();