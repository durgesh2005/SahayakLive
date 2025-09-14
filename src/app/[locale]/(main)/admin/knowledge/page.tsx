'use client';

import { useTranslations } from 'next-intl';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  BookOpen, 
  Plus, 
  Search, 
  Filter,
  Edit,
  Eye,
  Trash2,
  MoreVertical,
  FileText,
  Globe,
  Users,
  Calendar,
  Tag
} from 'lucide-react';

interface KnowledgeDoc {
  id: string;
  title: string;
  content: string;
  category: string;
  tags: string[];
  language: string;
  status: 'published' | 'draft' | 'archived';
  author: string;
  created: string;
  updated: string;
  views: number;
  type: 'article' | 'faq' | 'guide' | 'policy';
}

export default function KnowledgeBasePage() {
  const t = useTranslations();

  const knowledgeDocs: KnowledgeDoc[] = [
    {
      id: 'KB-001',
      title: 'How to Apply for Admission',
      content: 'Complete guide on the admission process including requirements, deadlines, and application steps.',
      category: 'Admissions',
      tags: ['admission', 'application', 'requirements', 'deadline'],
      language: 'en',
      status: 'published',
      author: 'Admissions Office',
      created: '2024-01-15T10:00:00Z',
      updated: '2024-02-01T14:30:00Z',
      views: 1250,
      type: 'guide',
    },
    {
      id: 'KB-002',
      title: 'Tuition Payment Methods',
      content: 'Information about available payment methods, schedules, and financial aid options.',
      category: 'Financial',
      tags: ['payment', 'tuition', 'financial aid', 'billing'],
      language: 'en',
      status: 'published',
      author: 'Billing Office',
      created: '2024-01-20T09:15:00Z',
      updated: '2024-01-25T16:45:00Z',
      views: 890,
      type: 'article',
    },
    {
      id: 'KB-003',
      title: 'Student Portal Login Issues',
      content: 'Common troubleshooting steps for student portal access problems.',
      category: 'Technical',
      tags: ['login', 'portal', 'troubleshooting', 'access'],
      language: 'en',
      status: 'published',
      author: 'IT Support',
      created: '2024-02-05T11:20:00Z',
      updated: '2024-02-10T13:15:00Z',
      views: 650,
      type: 'faq',
    },
    {
      id: 'KB-004',
      title: 'Academic Calendar 2024',
      content: 'Important dates and deadlines for the academic year including holidays and exam periods.',
      category: 'Academic',
      tags: ['calendar', 'dates', 'deadlines', 'holidays'],
      language: 'en',
      status: 'draft',
      author: 'Academic Affairs',
      created: '2024-02-12T08:30:00Z',
      updated: '2024-02-12T08:30:00Z',
      views: 0,
      type: 'policy',
    },
    {
      id: 'KB-005',
      title: 'Library Resources Guide',
      content: 'How to access and use library resources including databases, e-books, and research tools.',
      category: 'Academic',
      tags: ['library', 'resources', 'research', 'databases'],
      language: 'en',
      status: 'published',
      author: 'Library Staff',
      created: '2024-01-30T14:00:00Z',
      updated: '2024-02-08T10:20:00Z',
      views: 420,
      type: 'guide',
    },
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'published':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'draft':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
      case 'archived':
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'article':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
      case 'faq':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300';
      case 'guide':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'policy':
        return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'Admissions':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
      case 'Financial':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'Technical':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300';
      case 'Academic':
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

  const publishedDocs = knowledgeDocs.filter(doc => doc.status === 'published').length;
  const draftDocs = knowledgeDocs.filter(doc => doc.status === 'draft').length;
  const totalViews = knowledgeDocs.reduce((sum, doc) => sum + doc.views, 0);
  const categories = Array.from(new Set(knowledgeDocs.map(doc => doc.category)));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            {t('admin.knowledgeBase')}
          </h1>
          <p className="text-muted-foreground">
            Manage knowledge base articles, FAQs, and documentation.
          </p>
        </div>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Create Article
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-lg bg-green-100 dark:bg-green-900">
                <FileText className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <div className="text-2xl font-bold text-green-600">
                  {publishedDocs}
                </div>
                <div className="text-sm text-muted-foreground">
                  Published
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-lg bg-yellow-100 dark:bg-yellow-900">
                <Edit className="h-5 w-5 text-yellow-600" />
              </div>
              <div>
                <div className="text-2xl font-bold text-yellow-600">
                  {draftDocs}
                </div>
                <div className="text-sm text-muted-foreground">
                  Drafts
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900">
                <Eye className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <div className="text-2xl font-bold text-blue-600">
                  {totalViews.toLocaleString()}
                </div>
                <div className="text-sm text-muted-foreground">
                  Total Views
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-lg bg-purple-100 dark:bg-purple-900">
                <Tag className="h-5 w-5 text-purple-600" />
              </div>
              <div>
                <div className="text-2xl font-bold text-purple-600">
                  {categories.length}
                </div>
                <div className="text-sm text-muted-foreground">
                  Categories
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filter */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center space-x-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search articles..."
                className="pl-10"
              />
            </div>
            <Button variant="outline">
              <Filter className="mr-2 h-4 w-4" />
              Filter
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Articles List */}
      <Card>
        <CardHeader>
          <CardTitle>Knowledge Base Articles</CardTitle>
          <CardDescription>
            Manage and organize your knowledge base content
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {knowledgeDocs.map((doc) => (
              <div key={doc.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                <div className="flex items-start space-x-4">
                  <div className="p-2 rounded-lg bg-sahayak-100 dark:bg-sahayak-900">
                    <BookOpen className="h-5 w-5 text-sahayak-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-2 mb-1">
                      <h4 className="font-medium text-sm">{doc.title}</h4>
                      <Badge className={getStatusColor(doc.status)}>
                        {doc.status}
                      </Badge>
                      <Badge className={getTypeColor(doc.type)}>
                        {doc.type}
                      </Badge>
                      <Badge className={getCategoryColor(doc.category)}>
                        {doc.category}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mb-2 line-clamp-2">
                      {doc.content}
                    </p>
                    <div className="flex items-center space-x-4 text-xs text-muted-foreground">
                      <div className="flex items-center">
                        <Users className="mr-1 h-3 w-3" />
                        {doc.author}
                      </div>
                      <div className="flex items-center">
                        <Calendar className="mr-1 h-3 w-3" />
                        Updated {formatDate(doc.updated)}
                      </div>
                      <div className="flex items-center">
                        <Eye className="mr-1 h-3 w-3" />
                        {doc.views} views
                      </div>
                      <div className="flex items-center">
                        <Globe className="mr-1 h-3 w-3" />
                        {doc.language.toUpperCase()}
                      </div>
                    </div>
                    <div className="flex items-center space-x-1 mt-2">
                      {doc.tags.slice(0, 3).map((tag) => (
                        <Badge key={tag} variant="outline" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                      {doc.tags.length > 3 && (
                        <span className="text-xs text-muted-foreground">
                          +{doc.tags.length - 3} more
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Button variant="ghost" size="sm">
                    <Eye className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="sm">
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="sm">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="sm">
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
