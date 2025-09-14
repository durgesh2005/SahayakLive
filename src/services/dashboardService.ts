import { 
  collection, 
  query, 
  where, 
  orderBy, 
  limit, 
  getDocs, 
  doc, 
  getDoc,
  Timestamp 
} from 'firebase/firestore';
import { db } from '@/lib/firebase';

export interface DashboardStats {
  activeTickets: number;
  upcomingEvents: number;
  messages: number;
  completionRate: number;
}

export interface Ticket {
  id: string;
  title: string;
  status: 'open' | 'in-progress' | 'closed';
  priority: 'low' | 'medium' | 'high';
  createdAt: Timestamp;
  studentId: string;
  studentName: string;
  studentEmail: string;
  description?: string;
  category?: string;
  assignedTo?: string;
  assignedAt?: Timestamp;
  resolvedAt?: Timestamp;
  resolution?: string;
  feedback?: string;
  satisfactionRating?: number;
  responseTime?: number;
  attachments?: any[];
  tags?: string[];
  updatedAt?: Timestamp;
}

export interface Event {
  id: string;
  title: string;
  date: Timestamp;
  type: 'exam' | 'deadline' | 'event' | 'meeting' | 'personal';
  location: string;
  description?: string;
  createdBy: string;
  startTime?: string;
  endTime?: string;
  priority?: 'low' | 'medium' | 'high';
  maxAttendees?: number;
  attendees?: string[];
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface UserProfile {
  firstName: string;
  lastName: string;
  email: string;
  academicLevel?: string;
  major?: string;
  currentCourses?: string[];
  avatar?: string;
}

class DashboardService {
  // Get dashboard statistics
  async getDashboardStats(userId: string): Promise<DashboardStats> {
    try {
      // Get all tickets for user (using studentId field)
      const ticketsQuery = query(
        collection(db, 'tickets'),
        where('studentId', '==', userId)
      );
      const ticketsSnapshot = await getDocs(ticketsQuery);
      const allTickets = ticketsSnapshot.docs.map(doc => doc.data());
      
      // Calculate active tickets in memory
      const activeTickets = allTickets.filter(ticket => 
        ticket.status === 'open' || ticket.status === 'in-progress'
      ).length;
      
      // Calculate completion rate
      const closedTickets = allTickets.filter(ticket => ticket.status === 'closed').length;
      const completionRate = allTickets.length > 0 ? Math.round((closedTickets / allTickets.length) * 100) : 0;

      // Get all events for user (using createdBy field)
      const eventsQuery = query(
        collection(db, 'events'),
        where('createdBy', '==', userId)
      );
      const eventsSnapshot = await getDocs(eventsQuery);
      const allEvents = eventsSnapshot.docs.map(doc => doc.data());
      
      console.log('Dashboard stats - All events found:', allEvents.length);
      console.log('Dashboard stats - Events data:', allEvents);
      
      // Calculate upcoming events in memory (next 30 days - more generous range)
      const now = new Date();
      const nextMonth = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
      console.log('Dashboard stats - Current time:', now);
      console.log('Dashboard stats - Next month:', nextMonth);
      
      const upcomingEvents = allEvents.filter(event => {
        let eventDate;
        if (event.date?.toDate) {
          eventDate = event.date.toDate();
        } else if (event.date) {
          eventDate = new Date(event.date);
        } else {
          console.log('Dashboard stats - Event has no date:', event.title);
          return false;
        }
        
        // Normalize dates to start of day for comparison
        const eventDateStart = new Date(eventDate.getFullYear(), eventDate.getMonth(), eventDate.getDate());
        const nowStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        
        console.log('Dashboard stats - Event date:', eventDate, 'Event title:', event.title);
        console.log('Dashboard stats - Event date start:', eventDateStart);
        console.log('Dashboard stats - Now start:', nowStart);
        console.log('Dashboard stats - Is future?', eventDateStart >= nowStart);
        
        return eventDateStart >= nowStart;
      }).length;
      
      console.log('Dashboard stats - Upcoming events count:', upcomingEvents);

      // Get all conversations for user
      const conversationsQuery = query(
        collection(db, 'conversations'),
        where('userId', '==', userId)
      );
      const conversationsSnapshot = await getDocs(conversationsQuery);
      const allConversations = conversationsSnapshot.docs.map(doc => doc.data());
      
      // Calculate messages count in memory (last 30 days)
      const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      const messages = allConversations.filter(conversation => {
        const createdAt = conversation.createdAt?.toDate ? conversation.createdAt.toDate() : new Date(conversation.createdAt);
        return createdAt >= thirtyDaysAgo;
      }).length;

      return {
        activeTickets,
        upcomingEvents,
        messages,
        completionRate
      };
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
      // Return default values on error
      return {
        activeTickets: 0,
        upcomingEvents: 0,
        messages: 0,
        completionRate: 0
      };
    }
  }

  // Get recent tickets
  async getRecentTickets(userId: string, limitCount: number = 3): Promise<Ticket[]> {
    try {
      // Simple query without orderBy to avoid index requirements
      const ticketsQuery = query(
        collection(db, 'tickets'),
        where('studentId', '==', userId)
      );
      
      const snapshot = await getDocs(ticketsQuery);
      const tickets = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as Ticket));
      
      // Sort in memory and limit
      return tickets
        .sort((a, b) => {
          const dateA = a.createdAt?.toDate ? a.createdAt.toDate() : new Date(a.createdAt);
          const dateB = b.createdAt?.toDate ? b.createdAt.toDate() : new Date(b.createdAt);
          return dateB.getTime() - dateA.getTime();
        })
        .slice(0, limitCount);
    } catch (error) {
      console.error('Error fetching recent tickets:', error);
      return [];
    }
  }

  // Get upcoming events
  async getUpcomingEvents(userId: string, limitCount: number = 3): Promise<Event[]> {
    try {
      // Simple query without complex date filtering to avoid index requirements
      const eventsQuery = query(
        collection(db, 'events'),
        where('createdBy', '==', userId)
      );
      
      const snapshot = await getDocs(eventsQuery);
      const events = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as Event));
      
      console.log('All events found:', events.length);
      console.log('Events data:', events);
      
      // Filter and sort in memory
      const now = new Date();
      console.log('Current time:', now);
      
      const upcomingEvents = events
        .filter(event => {
          let eventDate;
          if (event.date?.toDate) {
            eventDate = event.date.toDate();
          } else if (event.date) {
            eventDate = new Date(event.date);
          } else {
            console.log('Event has no date:', event);
            return false;
          }
          
          // Normalize dates to start of day for comparison
          const eventDateStart = new Date(eventDate.getFullYear(), eventDate.getMonth(), eventDate.getDate());
          const nowStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
          
          console.log('Event date:', eventDate, 'Event title:', event.title);
          console.log('Event date start:', eventDateStart);
          console.log('Now start:', nowStart);
          console.log('Is future?', eventDateStart >= nowStart);
          
          return eventDateStart >= nowStart;
        })
        .sort((a, b) => {
          const dateA = a.date?.toDate ? a.date.toDate() : new Date(a.date);
          const dateB = b.date?.toDate ? b.date.toDate() : new Date(b.date);
          return dateA.getTime() - dateB.getTime();
        })
        .slice(0, limitCount);
        
      console.log('Upcoming events after filtering:', upcomingEvents.length);
      return upcomingEvents;
    } catch (error) {
      console.error('Error fetching upcoming events:', error);
      return [];
    }
  }

  // Get user profile
  async getUserProfile(userId: string): Promise<UserProfile | null> {
    try {
      const profileDoc = await getDoc(doc(db, 'profiles', userId));
      if (profileDoc.exists()) {
        return profileDoc.data() as UserProfile;
      }
      return null;
    } catch (error) {
      console.error('Error fetching user profile:', error);
      return null;
    }
  }

  // Debug function to test event data
  async debugEventData(userId: string): Promise<void> {
    try {
      console.log('=== DEBUGGING EVENT DATA ===');
      console.log('User ID:', userId);
      
      const eventsQuery = query(
        collection(db, 'events'),
        where('createdBy', '==', userId)
      );
      
      const snapshot = await getDocs(eventsQuery);
      console.log('Total events found:', snapshot.size);
      
      snapshot.docs.forEach((doc, index) => {
        const data = doc.data();
        console.log(`Event ${index + 1}:`, {
          id: doc.id,
          title: data.title,
          date: data.date,
          dateType: typeof data.date,
          hasToDate: !!data.date?.toDate,
          createdBy: data.createdBy,
          type: data.type
        });
        
        if (data.date?.toDate) {
          const eventDate = data.date.toDate();
          const now = new Date();
          
          // Normalize dates to start of day for comparison
          const eventDateStart = new Date(eventDate.getFullYear(), eventDate.getMonth(), eventDate.getDate());
          const nowStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
          
          console.log(`  Event date as Date:`, eventDate);
          console.log(`  Event date string:`, eventDate.toString());
          console.log(`  Event date start:`, eventDateStart);
          console.log(`  Now start:`, nowStart);
          console.log(`  Is future? (raw):`, eventDate >= now);
          console.log(`  Is future? (normalized):`, eventDateStart >= nowStart);
        }
      });
      
      console.log('=== END DEBUG ===');
    } catch (error) {
      console.error('Debug error:', error);
    }
  }

  // Create sample data for testing (when no real data exists)
  async createSampleData(userId: string): Promise<void> {
    try {
      const { addDoc, collection, Timestamp } = await import('firebase/firestore');
      
      // Create sample tickets
      const sampleTickets = [
        {
          studentId: userId,
          studentName: 'John Doe',
          studentEmail: 'john.doe@example.com',
          title: 'Library access issue',
          description: 'Cannot access online library resources',
          status: 'open',
          priority: 'medium',
          category: 'technical',
          assignedTo: 'Support Team',
          createdAt: Timestamp.fromDate(new Date(Date.now() - 2 * 60 * 60 * 1000)), // 2 hours ago
          updatedAt: Timestamp.fromDate(new Date(Date.now() - 2 * 60 * 60 * 1000)),
        },
        {
          studentId: userId,
          studentName: 'John Doe',
          studentEmail: 'john.doe@example.com',
          title: 'Grade inquiry',
          description: 'Question about recent exam grade',
          status: 'in-progress',
          priority: 'high',
          category: 'academic',
          assignedTo: 'Academic Office',
          createdAt: Timestamp.fromDate(new Date(Date.now() - 24 * 60 * 60 * 1000)), // 1 day ago
          updatedAt: Timestamp.fromDate(new Date(Date.now() - 24 * 60 * 60 * 1000)),
        },
        {
          studentId: userId,
          studentName: 'John Doe',
          studentEmail: 'john.doe@example.com',
          title: 'Transcript request',
          description: 'Need official transcript for job application',
          status: 'closed',
          priority: 'low',
          category: 'administrative',
          assignedTo: 'Registrar',
          createdAt: Timestamp.fromDate(new Date(Date.now() - 3 * 24 * 60 * 60 * 1000)), // 3 days ago
          updatedAt: Timestamp.fromDate(new Date(Date.now() - 3 * 24 * 60 * 60 * 1000)),
        }
      ];

      // Create sample events
      const sampleEvents = [
        {
          createdBy: userId,
          title: 'Midterm Exam - Mathematics',
          description: 'Mathematics midterm examination',
          type: 'exam',
          location: 'Room 201',
          date: Timestamp.fromDate(new Date(Date.now() + 24 * 60 * 60 * 1000)), // Tomorrow
          startTime: '10:00',
          endTime: '12:00',
          priority: 'high',
          createdAt: Timestamp.fromDate(new Date()),
          updatedAt: Timestamp.fromDate(new Date()),
        },
        {
          createdBy: userId,
          title: 'Project Submission Deadline',
          description: 'Final project submission deadline',
          type: 'deadline',
          location: 'Online',
          date: Timestamp.fromDate(new Date(Date.now() + 3 * 24 * 60 * 60 * 1000)), // 3 days from now
          startTime: '23:59',
          endTime: '23:59',
          priority: 'high',
          createdAt: Timestamp.fromDate(new Date()),
          updatedAt: Timestamp.fromDate(new Date()),
        },
        {
          createdBy: userId,
          title: 'Career Fair',
          description: 'Annual career fair event',
          type: 'event',
          location: 'Main Hall',
          date: Timestamp.fromDate(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)), // 1 week from now
          startTime: '09:00',
          endTime: '17:00',
          priority: 'medium',
          createdAt: Timestamp.fromDate(new Date()),
          updatedAt: Timestamp.fromDate(new Date()),
        }
      ];

      // Add sample tickets
      for (const ticket of sampleTickets) {
        await addDoc(collection(db, 'tickets'), ticket);
      }

      // Add sample events
      for (const event of sampleEvents) {
        await addDoc(collection(db, 'events'), event);
      }

      console.log('Sample data created successfully');
    } catch (error) {
      console.error('Error creating sample data:', error);
    }
  }

  // Format relative time
  formatRelativeTime(timestamp: Timestamp): string {
    const now = new Date();
    const date = timestamp.toDate();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diffInSeconds < 60) {
      return 'Just now';
    } else if (diffInSeconds < 3600) {
      const minutes = Math.floor(diffInSeconds / 60);
      return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
    } else if (diffInSeconds < 86400) {
      const hours = Math.floor(diffInSeconds / 3600);
      return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    } else if (diffInSeconds < 2592000) {
      const days = Math.floor(diffInSeconds / 86400);
      return `${days} day${days > 1 ? 's' : ''} ago`;
    } else {
      return date.toLocaleDateString();
    }
  }

  // Format event date
  formatEventDate(timestamp: Timestamp): string {
    const date = timestamp.toDate();
    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    // Check if it's today
    if (date.toDateString() === now.toDateString()) {
      return `Today, ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    }
    
    // Check if it's tomorrow
    if (date.toDateString() === tomorrow.toDateString()) {
      return `Tomorrow, ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    }
    
    // Check if it's this week
    const diffInDays = Math.ceil((date.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    if (diffInDays <= 7) {
      const dayName = date.toLocaleDateString([], { weekday: 'long' });
      return `${dayName}, ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    }
    
    // Default format
    return date.toLocaleDateString([], { 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }
}

export const dashboardService = new DashboardService();
