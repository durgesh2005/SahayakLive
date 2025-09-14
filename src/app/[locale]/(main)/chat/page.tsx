'use client';

import { useState, useRef, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { 
  Send, 
  Paperclip, 
  Mic, 
  MoreVertical, 
  Copy, 
  ThumbsUp, 
  ThumbsDown,
  FileText,
  Link as LinkIcon,
  Bot,
  User,
  Loader2,
  Volume2,
  VolumeX,
  LogOut
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { VoiceInput, VoiceOutput } from '@/components/voice';
import { useVoiceChat } from '@/hooks/useVoiceChat';
import { apiClient } from '@/lib/api';
import ReactMarkdown from 'react-markdown';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { chatService, ChatMessage } from '@/services/chatService';
import { ActionConfirmation } from '@/components/action-confirmation';
import { type ActionData } from '@/services/actionService';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  sources?: Source[];
  isStreaming?: boolean;
}

interface Source {
  id: string;
  title: string;
  url: string;
  type: 'document' | 'web' | 'knowledge';
  snippet: string;
}

const quickReplies = [
  'How do I apply for admission?',
  'What are the fee payment options?',
  'When is the next exam?',
  'How do I access my grades?',
  'What are the library hours?',
  'How do I submit assignments?',
];

const mockSources: Source[] = [
  {
    id: '1',
    title: 'Admission Requirements - University Handbook',
    url: '/documents/admission-requirements.pdf',
    type: 'document',
    snippet: 'Complete guide to admission requirements including academic qualifications, documents needed, and application deadlines.',
  },
  {
    id: '2',
    title: 'Fee Structure 2024 - Academic Affairs',
    url: '/documents/fee-structure-2024.pdf',
    type: 'document',
    snippet: 'Detailed breakdown of tuition fees, payment schedules, and available payment methods for the current academic year.',
  },
  {
    id: '3',
    title: 'Student Portal Guide - IT Services',
    url: 'https://university.edu/student-portal-guide',
    type: 'web',
    snippet: 'Step-by-step guide on how to access and use the student portal for academic and administrative tasks.',
  },
];

export default function ChatPage() {
  const t = useTranslations();
  const router = useRouter();
  const { user, profile, loading: authLoading, signOut } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showSources, setShowSources] = useState(false);
  const [isVoiceMode, setIsVoiceMode] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [pendingAction, setPendingAction] = useState<ActionData | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const { sendVoiceMessage, isProcessing: isVoiceProcessing } = useVoiceChat({
    language: 'en',
    onError: (error) => {
      console.error('Voice chat error:', error);
    },
  });

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Initialize conversation and load messages
  useEffect(() => {
    if (!user) return;

    const initializeChat = async () => {
      try {
        // Create a new conversation
        const newConversationId = await chatService.createConversation(
          user.uid,
          'New Chat Session'
        );
        setConversationId(newConversationId);

        // Add welcome message
        const welcomeMessage: Message = {
          id: 'welcome',
          role: 'assistant',
          content: 'Hello! I\'m your AI assistant. I can help you with admissions, fees, schedules, and any other academic questions. How can I assist you today?',
          timestamp: new Date(),
        };
        setMessages([welcomeMessage]);

        // Subscribe to messages for real-time updates
        const unsubscribe = chatService.subscribeToMessages(
          newConversationId,
          (firestoreMessages: ChatMessage[]) => {
            try {
            const convertedMessages: Message[] = firestoreMessages
              .filter(msg => msg && msg.id && msg.content && msg.role === 'assistant') // Only process assistant messages
              .map(msg => {
                  try {
                    return {
                      id: msg.id,
                      role: msg.role,
                      content: msg.content,
                      timestamp: msg.timestamp?.toDate() || new Date(), // Fallback to current date if timestamp is null
                      sources: msg.metadata?.sources?.map((source, index) => ({
                        id: index.toString(),
                        title: source,
                        url: '#',
                        type: 'knowledge' as const,
                        snippet: source,
                      })),
                    };
                  } catch (error) {
                    console.error('Error converting message:', error, msg);
                    return null;
                  }
                })
                .filter(Boolean) as Message[]; // Remove null entries
              
              // Only update if we have new messages (avoid overwriting welcome message)
              if (convertedMessages.length > 0) {
                // Use setTimeout to prevent setState during render
                setTimeout(() => {
                  setMessages(prev => {
                    const existingIds = new Set(prev.map(m => m.id));
                    const newMessages = convertedMessages.filter(m => !existingIds.has(m.id));
                    return [...prev, ...newMessages];
                  });
                }, 0);
              }
            } catch (error) {
              console.error('Error processing messages:', error);
            }
          }
        );

        return unsubscribe;
      } catch (error) {
        console.error('Error initializing chat:', error);
        // Fallback to local state only
        const welcomeMessage: Message = {
          id: 'welcome',
          role: 'assistant',
          content: 'Hello! I\'m your AI assistant. I can help you with admissions, fees, schedules, and any other academic questions. How can I assist you today?',
          timestamp: new Date(),
        };
        setMessages([welcomeMessage]);
      }
    };

    initializeChat();
  }, [user]);

  const handleSendMessage = async (content: string) => {
    if (!content.trim() || isLoading || !user || !conversationId) return;

    // Add user message to local state immediately
    const userMessageId = `user-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const userMessage: Message = {
      id: userMessageId,
      role: 'user',
      content: content.trim(),
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      // Process message using direct Firestore service
      // The AI response will be added automatically via the real-time subscription
      const aiResponse = await chatService.processMessage(
        conversationId,
        content.trim(),
        user.uid
      );

      // Check if the response contains an action
      if (aiResponse && aiResponse.metadata && aiResponse.metadata.action) {
        setPendingAction(aiResponse.metadata.action);
      }
      
    } catch (error) {
      console.error('Chat error:', error);
      
      // Fallback response on error
      const errorMessage: Message = {
        id: `error-${Date.now()}`,
        role: 'assistant',
        content: "I apologize, but I'm having trouble processing your request right now. Please try again in a moment.",
        timestamp: new Date(),
        sources: mockSources,
      };

      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickReply = (reply: string) => {
    handleSendMessage(reply);
  };

  const handleActionConfirm = async (result: { success: boolean; message: string; data?: any }) => {
    if (!user || !conversationId) return;

    // Add the action result as a message
    const actionMessage: Message = {
      id: `action-${Date.now()}`,
      role: 'assistant',
      content: result.message,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, actionMessage]);
    setPendingAction(null);
  };

  const handleActionCancel = () => {
    setPendingAction(null);
  };

  const handleVoiceMessage = async (transcript: string) => {
    if (!transcript.trim() || !user || !conversationId) return;

    // Add user message to local state immediately
    const userMessageId = `voice-user-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const userMessage: Message = {
      id: userMessageId,
      role: 'user',
      content: transcript.trim(),
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);

    try {
      // Process message using direct Firestore service
      const aiMessage = await chatService.processMessage(
        conversationId,
        transcript.trim(),
        user.uid
      );

      // Auto-speak the response when in voice mode
      if (isVoiceMode && 'speechSynthesis' in window) {
        // Small delay to ensure the message is rendered
        setTimeout(() => {
          const utterance = new SpeechSynthesisUtterance(aiMessage.content);
          utterance.lang = 'en-US';
          utterance.rate = 1;
          utterance.pitch = 1;
          utterance.volume = 1;
          
          // Try to use a natural voice
          const voices = speechSynthesis.getVoices();
          const naturalVoice = voices.find(voice => 
            voice.name.includes('Google') || 
            voice.name.includes('Microsoft') ||
            voice.name.includes('Natural')
          );
          if (naturalVoice) {
            utterance.voice = naturalVoice;
          }
          
          // Track speaking state
          utterance.onstart = () => setIsSpeaking(true);
          utterance.onend = () => setIsSpeaking(false);
          utterance.onerror = () => setIsSpeaking(false);
          
          speechSynthesis.speak(utterance);
        }, 500);
      }
      
    } catch (error) {
      console.error('Voice message error:', error);
      
      // Fallback response
      const errorMessage: Message = {
        id: `voice-error-${Date.now()}`,
        role: 'assistant',
        content: "I apologize, but I'm having trouble processing your voice message right now. Please try again.",
        timestamp: new Date(),
        sources: mockSources,
      };

      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const stopSpeaking = () => {
    if ('speechSynthesis' in window) {
      speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  };

  const handleModeSwitch = (newMode: boolean) => {
    if (isVoiceMode && !newMode) {
      // Switching from voice to text mode - stop any ongoing speech
      stopSpeaking();
    }
    setIsVoiceMode(newMode);
  };

  const formatTime = (date: Date) => {
    // Use consistent 12-hour format to avoid hydration mismatches
    const hours = date.getHours();
    const minutes = date.getMinutes();
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const displayHours = hours % 12 || 12;
    const displayMinutes = minutes.toString().padStart(2, '0');
    return `${displayHours}:${displayMinutes} ${ampm}`;
  };

  const handleLogout = async () => {
    try {
      await signOut();
      router.push('/auth/sign-in');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  // Show loading state while checking authentication
  if (authLoading) {
    return (
      <div className="flex h-[calc(100vh-4rem)] items-center justify-center">
        <div className="flex items-center space-x-2">
          <Loader2 className="h-6 w-6 animate-spin" />
          <span>Loading...</span>
        </div>
      </div>
    );
  }

  // Show login prompt if user is not authenticated
  if (!user) {
    return (
      <div className="flex h-[calc(100vh-4rem)] items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="p-6 text-center">
            <div className="mb-4">
              <Bot className="h-12 w-12 text-sahayak-600 mx-auto mb-2" />
              <h2 className="text-xl font-semibold mb-2">Welcome to Sahayak</h2>
              <p className="text-muted-foreground">
                Please sign in to start chatting with your AI assistant
              </p>
            </div>
            <div className="space-y-2">
              <Button 
                onClick={() => router.push('/auth/sign-in')}
                className="w-full"
              >
                Sign In
              </Button>
              <Button 
                variant="outline"
                onClick={() => router.push('/auth/sign-up')}
                className="w-full"
              >
                Create Account
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex h-[calc(100vh-4rem)] flex-col">
      {/* Chat Header */}
      <div className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="h-10 w-10 rounded-full bg-sahayak-100 dark:bg-sahayak-900 flex items-center justify-center">
              <Bot className="h-5 w-5 text-sahayak-600" />
            </div>
            <div>
              <h1 className="text-lg font-semibold">AI Assistant</h1>
              <p className="text-sm text-muted-foreground">
                {isLoading ? 'Typing...' : 'Online'}
              </p>
            </div>
          </div>
          
          {/* User Profile Section */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="flex items-center space-x-2 h-auto p-2">
                <div className="text-right">
                  <p className="text-sm font-medium">
                    {profile ? `${profile.firstName} ${profile.lastName}` : user?.email}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {profile?.academicLevel || 'Student'}
                  </p>
                </div>
                <Avatar className="h-8 w-8">
                  <AvatarFallback className="bg-sahayak-100 dark:bg-sahayak-900 text-sahayak-600">
                    {profile ? `${profile.firstName?.[0]}${profile.lastName?.[0]}` : user?.email?.[0]?.toUpperCase()}
                  </AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>My Account</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => router.push('/profile')}>
                <User className="mr-2 h-4 w-4" />
                Profile
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => router.push('/tickets')}>
                <FileText className="mr-2 h-4 w-4" />
                Support Tickets
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => router.push('/tickets/create')}>
                <Paperclip className="mr-2 h-4 w-4" />
                Create Ticket
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => router.push('/settings')}>
                <MoreVertical className="mr-2 h-4 w-4" />
                Settings
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleLogout} className="text-red-600">
                <LogOut className="mr-2 h-4 w-4" />
                Sign Out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <div className="flex items-center space-x-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowSources(!showSources)}
            >
              <FileText className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Chat Messages */}
        <div className="flex-1 flex flex-col">
          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={cn(
                  'flex gap-3',
                  message.role === 'user' ? 'justify-end' : 'justify-start'
                )}
              >
                {message.role === 'assistant' && (
                  <Avatar className="h-8 w-8">
                    <AvatarFallback className="bg-sahayak-100 dark:bg-sahayak-900">
                      <Bot className="h-4 w-4 text-sahayak-600" />
                    </AvatarFallback>
                  </Avatar>
                )}
                
                <div
                  className={cn(
                    'max-w-[80%] rounded-lg px-4 py-2',
                    message.role === 'user'
                      ? 'bg-sahayak-600 text-white'
                      : 'bg-muted'
                  )}
                >
                  <div className="text-sm">
                    {message.role === 'assistant' ? (
                      <div className="prose prose-sm max-w-none dark:prose-invert">
                        <ReactMarkdown 
                          components={{
                            p: ({ children }) => <p className="mb-2 last:mb-0">{children}</p>,
                            ul: ({ children }) => <ul className="list-disc list-inside mb-2 space-y-1">{children}</ul>,
                            ol: ({ children }) => <ol className="list-decimal list-inside mb-2 space-y-1">{children}</ol>,
                            li: ({ children }) => <li className="text-sm">{children}</li>,
                            strong: ({ children }) => <strong className="font-semibold text-foreground">{children}</strong>,
                            em: ({ children }) => <em className="italic">{children}</em>,
                            code: ({ children }) => <code className="bg-muted px-1 py-0.5 rounded text-xs font-mono">{children}</code>,
                            pre: ({ children }) => <pre className="bg-muted p-2 rounded text-xs overflow-x-auto">{children}</pre>,
                          }}
                        >
                          {message.content}
                        </ReactMarkdown>
                      </div>
                    ) : (
                      <div className="whitespace-pre-wrap">
                        {message.content}
                      </div>
                    )}
                    {message.isStreaming && (
                      <span className="inline-block w-2 h-4 bg-current animate-pulse ml-1" />
                    )}
                  </div>
                  <div className="flex items-center justify-between mt-2 gap-2">
                    <span className="text-xs opacity-70 flex-shrink-0">
                      {formatTime(message.timestamp)}
                    </span>
                    {message.role === 'assistant' && (
                      <div className="flex items-center space-x-1 flex-shrink-0">
                        {!isVoiceMode && (
                          <VoiceOutput
                            text={message.content}
                            language="en-US"
                            className="h-6 w-6 p-0 flex-shrink-0"
                          />
                        )}
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-6 w-6 p-0 flex-shrink-0"
                          onClick={() => copyToClipboard(message.content)}
                        >
                          <Copy className="h-3 w-3" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-6 w-6 p-0 flex-shrink-0"
                        >
                          <ThumbsUp className="h-3 w-3" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-6 w-6 p-0 flex-shrink-0"
                        >
                          <ThumbsDown className="h-3 w-3" />
                        </Button>
                      </div>
                    )}
                  </div>
                </div>

                {message.role === 'user' && (
                  <Avatar className="h-8 w-8">
                    <AvatarFallback className="bg-sahayak-100 dark:bg-sahayak-900">
                      <User className="h-4 w-4 text-sahayak-600" />
                    </AvatarFallback>
                  </Avatar>
                )}
              </div>
            ))}
            
            {isLoading && (
              <div className="flex gap-3 justify-start">
                <Avatar className="h-8 w-8">
                  <AvatarFallback className="bg-sahayak-100 dark:bg-sahayak-900">
                    <Bot className="h-4 w-4 text-sahayak-600" />
                  </AvatarFallback>
                </Avatar>
                <div className="bg-muted rounded-lg px-4 py-2">
                  <div className="flex items-center space-x-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span className="text-sm text-muted-foreground">
                      {t('chat.typing')}
                    </span>
                  </div>
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Replies */}
          {messages.length === 1 && (
            <div className="p-4 border-t">
              <p className="text-sm text-muted-foreground mb-3">
                {t('chat.quickReplies')}:
              </p>
              <div className="flex flex-wrap gap-2">
                {quickReplies.map((reply, index) => (
                  <Button
                    key={index}
                    variant="outline"
                    size="sm"
                    onClick={() => handleQuickReply(reply)}
                    className="text-xs"
                  >
                    {reply}
                  </Button>
                ))}
              </div>
              
              {/* Create Ticket Button */}
              <div className="mt-4 pt-4 border-t">
                <p className="text-sm text-muted-foreground mb-3">
                  Need more help?
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => router.push('/tickets/create')}
                  className="text-xs"
                >
                  <Paperclip className="mr-2 h-3 w-3" />
                  Create Support Ticket
                </Button>
              </div>
            </div>
          )}

          {/* Input */}
          <div className="border-t p-4">
            {isVoiceMode ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Mic className="h-4 w-4 text-sahayak-600" />
                    <span className="text-sm font-medium">Voice Mode</span>
                    <Badge variant="secondary" className="text-xs">EN</Badge>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleModeSwitch(false)}
                  >
                    Switch to Text
                  </Button>
                </div>
                <VoiceInput
                  onTranscription={handleVoiceMessage}
                  language="en-US"
                  disabled={isLoading || isVoiceProcessing}
                  className="w-full"
                />
                {isVoiceProcessing && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Processing voice message...
                  </div>
                )}
                {isSpeaking && (
                  <div className="flex items-center justify-between p-2 bg-sahayak-50 rounded-lg">
                    <div className="flex items-center gap-2 text-sm text-sahayak-600">
                      <Volume2 className="h-4 w-4 animate-pulse" />
                      AI is speaking...
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={stopSpeaking}
                      className="h-6 w-6 p-0 text-sahayak-600 hover:text-sahayak-700"
                    >
                      <VolumeX className="h-3 w-3" />
                    </Button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-end space-x-2">
                <Button variant="ghost" size="sm" className="h-10 w-10 p-0">
                  <Paperclip className="h-4 w-4" />
                </Button>
                <div className="flex-1">
                  <Textarea
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder={t('chat.placeholder')}
                    className="min-h-[40px] max-h-32 resize-none"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleSendMessage(input);
                      }
                    }}
                  />
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-10 w-10 p-0"
                  onClick={() => handleModeSwitch(true)}
                >
                  <Mic className="h-4 w-4" />
                </Button>
                <Button
                  onClick={() => handleSendMessage(input)}
                  disabled={!input.trim() || isLoading}
                  size="sm"
                  className="h-10 px-4"
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* Sources Drawer */}
        {showSources && (
          <div className="w-80 border-l bg-muted/50 p-4 overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold">{t('chat.sources')}</h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowSources(false)}
              >
                ×
              </Button>
            </div>
            <div className="space-y-3">
              {mockSources.map((source) => (
                <Card key={source.id} className="cursor-pointer hover:shadow-md transition-shadow">
                  <CardContent className="p-3">
                    <div className="flex items-start space-x-2">
                      <div className="flex-shrink-0 mt-1">
                        {source.type === 'document' ? (
                          <FileText className="h-4 w-4 text-blue-500" />
                        ) : (
                          <LinkIcon className="h-4 w-4 text-green-500" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium text-sm mb-1 line-clamp-2">
                          {source.title}
                        </h4>
                        <p className="text-xs text-muted-foreground mb-2 line-clamp-3">
                          {source.snippet}
                        </p>
                        <Badge variant="outline" className="text-xs">
                          {source.type}
                        </Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Action Confirmation Modal */}
      {pendingAction && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <ActionConfirmation
            action={pendingAction}
            userId={user?.uid || ''}
            onConfirm={handleActionConfirm}
            onCancel={handleActionCancel}
          />
        </div>
      )}
    </div>
  );
}
