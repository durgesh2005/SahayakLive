export interface ActionData {
  type: 'create_ticket' | 'schedule_event' | 'update_profile' | 'book_appointment' | 'none';
  confidence: number;
  extractedData: Record<string, any>;
  confirmationMessage: string;
  requiresConfirmation: boolean;
}

export interface TicketData {
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  category?: string;
}

export interface ScheduleData {
  title: string;
  description?: string;
  date: string;
  time: string;
  duration?: number; // in minutes
  type: 'meeting' | 'appointment' | 'study_session' | 'office_hours';
}

export interface AppointmentData {
  title: string;
  description?: string;
  date: string;
  time: string;
  duration?: number;
  with: string; // advisor, professor, etc.
  type: 'academic' | 'administrative' | 'support';
}

class ActionService {
  // Detect if the message contains action requests
  detectAction(message: string): ActionData {
    const lowerMessage = message.toLowerCase();
    
    // First check if this is an academic/student-related request
    if (!this.isAcademicRelatedRequest(lowerMessage)) {
      return {
        type: 'none',
        confidence: 0,
        extractedData: {},
        confirmationMessage: '',
        requiresConfirmation: false,
      };
    }
    
    // Ticket creation detection
    if (this.isTicketRequest(lowerMessage)) {
      return this.extractTicketData(message);
    }
    
    // Schedule/event creation detection
    if (this.isScheduleRequest(lowerMessage)) {
      return this.extractScheduleData(message);
    }
    
    // Appointment booking detection
    if (this.isAppointmentRequest(lowerMessage)) {
      return this.extractAppointmentData(message);
    }
    
    // Profile update detection
    if (this.isProfileUpdateRequest(lowerMessage)) {
      return this.extractProfileUpdateData(message);
    }
    
    return {
      type: 'none',
      confidence: 0,
      extractedData: {},
      confirmationMessage: '',
      requiresConfirmation: false,
    };
  }

  // Check if the request is academic/student-related
  private isAcademicRelatedRequest(message: string): boolean {
    const academicKeywords = [
      // Academic terms
      'course', 'class', 'assignment', 'homework', 'exam', 'test', 'grade', 'gpa',
      'study', 'academic', 'education', 'student', 'university', 'college', 'school',
      'professor', 'instructor', 'advisor', 'counselor', 'tutor', 'mentor',
      'degree', 'major', 'minor', 'credits', 'semester', 'quarter', 'term',
      'syllabus', 'curriculum', 'program', 'department', 'faculty',
      
      // Campus resources
      'library', 'campus', 'dormitory', 'cafeteria', 'gym', 'lab', 'computer lab',
      'bookstore', 'parking', 'transportation', 'shuttle', 'bus',
      
      // Administrative
      'registration', 'enrollment', 'admission', 'application', 'transcript',
      'diploma', 'graduation', 'financial aid', 'scholarship', 'tuition',
      'fee', 'payment', 'billing', 'account', 'portal', 'lms',
      
      // Support services
      'support', 'help', 'assistance', 'guidance', 'advice', 'counseling',
      'ticket', 'issue', 'problem', 'complaint', 'request',
      
      // Scheduling
      'schedule', 'appointment', 'meeting', 'office hours', 'consultation',
      'calendar', 'availability', 'book', 'reserve',
      
      // Career and planning
      'career', 'job', 'internship', 'resume', 'interview', 'placement',
      'planning', 'goal', 'objective', 'future', 'pathway'
    ];
    
    const nonAcademicKeywords = [
      // Personal/medical
      'medical', 'health', 'doctor', 'medicine', 'sick', 'illness', 'therapy',
      'mental health', 'depression', 'anxiety', 'counseling',
      
      // Legal
      'legal', 'lawyer', 'attorney', 'court', 'lawsuit', 'legal advice',
      
      // Financial (non-educational)
      'investment', 'stock', 'trading', 'cryptocurrency', 'bitcoin',
      'insurance', 'mortgage', 'loan', 'credit card', 'banking',
      
      // Entertainment
      'movie', 'music', 'game', 'sports', 'entertainment', 'celebrity',
      'gossip', 'news', 'politics', 'election', 'government',
      
      // Technical (non-academic)
      'programming help', 'code review', 'software development',
      'website', 'app development', 'tech support',
      
      // Personal relationships
      'relationship', 'dating', 'marriage', 'family', 'personal advice',
      'social', 'friendship', 'romance'
    ];
    
    // Check for non-academic keywords first
    const hasNonAcademic = nonAcademicKeywords.some(keyword => message.includes(keyword));
    if (hasNonAcademic) {
      return false;
    }
    
    // Check for academic keywords
    const hasAcademic = academicKeywords.some(keyword => message.includes(keyword));
    return hasAcademic;
  }

  private isTicketRequest(message: string): boolean {
    const ticketKeywords = [
      'create ticket', 'create a ticket', 'make ticket', 'submit ticket',
      'report issue', 'report problem', 'file complaint', 'support request',
      'technical issue', 'bug report', 'help request', 'need help',
      'problem with', 'issue with', 'not working', 'broken'
    ];
    
    return ticketKeywords.some(keyword => message.includes(keyword));
  }

  private isScheduleRequest(message: string): boolean {
    const scheduleKeywords = [
      'schedule', 'book', 'arrange', 'plan', 'set up',
      'meeting', 'appointment', 'session', 'event',
      'office hours', 'study session', 'group meeting',
      'calendar', 'availability', 'when can we meet'
    ];
    
    return scheduleKeywords.some(keyword => message.includes(keyword));
  }

  private isAppointmentRequest(message: string): boolean {
    const appointmentKeywords = [
      'book appointment', 'schedule appointment', 'meet with',
      'see advisor', 'talk to professor', 'consultation',
      'office hours', 'one on one', 'private meeting'
    ];
    
    return appointmentKeywords.some(keyword => message.includes(keyword));
  }

  private isProfileUpdateRequest(message: string): boolean {
    const profileKeywords = [
      'update profile', 'change profile', 'edit information',
      'update contact', 'change email', 'update phone',
      'modify details', 'edit personal info'
    ];
    
    return profileKeywords.some(keyword => message.includes(keyword));
  }

  private extractTicketData(message: string): ActionData {
    // Extract ticket information using simple parsing
    const title = this.extractTitle(message) || 'Support Request';
    const description = this.extractDescription(message) || message;
    const priority = this.extractPriority(message);
    const category = this.extractCategory(message);

    return {
      type: 'create_ticket',
      confidence: 0.9,
      extractedData: {
        title,
        description,
        priority,
        category,
      } as TicketData,
      confirmationMessage: `I'll create a support ticket for you:\n\n**Title:** ${title}\n**Priority:** ${priority}\n**Category:** ${category || 'General'}\n\nWould you like me to proceed?`,
      requiresConfirmation: true,
    };
  }

  private extractScheduleData(message: string): ActionData {
    const title = this.extractTitle(message) || 'Scheduled Event';
    const description = this.extractDescription(message);
    const date = this.extractDate(message);
    const time = this.extractTime(message);
    const duration = this.extractDuration(message);
    const type = this.extractEventType(message);

    return {
      type: 'schedule_event',
      confidence: 0.8,
      extractedData: {
        title,
        description,
        date,
        time,
        duration,
        type,
      } as ScheduleData,
      confirmationMessage: `I'll schedule this event for you:\n\n**Title:** ${title}\n**Date:** ${date}\n**Time:** ${time}\n**Duration:** ${duration || 60} minutes\n**Type:** ${type}\n\nWould you like me to proceed?`,
      requiresConfirmation: true,
    };
  }

  private extractAppointmentData(message: string): ActionData {
    const title = this.extractTitle(message) || 'Appointment';
    const description = this.extractDescription(message);
    const date = this.extractDate(message);
    const time = this.extractTime(message);
    const duration = this.extractDuration(message);
    const withPerson = this.extractPerson(message);
    const type = this.extractAppointmentType(message);

    return {
      type: 'book_appointment',
      confidence: 0.85,
      extractedData: {
        title,
        description,
        date,
        time,
        duration,
        with: withPerson,
        type,
      } as AppointmentData,
      confirmationMessage: `I'll book this appointment for you:\n\n**Title:** ${title}\n**With:** ${withPerson}\n**Date:** ${date}\n**Time:** ${time}\n**Duration:** ${duration || 30} minutes\n**Type:** ${type}\n\nWould you like me to proceed?`,
      requiresConfirmation: true,
    };
  }

  private extractProfileUpdateData(message: string): ActionData {
    return {
      type: 'update_profile',
      confidence: 0.7,
      extractedData: {
        updates: this.extractProfileUpdates(message),
      },
      confirmationMessage: `I'll help you update your profile. What specific information would you like to change?`,
      requiresConfirmation: true,
    };
  }

  // Helper methods for data extraction
  private extractTitle(message: string): string | null {
    // Look for patterns like "about X", "regarding Y", "for Z"
    const patterns = [
      /about (.+?)(?:\s|$)/i,
      /regarding (.+?)(?:\s|$)/i,
      /for (.+?)(?:\s|$)/i,
      /concerning (.+?)(?:\s|$)/i,
    ];
    
    for (const pattern of patterns) {
      const match = message.match(pattern);
      if (match && match[1]) {
        return match[1].trim();
      }
    }
    
    return null;
  }

  private extractDescription(message: string): string | null {
    // Return the full message as description if it's not too long
    return message.length > 200 ? message.substring(0, 200) + '...' : message;
  }

  private extractPriority(message: string): 'low' | 'medium' | 'high' | 'urgent' {
    const lowerMessage = message.toLowerCase();
    
    if (lowerMessage.includes('urgent') || lowerMessage.includes('emergency') || lowerMessage.includes('critical')) {
      return 'urgent';
    }
    if (lowerMessage.includes('high') || lowerMessage.includes('important') || lowerMessage.includes('asap')) {
      return 'high';
    }
    if (lowerMessage.includes('low') || lowerMessage.includes('minor') || lowerMessage.includes('not important')) {
      return 'low';
    }
    
    return 'medium'; // default
  }

  private extractCategory(message: string): string | null {
    const lowerMessage = message.toLowerCase();
    
    if (lowerMessage.includes('technical') || lowerMessage.includes('bug') || lowerMessage.includes('system')) {
      return 'Technical';
    }
    if (lowerMessage.includes('academic') || lowerMessage.includes('course') || lowerMessage.includes('grade')) {
      return 'Academic';
    }
    if (lowerMessage.includes('financial') || lowerMessage.includes('fee') || lowerMessage.includes('payment')) {
      return 'Financial';
    }
    if (lowerMessage.includes('administrative') || lowerMessage.includes('document') || lowerMessage.includes('form')) {
      return 'Administrative';
    }
    
    return 'General';
  }

  private extractDate(message: string): string {
    // Look for date patterns
    const datePatterns = [
      /(\d{1,2}\/\d{1,2}\/\d{4})/,
      /(\d{1,2}-\d{1,2}-\d{4})/,
      /(tomorrow)/i,
      /(today)/i,
      /(monday|tuesday|wednesday|thursday|friday|saturday|sunday)/i,
      /(next week)/i,
      /(this week)/i,
    ];
    
    for (const pattern of datePatterns) {
      const match = message.match(pattern);
      if (match) {
        return match[1];
      }
    }
    
    return new Date().toISOString().split('T')[0]; // default to today
  }

  private extractTime(message: string): string {
    // Look for time patterns
    const timePatterns = [
      /(\d{1,2}:\d{2}\s*(?:am|pm)?)/i,
      /(\d{1,2}\s*(?:am|pm))/i,
      /(morning)/i,
      /(afternoon)/i,
      /(evening)/i,
    ];
    
    for (const pattern of timePatterns) {
      const match = message.match(pattern);
      if (match) {
        return match[1];
      }
    }
    
    return '10:00 AM'; // default time
  }

  private extractDuration(message: string): number {
    const durationPatterns = [
      /(\d+)\s*(?:minutes?|mins?)/i,
      /(\d+)\s*(?:hours?|hrs?)/i,
    ];
    
    for (const pattern of durationPatterns) {
      const match = message.match(pattern);
      if (match) {
        const value = parseInt(match[1]);
        if (message.toLowerCase().includes('hour')) {
          return value * 60; // convert hours to minutes
        }
        return value;
      }
    }
    
    return 60; // default 1 hour
  }

  private extractEventType(message: string): 'meeting' | 'appointment' | 'study_session' | 'office_hours' {
    const lowerMessage = message.toLowerCase();
    
    if (lowerMessage.includes('study') || lowerMessage.includes('group study')) {
      return 'study_session';
    }
    if (lowerMessage.includes('office hours') || lowerMessage.includes('office hours')) {
      return 'office_hours';
    }
    if (lowerMessage.includes('appointment') || lowerMessage.includes('consultation')) {
      return 'appointment';
    }
    
    return 'meeting'; // default
  }

  private extractPerson(message: string): string {
    const personPatterns = [
      /with (.+?)(?:\s|$)/i,
      /meet (.+?)(?:\s|$)/i,
      /see (.+?)(?:\s|$)/i,
      /talk to (.+?)(?:\s|$)/i,
    ];
    
    for (const pattern of personPatterns) {
      const match = message.match(pattern);
      if (match && match[1]) {
        return match[1].trim();
      }
    }
    
    return 'Academic Advisor'; // default
  }

  private extractAppointmentType(message: string): 'academic' | 'administrative' | 'support' {
    const lowerMessage = message.toLowerCase();
    
    if (lowerMessage.includes('academic') || lowerMessage.includes('course') || lowerMessage.includes('study')) {
      return 'academic';
    }
    if (lowerMessage.includes('administrative') || lowerMessage.includes('document') || lowerMessage.includes('form')) {
      return 'administrative';
    }
    
    return 'support'; // default
  }

  private extractProfileUpdates(message: string): Record<string, any> {
    // Simple extraction of profile update information
    const updates: Record<string, any> = {};
    
    const emailMatch = message.match(/email[:\s]+([^\s]+@[^\s]+)/i);
    if (emailMatch) {
      updates.email = emailMatch[1];
    }
    
    const phoneMatch = message.match(/phone[:\s]+([\d\s\-\(\)]+)/i);
    if (phoneMatch) {
      updates.phone = phoneMatch[1];
    }
    
    return updates;
  }
}

export const actionService = new ActionService();
