import { ai, ChatMessageSchema, AIResponseSchema, SUPPORTED_LANGUAGES, type ChatMessage, type StudentProfile, type AIResponse, type SupportedLanguage } from '../genkit';
import { getFirestore } from 'firebase-admin/firestore';
import { z } from 'zod';

const db = getFirestore();

// Base Sahayak AI Agent
export const sahayakAgent = ai.defineFlow(
  {
    name: 'sahayak-agent',
    inputSchema: z.object({
      message: z.string(),
      studentId: z.string(),
      conversationHistory: z.array(ChatMessageSchema).optional(),
      language: z.string().optional(),
    }),
    outputSchema: AIResponseSchema,
  },
  async (input) => {
    const { message, studentId, conversationHistory = [], language = 'en' } = input;

    // Get student profile for context
    const studentProfile = await getStudentProfile(studentId);
    
    // Build conversation context
    const context = buildConversationContext(studentProfile, conversationHistory, language);
    
    // Generate AI response
    const response = await generateResponse(message, context, language);
    
    // Log interaction for analytics
    await logInteraction(studentId, message, response);
    
    return response;
  }
);

// Academic Support Agent
export const academicAgent = ai.defineFlow(
  {
    name: 'academic-agent',
    inputSchema: z.object({
      message: z.string(),
      studentId: z.string(),
      academicContext: z.object({
        currentCourses: z.array(z.string()).optional(),
        academicLevel: z.string().optional(),
        major: z.string().optional(),
      }).optional(),
    }),
    outputSchema: AIResponseSchema,
  },
  async (input) => {
    const { message, academicContext } = input;
    
    const prompt = `
You are Sahayak, an AI academic advisor and tutor for students. You specialize in:
- Course planning and recommendations
- Study strategies and time management
- Assignment and project guidance
- Exam preparation and stress management
- Academic goal setting and career planning
- Explaining academic concepts and subjects
- Answering questions about various fields of study
- Providing educational content and explanations

Student Context:
- Academic Level: ${academicContext?.academicLevel || 'Not specified'}
- Major: ${academicContext?.major || 'Not specified'}
- Current Courses: ${academicContext?.currentCourses?.join(', ') || 'Not specified'}

Student Message: ${message}

Provide helpful, empathetic, and educational responses. If the student is asking about academic concepts, subjects, or topics, provide clear explanations and educational content. Be encouraging and supportive while maintaining professionalism. You can explain complex topics in simple terms and provide examples when helpful.
    `;

    const response = await ai.generate(prompt);

    return {
      message: response.text,
      intent: 'academic' as const,
      confidence: 0.9,
      suggestedActions: extractSuggestedActions(response.text),
      requiresHumanEscalation: false,
    };
  }
);

// Administrative Support Agent
export const administrativeAgent = ai.defineFlow(
  {
    name: 'administrative-agent',
    inputSchema: z.object({
      message: z.string(),
      studentId: z.string(),
    }),
    outputSchema: AIResponseSchema,
  },
  async (input) => {
    const { message } = input;
    
    const prompt = `
You are Sahayak, an AI administrative assistant for students. You help with:
- Fee payment guidance and financial aid
- Registration and enrollment processes
- Document requirements and submissions
- Campus services and facilities
- Policy explanations and procedures

Student Message: ${message}

Provide clear, step-by-step guidance for administrative processes. If the query requires specific account information or complex procedures, suggest escalating to a human advisor.
    `;

    const response = await ai.generate(prompt);

    return {
      message: response.text,
      intent: 'administrative' as const,
      confidence: 0.85,
      suggestedActions: extractSuggestedActions(response.text),
      requiresHumanEscalation: checkIfEscalationNeeded(message),
    };
  }
);

// Emotional Support Agent
export const supportAgent = ai.defineFlow(
  {
    name: 'support-agent',
    inputSchema: z.object({
      message: z.string(),
      studentId: z.string(),
    }),
    outputSchema: AIResponseSchema,
  },
  async (input) => {
    const { message } = input;
    
    const prompt = `
You are Sahayak, an AI emotional support companion for students. You provide:
- Empathetic listening and emotional support
- Stress and anxiety management techniques
- Mental health awareness and resources
- Peer connection facilitation
- Crisis intervention guidance

Student Message: ${message}

Respond with empathy, understanding, and practical support. If the student expresses serious mental health concerns or crisis situations, immediately suggest contacting campus counseling services or emergency resources.
    `;

    const response = await ai.generate(prompt);

    const requiresEscalation = checkForCrisisIndicators(message);

    return {
      message: response.text,
      intent: 'support' as const,
      confidence: 0.9,
      suggestedActions: extractSuggestedActions(response.text),
      requiresHumanEscalation: requiresEscalation,
    };
  }
);

// Knowledge Base Agent
export const knowledgeAgent = ai.defineFlow(
  {
    name: 'knowledge-agent',
    inputSchema: z.object({
      message: z.string(),
      studentId: z.string(),
      searchResults: z.array(z.object({
        title: z.string(),
        content: z.string(),
        category: z.string(),
      })).optional(),
    }),
    outputSchema: AIResponseSchema,
  },
  async (input) => {
    const { message, searchResults = [] } = input;
    
    const knowledgeContext = searchResults.length > 0 
      ? `\n\nRelevant Knowledge Base Articles:\n${searchResults.map(r => `- ${r.title}: ${r.content.substring(0, 200)}...`).join('\n')}`
      : '';

    const prompt = `
You are Sahayak, an AI knowledge assistant. You help students find and understand information from the knowledge base.

Student Question: ${message}
${knowledgeContext}

Provide accurate, helpful answers based on the available information. If the knowledge base doesn't contain relevant information, acknowledge this and suggest alternative resources or escalating to a human advisor.
    `;

    const response = await ai.generate(prompt);

    return {
      message: response.text,
      intent: 'general' as const,
      confidence: searchResults.length > 0 ? 0.9 : 0.6,
      suggestedActions: extractSuggestedActions(response.text),
      requiresHumanEscalation: searchResults.length === 0,
    };
  }
);

// Helper functions
async function getStudentProfile(studentId: string): Promise<StudentProfile | null> {
  try {
    const doc = await db.collection('students').doc(studentId).get();
    if (doc.exists) {
      return doc.data() as StudentProfile;
    }
    return null;
  } catch (error) {
    console.error('Error fetching student profile:', error);
    return null;
  }
}

function buildConversationContext(
  profile: StudentProfile | null,
  history: ChatMessage[],
  language: string
): string {
  const profileContext = profile 
    ? `Student: ${profile.firstName} ${profile.lastName} (${profile.email})\nLocale: ${profile.locale}\n`
    : 'Student: Anonymous\n';
  
  const historyContext = history.length > 0
    ? `\nRecent conversation:\n${history.slice(-5).map(msg => `${msg.role}: ${msg.content}`).join('\n')}`
    : '';

  return `${profileContext}${historyContext}\nLanguage: ${SUPPORTED_LANGUAGES[language as SupportedLanguage] || 'English'}`;
}

async function generateResponse(
  message: string,
  context: string,
  language: string
): Promise<AIResponse> {
  const prompt = `
You are Sahayak, an AI student support assistant and academic tutor. You are empathetic, knowledgeable, and culturally aware.

${context}

Student Message: ${message}

Respond in a helpful, professional, and supportive manner. Consider the student's context and provide relevant, actionable guidance. If the student is asking about academic concepts, subjects, or educational topics, provide clear explanations and educational content. You can explain complex topics in simple terms and provide examples when helpful.
  `;

  const response = await ai.generate(prompt);

  return {
    message: response.text,
    intent: classifyIntent(message),
    confidence: 0.8,
    suggestedActions: extractSuggestedActions(response.text),
    requiresHumanEscalation: false,
    language,
  };
}

function classifyIntent(message: string): 'academic' | 'administrative' | 'support' | 'general' {
  const academicKeywords = [
    'course', 'study', 'assignment', 'exam', 'grade', 'academic', 'major', 'degree',
    'data science', 'computer science', 'engineering', 'mathematics', 'statistics',
    'machine learning', 'artificial intelligence', 'programming', 'coding',
    'biology', 'chemistry', 'physics', 'literature', 'history', 'economics',
    'psychology', 'sociology', 'philosophy', 'business', 'finance', 'marketing',
    'what is', 'explain', 'define', 'concept', 'theory', 'research', 'analysis',
    'homework', 'project', 'thesis', 'dissertation', 'paper', 'essay'
  ];
  const adminKeywords = ['fee', 'payment', 'registration', 'enrollment', 'document', 'form', 'process'];
  const supportKeywords = ['stress', 'anxiety', 'help', 'support', 'feel', 'worried', 'depressed', 'crisis'];

  const lowerMessage = message.toLowerCase();
  
  if (academicKeywords.some(keyword => lowerMessage.includes(keyword))) {
    return 'academic';
  } else if (adminKeywords.some(keyword => lowerMessage.includes(keyword))) {
    return 'administrative';
  } else if (supportKeywords.some(keyword => lowerMessage.includes(keyword))) {
    return 'support';
  }
  
  return 'general';
}

function extractSuggestedActions(response: string): string[] {
  // Simple extraction of suggested actions from response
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
  
  return actions;
}

function checkIfEscalationNeeded(message: string): boolean {
  const escalationKeywords = ['complex', 'urgent', 'emergency', 'crisis', 'complaint', 'appeal'];
  return escalationKeywords.some(keyword => message.toLowerCase().includes(keyword));
}

function checkForCrisisIndicators(message: string): boolean {
  const crisisKeywords = ['suicide', 'self-harm', 'crisis', 'emergency', 'urgent help', 'can\'t cope'];
  return crisisKeywords.some(keyword => message.toLowerCase().includes(keyword));
}

async function logInteraction(studentId: string, message: string, response: AIResponse): Promise<void> {
  try {
    await db.collection('aiInteractions').add({
      studentId,
      userMessage: message,
      aiResponse: response.message,
      intent: response.intent,
      confidence: response.confidence,
      timestamp: new Date(),
      requiresEscalation: response.requiresHumanEscalation,
    });
  } catch (error) {
    console.error('Error logging AI interaction:', error);
  }
}
