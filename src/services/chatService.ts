import { 
  collection, 
  addDoc, 
  query, 
  where, 
  orderBy, 
  limit, 
  onSnapshot, 
  serverTimestamp,
  Timestamp,
  getDocs
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { geminiService, type GeminiResponse } from './geminiService';
import { actionHandlers } from './actionHandlers';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Timestamp;
  userId: string;
  conversationId?: string;
  metadata?: {
    intent?: string;
    confidence?: number;
    sources?: string[];
    requiresHumanEscalation?: boolean;
  };
}

export interface ChatConversation {
  id: string;
  userId: string;
  title: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  messageCount: number;
  lastMessage?: string;
}

class ChatService {
  private conversationsCollection = 'conversations';
  private messagesCollection = 'messages';

  // Create a new conversation
  async createConversation(userId: string, title: string): Promise<string> {
    try {
      const conversationData = {
        userId,
        title,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        messageCount: 0,
      };

      const docRef = await addDoc(collection(db, this.conversationsCollection), conversationData);
      return docRef.id;
    } catch (error) {
      console.error('Error creating conversation:', error);
      throw new Error('Failed to create conversation');
    }
  }

  // Add a message to a conversation
  async addMessage(
    conversationId: string,
    role: 'user' | 'assistant',
    content: string,
    userId: string,
    metadata?: ChatMessage['metadata']
  ): Promise<string> {
    try {
      if (!conversationId || !role || !content || !userId) {
        throw new Error('Missing required message data');
      }

      const messageData = {
        conversationId,
        role,
        content,
        userId,
        timestamp: serverTimestamp(),
        metadata: metadata || {},
      };

      const docRef = await addDoc(collection(db, this.messagesCollection), messageData);
      return docRef.id;
    } catch (error) {
      console.error('Error adding message:', error);
      throw new Error('Failed to add message');
    }
  }

  // Get messages for a conversation with real-time updates
  subscribeToMessages(
    conversationId: string,
    callback: (messages: ChatMessage[]) => void,
    limitCount: number = 50
  ): () => void {
    const q = query(
      collection(db, this.messagesCollection),
      where('conversationId', '==', conversationId),
      orderBy('timestamp', 'asc'),
      limit(limitCount)
    );

    return onSnapshot(q, (snapshot) => {
      const messages: ChatMessage[] = [];
      snapshot.forEach((doc) => {
        try {
          const data = doc.data();
          // Validate that the document has required fields
          if (data && data.role && data.content && data.userId) {
            messages.push({
              id: doc.id,
              ...data,
            } as ChatMessage);
          } else {
            console.warn('Invalid message document:', doc.id, data);
          }
        } catch (error) {
          console.error('Error processing message document:', error, doc.id);
        }
      });
      callback(messages);
    }, (error) => {
      console.error('Error fetching messages:', error);
      callback([]);
    });
  }

  // Get user's conversations
  subscribeToConversations(
    userId: string,
    callback: (conversations: ChatConversation[]) => void
  ): () => void {
    const q = query(
      collection(db, this.conversationsCollection),
      where('userId', '==', userId),
      orderBy('updatedAt', 'desc')
    );

    return onSnapshot(q, (snapshot) => {
      const conversations: ChatConversation[] = [];
      snapshot.forEach((doc) => {
        conversations.push({
          id: doc.id,
          ...doc.data(),
        } as ChatConversation);
      });
      callback(conversations);
    }, (error) => {
      console.error('Error fetching conversations:', error);
      callback([]);
    });
  }

  // Generate AI response using Gemini AI
  async generateAIResponse(userMessage: string, userId: string): Promise<{
    content: string;
    metadata: ChatMessage['metadata'];
  }> {
    try {
      // Get conversation history for context
      const conversationHistory = await this.getConversationHistoryForUser(userId, 5);
      
      // Convert to the format expected by Gemini
      const history = conversationHistory.map((msg: ChatMessage) => ({
        role: msg.role,
        content: msg.content,
      }));

      // Generate response using Gemini AI
      const geminiResponse: GeminiResponse = await geminiService.generateResponse(
        userMessage,
        history,
        {
          academicLevel: 'Undergraduate', // You can get this from user profile
          major: 'Computer Science', // You can get this from user profile
          currentCourses: [], // You can get this from user profile
        }
      );

      return {
        content: geminiResponse.message,
        metadata: {
          intent: geminiResponse.intent,
          confidence: geminiResponse.confidence,
          requiresHumanEscalation: geminiResponse.requiresHumanEscalation,
        }
      };
    } catch (error) {
      console.error('Gemini AI error:', error);
      
      // Fallback to simple responses if Gemini fails
      return this.generateFallbackResponse(userMessage);
    }
  }

  // Fallback response generator (simplified version of the old logic)
  private generateFallbackResponse(userMessage: string): { content: string; metadata: any } {
    const message = userMessage.toLowerCase();
    
    if (message.includes('hello') || message.includes('hi')) {
      return {
        content: "Hello! I'm your AI assistant. How can I help you today?",
        metadata: {
          intent: 'greeting',
          confidence: 0.9,
          requiresHumanEscalation: false,
        }
      };
    }
    
    if (message.includes('help')) {
      return {
        content: "I'm here to help! You can ask me about:\n\n• Academic information\n• Course schedules\n• Assignment deadlines\n• Campus resources\n• Technical support\n\nWhat would you like to know?",
        metadata: {
          intent: 'help_request',
          confidence: 0.8,
          requiresHumanEscalation: false,
        }
      };
    }
    
    // Academic subject questions - provide educational content
    if (this.isAcademicSubjectQuestion(message)) {
      console.log('Academic subject detected:', message);
      return this.generateAcademicResponse(userMessage, message);
    }
    
    // Check if this is a non-academic question
    if (this.isNonAcademicQuestion(userMessage)) {
      return {
        content: `I'm here to help with academic and student-related questions. I can assist you with:\n\n• **Academic Support**: Course questions, assignments, exams, study strategies\n• **Campus Resources**: Library hours, facilities, services\n• **Administrative**: Registration, fees, transcripts, scheduling\n• **Career Planning**: Academic goals, course planning, career guidance\n• **Student Services**: Support tickets, appointments, consultations\n\nHow can I help you with your studies or campus needs?`,
        metadata: {
          intent: 'general_inquiry',
          confidence: 0.8,
          requiresHumanEscalation: false,
        }
      };
    }

    // Default response for unrecognized queries
    return {
      content: `I understand you're asking about "${userMessage}". While I'm still learning, I can help you with:\n\n• Academic questions\n• Schedule management\n• Assignment help\n• Campus resources\n• Technical support\n\nCould you rephrase your question or try asking about one of these topics?`,
      metadata: {
        intent: 'general_inquiry',
        confidence: 0.6,
        requiresHumanEscalation: false,
      }
    };
  }

  // Process a user message and get AI response
  async processMessage(
    conversationId: string,
    userMessage: string,
    userId: string
  ): Promise<ChatMessage> {
    try {
      // Add user message
      const userMessageId = await this.addMessage(
        conversationId,
        'user',
        userMessage,
        userId
      );

      // Generate AI response
      const aiResponse = await this.generateAIResponse(userMessage, userId);

      // Add AI response
      const aiMessageId = await this.addMessage(
        conversationId,
        'assistant',
        aiResponse.content,
        userId,
        aiResponse.metadata
      );

      // Return the AI message
      return {
        id: aiMessageId,
        conversationId,
        role: 'assistant',
        content: aiResponse.content,
        userId,
        timestamp: new Date() as any, // Use current date for immediate return
        metadata: aiResponse.metadata,
      };
    } catch (error) {
      console.error('Error processing message:', error);
      throw new Error('Failed to process message');
    }
  }

  // Get conversation history for a specific user
  async getConversationHistoryForUser(userId: string, messageLimit: number = 10): Promise<ChatMessage[]> {
    try {
      const q = query(
        collection(db, this.messagesCollection),
        where('userId', '==', userId),
        orderBy('timestamp', 'desc'),
        limit(messageLimit)
      );

      const snapshot = await getDocs(q);
      const messages: ChatMessage[] = [];

      snapshot.forEach((doc) => {
        const data = doc.data();
        messages.push({
          id: doc.id,
          role: data.role,
          content: data.content,
          timestamp: data.timestamp,
          userId: data.userId,
          conversationId: data.conversationId,
          metadata: data.metadata,
        });
      });

      return messages.reverse(); // Return in chronological order
    } catch (error) {
      console.error('Error fetching conversation history:', error);
      return [];
    }
  }

  // Execute an action (ticket creation, scheduling, etc.)
  async executeAction(action: any, userId: string): Promise<{ success: boolean; message: string; data?: any }> {
    try {
      const result = await actionHandlers.handleAction(action, userId);
      return result;
    } catch (error) {
      console.error('Error executing action:', error);
      return {
        success: false,
        message: '❌ An error occurred while executing the action. Please try again.',
      };
    }
  }

  // Check if the message is non-academic and should be redirected
  private isNonAcademicQuestion(message: string): boolean {
    const lowerMessage = message.toLowerCase();
    
    const nonAcademicKeywords = [
      // Personal/medical
      'medical', 'health', 'doctor', 'medicine', 'sick', 'illness', 'therapy',
      'mental health', 'depression', 'anxiety', 'counseling', 'therapy',
      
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
      'social', 'friendship', 'romance',
      
      // General knowledge (non-educational)
      'weather', 'recipe', 'travel', 'vacation', 'hotel', 'restaurant',
      'shopping', 'fashion', 'beauty', 'fitness', 'diet'
    ];
    
    return nonAcademicKeywords.some(keyword => lowerMessage.includes(keyword));
  }

  // Check if the message is asking about an academic subject or campus resource
  private isAcademicSubjectQuestion(message: string): boolean {
    const academicSubjects = [
      'data science', 'computer science', 'engineering', 'mathematics', 'statistics',
      'machine learning', 'artificial intelligence', 'programming', 'coding',
      'biology', 'chemistry', 'physics', 'literature', 'history', 'economics',
      'psychology', 'sociology', 'philosophy', 'business', 'finance', 'marketing',
      'what is', 'explain', 'define', 'concept', 'theory', 'research', 'analysis',
      'library', 'hours', 'campus', 'resource', 'facility', 'building', 'lab',
      'computer lab', 'study room', 'cafeteria', 'dining', 'gym', 'fitness',
      'bookstore', 'parking', 'transportation', 'shuttle', 'bus'
    ];
    
    const isAcademic = academicSubjects.some(subject => message.includes(subject));
    console.log('Checking academic subject:', { message, isAcademic, matchedSubjects: academicSubjects.filter(subject => message.includes(subject)) });
    
    return isAcademic;
  }

  // Generate academic response for subject questions
  private generateAcademicResponse(userMessage: string, message: string): { content: string; metadata: any } {
    // Library hours specific response
    if (message.includes('library') && message.includes('hours')) {
      return {
        content: `**Library Hours & Information**

**Main Library Hours:**
• **Monday - Thursday**: 7:00 AM - 11:00 PM
• **Friday**: 7:00 AM - 8:00 PM
• **Saturday**: 9:00 AM - 6:00 PM
• **Sunday**: 12:00 PM - 8:00 PM

**Extended Hours During Finals:**
• **Monday - Thursday**: 7:00 AM - 2:00 AM
• **Friday**: 7:00 AM - 11:00 PM
• **Saturday**: 8:00 AM - 11:00 PM
• **Sunday**: 10:00 AM - 2:00 AM

**Library Services:**
• **Study Rooms**: Available for reservation
• **Computer Labs**: 24/7 access with student ID
• **Printing & Copying**: Available on all floors
• **Research Help**: Librarians available 9 AM - 5 PM
• **Quiet Study Areas**: Designated silent zones
• **Group Study Rooms**: Bookable online

**Contact Information:**
• **Phone**: (555) 123-4567
• **Email**: library@university.edu
• **Website**: library.university.edu

**Special Hours:**
• **Holidays**: Reduced hours, check website
• **Summer**: Modified schedule, typically 8 AM - 8 PM
• **Spring Break**: Limited hours, usually 9 AM - 5 PM

Would you like information about specific library services or study spaces?`,
        metadata: {
          intent: 'campus_resource',
          confidence: 0.9,
          requiresHumanEscalation: false,
        }
      };
    }

    // Campus resources response
    if (message.includes('campus') || message.includes('facility') || message.includes('building')) {
      return {
        content: `**Campus Resources & Facilities**

**Academic Buildings:**
• **Main Library**: 7 AM - 11 PM (extended during finals)
• **Computer Labs**: 24/7 access with student ID
• **Study Rooms**: Available for reservation
• **Science Labs**: Open during class hours + evening access

**Student Services:**
• **Student Center**: 8 AM - 10 PM
• **Cafeteria**: 7 AM - 8 PM (weekdays), 9 AM - 7 PM (weekends)
• **Bookstore**: 9 AM - 6 PM (weekdays), 10 AM - 4 PM (weekends)
• **Health Center**: 8 AM - 5 PM (weekdays), 9 AM - 1 PM (weekends)

**Recreation & Fitness:**
• **Gym**: 6 AM - 11 PM (weekdays), 8 AM - 10 PM (weekends)
• **Swimming Pool**: 6 AM - 10 PM (weekdays), 8 AM - 8 PM (weekends)
• **Sports Fields**: Open until 10 PM

**Transportation:**
• **Campus Shuttle**: 7 AM - 11 PM (weekdays), 9 AM - 9 PM (weekends)
• **Parking**: 24/7 with valid permit
• **Bike Racks**: Available at all buildings

**Emergency Services:**
• **Campus Security**: 24/7
• **Emergency Phone**: (555) 911
• **Lost & Found**: Student Center, 8 AM - 5 PM

What specific facility or service would you like to know more about?`,
        metadata: {
          intent: 'campus_resource',
          confidence: 0.9,
          requiresHumanEscalation: false,
        }
      };
    }

    // Data Science specific response
    if (message.includes('data science')) {
      return {
        content: `**What is Data Science?**

Data Science is an interdisciplinary field that combines statistics, mathematics, programming, and domain expertise to extract insights and knowledge from data. It involves:

**Core Components:**
• **Statistics & Mathematics**: Probability, linear algebra, calculus
• **Programming**: Python, R, SQL for data manipulation and analysis
• **Machine Learning**: Algorithms to make predictions and classifications
• **Data Visualization**: Creating charts and graphs to communicate findings
• **Domain Knowledge**: Understanding the specific field you're analyzing

**Key Skills:**
• Data collection and cleaning
• Exploratory data analysis
• Statistical modeling
• Machine learning algorithms
• Data visualization
• Communication of results

**Applications:**
• Business intelligence and analytics
• Healthcare and medical research
• Finance and risk assessment
• Marketing and customer insights
• Scientific research
• Social media and recommendation systems

**Career Paths:**
• Data Scientist
• Data Analyst
• Machine Learning Engineer
• Business Intelligence Analyst
• Research Scientist

Would you like me to explain any specific aspect of data science in more detail?`,
        metadata: {
          intent: 'academic_explanation',
          confidence: 0.9,
          requiresHumanEscalation: false,
        }
      };
    }

    // General academic subject response
    return {
      content: `I'd be happy to explain "${userMessage}"! This is an academic topic that I can help you understand.

**Key Concepts:**
• Fundamental principles and theories
• Practical applications and examples
• Related fields and interdisciplinary connections
• Career opportunities and pathways

**How I can help:**
• Provide clear explanations with examples
• Break down complex concepts into simpler terms
• Suggest resources for deeper learning
• Connect the topic to real-world applications

Could you be more specific about what aspect of "${userMessage}" you'd like me to explain? For example:
• Basic definitions and concepts
• How it's applied in practice
• Career opportunities in this field
• Related subjects or prerequisites`,
      metadata: {
        intent: 'academic_explanation',
        confidence: 0.8,
        requiresHumanEscalation: false,
      }
    };
  }
}

export const chatService = new ChatService();
