'use client';

import { useTranslations } from 'next-intl';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  MessageSquare, 
  Eye, 
  Copy, 
  Edit,
  History,
  Settings,
  CheckCircle,
  Clock,
  User,
  Calendar
} from 'lucide-react';

interface SystemPrompt {
  id: string;
  name: string;
  description: string;
  content: string;
  version: string;
  status: 'active' | 'draft' | 'archived';
  author: string;
  created: string;
  updated: string;
  usage: number;
  category: 'general' | 'academic' | 'technical' | 'financial';
}

export default function PromptsPage() {
  const t = useTranslations();

  const systemPrompts: SystemPrompt[] = [
    {
      id: 'PROMPT-001',
      name: 'General Student Assistant',
      description: 'Main system prompt for general student inquiries and support',
      content: 'You are Sahayak, an AI-powered student support assistant for a university. Your role is to help students with academic, administrative, and general inquiries. Always be helpful, accurate, and professional. If you cannot answer a question, direct students to the appropriate department or resource.',
      version: 'v2.1.0',
      status: 'active',
      author: 'AI Team',
      created: '2024-01-15T10:00:00Z',
      updated: '2024-02-01T14:30:00Z',
      usage: 12500,
      category: 'general',
    },
    {
      id: 'PROMPT-002',
      name: 'Academic Support Specialist',
      description: 'Specialized prompt for academic-related questions and guidance',
      content: 'You are an academic support specialist. Focus on helping students with course selection, academic planning, study strategies, and educational resources. Provide detailed, actionable advice while maintaining academic integrity standards.',
      version: 'v1.8.0',
      status: 'active',
      author: 'Academic Affairs',
      created: '2024-01-20T09:15:00Z',
      updated: '2024-01-25T16:45:00Z',
      usage: 8900,
      category: 'academic',
    },
    {
      id: 'PROMPT-003',
      name: 'Technical Support Assistant',
      description: 'Technical support prompt for IT and system-related issues',
      content: 'You are a technical support assistant. Help students with login issues, system access, software problems, and basic troubleshooting. Provide step-by-step solutions and escalate complex issues to the IT department when necessary.',
      version: 'v1.5.0',
      status: 'active',
      author: 'IT Support',
      created: '2024-02-05T11:20:00Z',
      updated: '2024-02-10T13:15:00Z',
      usage: 6500,
      category: 'technical',
    },
    {
      id: 'PROMPT-004',
      name: 'Financial Aid Counselor',
      description: 'Specialized prompt for financial aid and payment inquiries',
      content: 'You are a financial aid counselor. Help students understand tuition costs, payment options, financial aid programs, scholarships, and billing questions. Always direct students to official financial aid resources for complex matters.',
      version: 'v1.3.0',
      status: 'draft',
      author: 'Financial Aid Office',
      created: '2024-02-12T08:30:00Z',
      updated: '2024-02-12T08:30:00Z',
      usage: 0,
      category: 'financial',
    },
    {
      id: 'PROMPT-005',
      name: 'Admissions Assistant',
      description: 'Prompt for admission-related questions and application guidance',
      content: 'You are an admissions assistant. Help prospective and current students with admission requirements, application processes, deadlines, and program information. Provide accurate, up-to-date information about admission policies and procedures.',
      version: 'v1.7.0',
      status: 'active',
      author: 'Admissions Office',
      created: '2024-01-30T14:00:00Z',
      updated: '2024-02-08T10:20:00Z',
      usage: 4200,
      category: 'academic',
    },
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'draft':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
      case 'archived':
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'general':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
      case 'academic':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'technical':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300';
      case 'financial':
        return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const activePrompts = systemPrompts.filter(prompt => prompt.status === 'active').length;
  const draftPrompts = systemPrompts.filter(prompt => prompt.status === 'draft').length;
  const totalUsage = systemPrompts.reduce((sum, prompt) => sum + prompt.usage, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            {t('admin.systemPrompts')}
          </h1>
          <p className="text-muted-foreground">
            Manage system prompts that define AI assistant behavior and responses.
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline">
            <History className="mr-2 h-4 w-4" />
            Version History
          </Button>
          <Button>
            <Edit className="mr-2 h-4 w-4" />
            Create Prompt
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-lg bg-green-100 dark:bg-green-900">
                <CheckCircle className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <div className="text-2xl font-bold text-green-600">
                  {activePrompts}
                </div>
                <div className="text-sm text-muted-foreground">
                  Active Prompts
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-lg bg-yellow-100 dark:bg-yellow-900">
                <Clock className="h-5 w-5 text-yellow-600" />
              </div>
              <div>
                <div className="text-2xl font-bold text-yellow-600">
                  {draftPrompts}
                </div>
                <div className="text-sm text-muted-foreground">
                  Draft Prompts
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900">
                <MessageSquare className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <div className="text-2xl font-bold text-blue-600">
                  {totalUsage.toLocaleString()}
                </div>
                <div className="text-sm text-muted-foreground">
                  Total Usage
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Prompts List */}
      <Card>
        <CardHeader>
          <CardTitle>System Prompts</CardTitle>
          <CardDescription>
            Manage and configure AI assistant behavior through system prompts
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {systemPrompts.map((prompt) => (
              <div key={prompt.id} className="flex items-start justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                <div className="flex items-start space-x-4">
                  <div className="p-2 rounded-lg bg-sahayak-100 dark:bg-sahayak-900">
                    <MessageSquare className="h-5 w-5 text-sahayak-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-2 mb-1">
                      <h4 className="font-medium text-sm">{prompt.name}</h4>
                      <Badge className={getStatusColor(prompt.status)}>
                        {prompt.status}
                      </Badge>
                      <Badge className={getCategoryColor(prompt.category)}>
                        {prompt.category}
                      </Badge>
                      <Badge variant="outline" className="text-xs">
                        {prompt.version}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mb-2">
                      {prompt.description}
                    </p>
                    <div className="bg-muted p-3 rounded-lg mb-3">
                      <p className="text-xs text-muted-foreground line-clamp-3">
                        {prompt.content}
                      </p>
                    </div>
                    <div className="flex items-center space-x-4 text-xs text-muted-foreground">
                      <div className="flex items-center">
                        <User className="mr-1 h-3 w-3" />
                        {prompt.author}
                      </div>
                      <div className="flex items-center">
                        <Calendar className="mr-1 h-3 w-3" />
                        Updated {formatDate(prompt.updated)}
                      </div>
                      <div className="flex items-center">
                        <MessageSquare className="mr-1 h-3 w-3" />
                        {prompt.usage.toLocaleString()} uses
                      </div>
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Button variant="ghost" size="sm">
                    <Eye className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="sm">
                    <Copy className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="sm">
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="sm">
                    <Settings className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Prompt Guidelines */}
      <Card>
        <CardHeader>
          <CardTitle>Prompt Guidelines</CardTitle>
          <CardDescription>
            Best practices for creating effective system prompts
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-3">
              <h4 className="font-medium">Do's</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-start space-x-2">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                  <span>Be clear and specific about the AI's role</span>
                </li>
                <li className="flex items-start space-x-2">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                  <span>Include context about the university and services</span>
                </li>
                <li className="flex items-start space-x-2">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                  <span>Set appropriate tone and personality</span>
                </li>
                <li className="flex items-start space-x-2">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                  <span>Define boundaries and limitations</span>
                </li>
              </ul>
            </div>
            <div className="space-y-3">
              <h4 className="font-medium">Don'ts</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-start space-x-2">
                  <Clock className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />
                  <span>Make prompts too long or complex</span>
                </li>
                <li className="flex items-start space-x-2">
                  <Clock className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />
                  <span>Include conflicting instructions</span>
                </li>
                <li className="flex items-start space-x-2">
                  <Clock className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />
                  <span>Use ambiguous or unclear language</span>
                </li>
                <li className="flex items-start space-x-2">
                  <Clock className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />
                  <span>Forget to test prompts before deployment</span>
                </li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
