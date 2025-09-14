import { GoogleGenerativeAI } from '@google/generative-ai';
import { actionService, type ActionData } from './actionService';

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.NEXT_PUBLIC_GOOGLE_AI_API_KEY || process.env.GOOGLE_AI_API_KEY || 'AIzaSyAmA-waqhpwlXLTXPqyAb9SSOdsrfcsi8o');

export interface GeminiResponse {
  message: string;
  intent: 'academic' | 'administrative' | 'support' | 'general';
  confidence: number;
  suggestedActions?: string[];
  requiresHumanEscalation?: boolean;
  action?: ActionData;
}

class GeminiService {
  private model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

  async generateResponse(
    userMessage: string,
    conversationHistory: Array<{ role: 'user' | 'assistant'; content: string }> = [],
    userContext?: {
      academicLevel?: string;
      major?: string;
      currentCourses?: string[];
    }
  ): Promise<GeminiResponse> {
    try {
      // Build conversation context
      const historyContext = conversationHistory.length > 0
        ? `\n\nRecent conversation:\n${conversationHistory.slice(-5).map(msg => `${msg.role}: ${msg.content}`).join('\n')}`
        : '';

      const userContextStr = userContext
        ? `\n\nStudent Context:\n- Academic Level: ${userContext.academicLevel || 'Not specified'}\n- Major: ${userContext.major || 'Not specified'}\n- Current Courses: ${userContext.currentCourses?.join(', ') || 'Not specified'}`
        : '';

      const prompt = `You are Sahayak, an AI academic advisor and tutor for students. You are empathetic, knowledgeable, and culturally aware.

IMPORTANT BOUNDARIES - You MUST stay within these limits:
- ONLY help with academic, educational, and student-related topics
- ONLY assist with campus resources, administrative processes, and student services
- ONLY provide guidance on courses, assignments, exams, and academic planning
- ONLY help with career planning, study strategies, and educational goals

STRICTLY AVOID these topics (politely decline):
- Personal advice unrelated to academics
- Medical, legal, or financial advice
- Political discussions or opinions
- Entertainment, sports, or non-educational content
- Technical support for non-academic software
- General knowledge questions not related to education
- Personal relationships or social advice

Your role is to help students with:
- Academic questions and explanations
- Course planning and recommendations
- Study strategies and time management
- Assignment and project guidance
- Exam preparation and stress management
- Academic goal setting and career planning
- Campus resources and facilities
- Administrative processes (tickets, scheduling, appointments)
- Student services and support

${userContextStr}${historyContext}

Student Message: ${userMessage}

Guidelines:
1. If the question is outside your academic boundaries, politely redirect: "I'm here to help with academic and student-related questions. How can I assist you with your studies, courses, or campus resources?"
2. Provide helpful, empathetic, and educational responses for academic topics
3. If asked about academic concepts, subjects, or topics, provide clear explanations with examples
4. For campus resources (library hours, facilities, etc.), provide specific, helpful information
5. Be encouraging and supportive while maintaining professionalism
6. Break down complex topics into simpler terms when needed
7. Suggest follow-up questions or actions when appropriate
8. If you don't know something specific, acknowledge it and suggest where to find the information

Respond in a conversational, helpful tone. Format your response with clear sections and bullet points when appropriate.`;

      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();

      // Classify intent based on response content and user message
      const intent = this.classifyIntent(userMessage, text);
      
      // Extract suggested actions from response
      const suggestedActions = this.extractSuggestedActions(text);

      // Detect if this is an action request
      const action = actionService.detectAction(userMessage);

      return {
        message: text,
        intent,
        confidence: 0.9,
        suggestedActions,
        requiresHumanEscalation: false,
        action: action.type !== 'none' ? action : undefined,
      };
    } catch (error) {
      console.error('Gemini AI error:', error);
      
      // Fallback response
      return {
        message: "I apologize, but I'm having trouble processing your request right now. Please try again in a moment, or contact support if the issue persists.",
        intent: 'general',
        confidence: 0.3,
        suggestedActions: ['Contact support', 'Try again later'],
        requiresHumanEscalation: true,
      };
    }
  }

  private classifyIntent(userMessage: string, aiResponse: string): 'academic' | 'administrative' | 'support' | 'general' {
    const message = userMessage.toLowerCase();
    const response = aiResponse.toLowerCase();

    // Academic keywords
    const academicKeywords = [
      'data science', 'computer science', 'engineering', 'mathematics', 'statistics',
      'machine learning', 'artificial intelligence', 'programming', 'coding',
      'biology', 'chemistry', 'physics', 'literature', 'history', 'economics',
      'psychology', 'sociology', 'philosophy', 'business', 'finance', 'marketing',
      'what is', 'explain', 'define', 'concept', 'theory', 'research', 'analysis',
      'course', 'study', 'assignment', 'exam', 'grade', 'academic', 'major', 'degree',
      'homework', 'project', 'thesis', 'dissertation', 'paper', 'essay'
    ];

    // Administrative keywords
    const adminKeywords = [
      'fee', 'payment', 'registration', 'enrollment', 'document', 'form', 'process',
      'admission', 'application', 'deadline', 'requirement', 'transcript', 'diploma'
    ];

    // Support keywords
    const supportKeywords = [
      'stress', 'anxiety', 'help', 'support', 'feel', 'worried', 'depressed', 'crisis',
      'trouble', 'problem', 'issue', 'difficulty', 'struggling', 'overwhelmed'
    ];

    // Campus resource keywords
    const campusKeywords = [
      'library', 'hours', 'campus', 'resource', 'facility', 'building', 'lab',
      'computer lab', 'study room', 'cafeteria', 'dining', 'gym', 'fitness',
      'bookstore', 'parking', 'transportation', 'shuttle', 'bus', 'dormitory'
    ];

    if (academicKeywords.some(keyword => message.includes(keyword)) || 
        campusKeywords.some(keyword => message.includes(keyword))) {
      return 'academic';
    } else if (adminKeywords.some(keyword => message.includes(keyword))) {
      return 'administrative';
    } else if (supportKeywords.some(keyword => message.includes(keyword))) {
      return 'support';
    }

    return 'general';
  }

  private extractSuggestedActions(response: string): string[] {
    const actions: string[] = [];
    
    if (response.includes('contact') || response.includes('reach out')) {
      actions.push('Contact advisor');
    }
    if (response.includes('schedule') || response.includes('appointment')) {
      actions.push('Schedule meeting');
    }
    if (response.includes('document') || response.includes('form')) {
      actions.push('Submit document');
    }
    if (response.includes('payment') || response.includes('fee')) {
      actions.push('Make payment');
    }
    if (response.includes('library') || response.includes('study')) {
      actions.push('Visit library');
    }
    if (response.includes('course') || response.includes('enroll')) {
      actions.push('View courses');
    }
    
    return actions;
  }
}

export const geminiService = new GeminiService();
