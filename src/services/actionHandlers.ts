import { apiClient } from '@/lib/api';
import { actionService, type ActionData, type TicketData, type ScheduleData, type AppointmentData } from './actionService';

export interface ActionResult {
  success: boolean;
  message: string;
  data?: any;
  error?: string;
}

class ActionHandlers {
  // Handle ticket creation
  async createTicket(ticketData: TicketData, userId: string): Promise<ActionResult> {
    try {
      const response = await apiClient.createTicket({
        title: ticketData.title,
        description: ticketData.description,
        priority: ticketData.priority,
        category: ticketData.category,
      });

      if (response.success) {
        return {
          success: true,
          message: `✅ Support ticket created successfully!\n\n**Ticket ID:** ${response.data?.id || 'N/A'}\n**Title:** ${ticketData.title}\n**Priority:** ${ticketData.priority}\n**Status:** Open\n\nYou can track your ticket status in the support section.`,
          data: response.data,
        };
      } else {
        return {
          success: false,
          message: '❌ Failed to create support ticket. Please try again or contact support directly.',
          error: response.message,
        };
      }
    } catch (error) {
      console.error('Error creating ticket:', error);
      return {
        success: false,
        message: '❌ An error occurred while creating your ticket. Please try again later.',
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  // Handle schedule creation
  async createSchedule(scheduleData: ScheduleData, userId: string): Promise<ActionResult> {
    try {
      // For now, we'll simulate schedule creation
      // In a real implementation, you'd call your schedule API
      const scheduleId = `schedule_${Date.now()}`;
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000));

      return {
        success: true,
        message: `✅ Event scheduled successfully!\n\n**Event ID:** ${scheduleId}\n**Title:** ${scheduleData.title}\n**Date:** ${scheduleData.date}\n**Time:** ${scheduleData.time}\n**Duration:** ${scheduleData.duration || 60} minutes\n**Type:** ${scheduleData.type}\n\nYou can view your schedule in the calendar section.`,
        data: {
          id: scheduleId,
          ...scheduleData,
          userId,
          createdAt: new Date().toISOString(),
        },
      };
    } catch (error) {
      console.error('Error creating schedule:', error);
      return {
        success: false,
        message: '❌ An error occurred while scheduling your event. Please try again later.',
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  // Handle appointment booking
  async bookAppointment(appointmentData: AppointmentData, userId: string): Promise<ActionResult> {
    try {
      // For now, we'll simulate appointment booking
      // In a real implementation, you'd call your appointment API
      const appointmentId = `appointment_${Date.now()}`;
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000));

      return {
        success: true,
        message: `✅ Appointment booked successfully!\n\n**Appointment ID:** ${appointmentId}\n**Title:** ${appointmentData.title}\n**With:** ${appointmentData.with}\n**Date:** ${appointmentData.date}\n**Time:** ${appointmentData.time}\n**Duration:** ${appointmentData.duration || 30} minutes\n**Type:** ${appointmentData.type}\n\nYou'll receive a confirmation email shortly.`,
        data: {
          id: appointmentId,
          ...appointmentData,
          userId,
          status: 'confirmed',
          createdAt: new Date().toISOString(),
        },
      };
    } catch (error) {
      console.error('Error booking appointment:', error);
      return {
        success: false,
        message: '❌ An error occurred while booking your appointment. Please try again later.',
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  // Handle profile updates
  async updateProfile(updates: Record<string, any>, userId: string): Promise<ActionResult> {
    try {
      // For now, we'll simulate profile update
      // In a real implementation, you'd call your profile API
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000));

      const updatedFields = Object.keys(updates).join(', ');

      return {
        success: true,
        message: `✅ Profile updated successfully!\n\n**Updated fields:** ${updatedFields}\n\nYour changes have been saved and will be reflected immediately.`,
        data: {
          userId,
          updates,
          updatedAt: new Date().toISOString(),
        },
      };
    } catch (error) {
      console.error('Error updating profile:', error);
      return {
        success: false,
        message: '❌ An error occurred while updating your profile. Please try again later.',
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  // Main action handler that routes to appropriate handler
  async handleAction(action: ActionData, userId: string): Promise<ActionResult> {
    switch (action.type) {
      case 'create_ticket':
        return this.createTicket(action.extractedData as TicketData, userId);
      
      case 'schedule_event':
        return this.createSchedule(action.extractedData as ScheduleData, userId);
      
      case 'book_appointment':
        return this.bookAppointment(action.extractedData as AppointmentData, userId);
      
      case 'update_profile':
        return this.updateProfile(action.extractedData.updates, userId);
      
      default:
        return {
          success: false,
          message: '❌ Unknown action type. Please try again.',
          error: 'Unknown action type',
        };
    }
  }

  // Validate action data before processing
  validateActionData(action: ActionData): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    switch (action.type) {
      case 'create_ticket':
        const ticketData = action.extractedData as TicketData;
        if (!ticketData.title || ticketData.title.trim().length === 0) {
          errors.push('Ticket title is required');
        }
        if (!ticketData.description || ticketData.description.trim().length === 0) {
          errors.push('Ticket description is required');
        }
        break;

      case 'schedule_event':
        const scheduleData = action.extractedData as ScheduleData;
        if (!scheduleData.title || scheduleData.title.trim().length === 0) {
          errors.push('Event title is required');
        }
        if (!scheduleData.date) {
          errors.push('Event date is required');
        }
        if (!scheduleData.time) {
          errors.push('Event time is required');
        }
        break;

      case 'book_appointment':
        const appointmentData = action.extractedData as AppointmentData;
        if (!appointmentData.title || appointmentData.title.trim().length === 0) {
          errors.push('Appointment title is required');
        }
        if (!appointmentData.date) {
          errors.push('Appointment date is required');
        }
        if (!appointmentData.time) {
          errors.push('Appointment time is required');
        }
        if (!appointmentData.with || appointmentData.with.trim().length === 0) {
          errors.push('Appointment with whom is required');
        }
        break;

      case 'update_profile':
        const updates = action.extractedData.updates;
        if (!updates || Object.keys(updates).length === 0) {
          errors.push('Profile updates are required');
        }
        break;
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }
}

export const actionHandlers = new ActionHandlers();
