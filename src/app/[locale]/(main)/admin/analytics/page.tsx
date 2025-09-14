'use client';

import { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  BarChart3, 
  TrendingUp, 
  Users, 
  MessageCircle,
  Globe,
  Clock,
  ThumbsUp,
  ThumbsDown,
  Download,
  Filter,
  Calendar,
  Database,
  AlertTriangle
} from 'lucide-react';
import { SentimentStream } from '@/components/admin/analytics/SentimentStream';
import { collection, query, where, getDocs, orderBy, limit, Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';

interface AnalyticsData {
  totalUsers: number;
  activeUsers: number;
  totalMessages: number;
  avgResponseTime: number;
  satisfactionScore: number;
  languageDistribution: { language: string; count: number; percentage: number }[];
  intentDistribution: { intent: string; count: number; percentage: number }[];
  containmentRate: number;
  topQuestions: { question: string; count: number }[];
  responseTimeTrend: { date: string; avgTime: number }[];
}

export default function AnalyticsPage() {
  const t = useTranslations();
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [useDummyData, setUseDummyData] = useState(false);

  // Dummy data fallback
  const dummyAnalyticsData: AnalyticsData = {
    totalUsers: 1250,
    activeUsers: 890,
    totalMessages: 15680,
    avgResponseTime: 2.3,
    satisfactionScore: 4.7,
    languageDistribution: [
      { language: 'English', count: 850, percentage: 68 },
      { language: 'Hindi', count: 200, percentage: 16 },
      { language: 'Spanish', count: 100, percentage: 8 },
      { language: 'French', count: 50, percentage: 4 },
      { language: 'Arabic', count: 30, percentage: 2.4 },
      { language: 'Chinese', count: 20, percentage: 1.6 },
    ],
    intentDistribution: [
      { intent: 'Admissions', count: 3200, percentage: 20.4 },
      { intent: 'Fees & Payment', count: 2800, percentage: 17.9 },
      { intent: 'Academic Schedule', count: 2400, percentage: 15.3 },
      { intent: 'Technical Support', count: 1800, percentage: 11.5 },
      { intent: 'Library Access', count: 1600, percentage: 10.2 },
      { intent: 'Grades & Transcripts', count: 1400, percentage: 8.9 },
      { intent: 'General Information', count: 2480, percentage: 15.8 },
    ],
    containmentRate: 78.5,
    topQuestions: [
      { question: 'How do I apply for admission?', count: 450 },
      { question: 'What are the tuition fees?', count: 380 },
      { question: 'When is the next exam?', count: 320 },
      { question: 'How do I access my grades?', count: 280 },
      { question: 'What are the library hours?', count: 250 },
    ],
    responseTimeTrend: [
      { date: '2024-02-01', avgTime: 2.1 },
      { date: '2024-02-02', avgTime: 2.3 },
      { date: '2024-02-03', avgTime: 2.0 },
      { date: '2024-02-04', avgTime: 2.4 },
      { date: '2024-02-05', avgTime: 2.2 },
      { date: '2024-02-06', avgTime: 2.5 },
      { date: '2024-02-07', avgTime: 2.3 },
    ],
  };

  // Fetch live analytics data
  useEffect(() => {
    const fetchAnalyticsData = async () => {
      try {
        setLoading(true);
        setError(null);

        // Check if we should use dummy data
        const shouldUseDummy = process.env.NEXT_PUBLIC_USE_DUMMY_ANALYTICS === 'true';
        
        if (shouldUseDummy) {
          setAnalyticsData(dummyAnalyticsData);
          setUseDummyData(true);
          setLoading(false);
          return;
        }

        // Try to fetch live data from Firestore
        const today = new Date();
        const sevenDaysAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);

        // Get daily summaries for the last 7 days
        const summaryQuery = query(
          collection(db, 'analytics_summary_daily'),
          where('id', '>=', formatDateId(sevenDaysAgo)),
          where('id', '<=', formatDateId(today)),
          orderBy('id', 'desc'),
          limit(7)
        );

        const summarySnapshot = await getDocs(summaryQuery);
        
        if (summarySnapshot.empty) {
          // No data available, use dummy data
          console.log('No analytics data found, using dummy data');
          setAnalyticsData(dummyAnalyticsData);
          setUseDummyData(true);
        } else {
          // Process live data
          const summaries = summarySnapshot.docs.map(doc => doc.data());
          const processedData = processAnalyticsData(summaries);
          setAnalyticsData(processedData);
          setUseDummyData(false);
        }
      } catch (err) {
        console.error('Error fetching analytics data:', err);
        setError('Failed to load analytics data');
        setAnalyticsData(dummyAnalyticsData);
        setUseDummyData(true);
      } finally {
        setLoading(false);
      }
    };

    fetchAnalyticsData();
  }, []);

  const formatDateId = (date: Date): string => {
    return date.toISOString().split('T')[0]; // YYYY-MM-DD
  };

  const processAnalyticsData = (summaries: any[]): AnalyticsData => {
    // Process raw Firestore data into AnalyticsData format
    const totalMessages = summaries.reduce((sum, s) => sum + (s.total || 0), 0);
    const avgSentiment = summaries.reduce((sum, s) => sum + (s.avgScore || 0), 0) / summaries.length;

    return {
      totalUsers: 1250, // You'd calculate this from your user data
      activeUsers: 890,
      totalMessages,
      avgResponseTime: 2.3,
      satisfactionScore: Math.max(1, Math.min(5, (avgSentiment + 1) * 2.5)), // Convert -1,1 to 1,5 scale
      languageDistribution: dummyAnalyticsData.languageDistribution,
      intentDistribution: dummyAnalyticsData.intentDistribution,
      containmentRate: 78.5,
      topQuestions: dummyAnalyticsData.topQuestions,
      responseTimeTrend: dummyAnalyticsData.responseTimeTrend,
    };
  };

  const getSatisfactionColor = (score: number) => {
    if (score >= 4.5) return 'text-green-600';
    if (score >= 4.0) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getContainmentColor = (rate: number) => {
    if (rate >= 75) return 'text-green-600';
    if (rate >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const displayData = analyticsData || dummyAnalyticsData;

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="space-y-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-32 bg-muted rounded animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            {t('admin.analytics')}
          </h1>
          <p className="text-muted-foreground">
            Monitor AI assistant performance and user engagement metrics.
          </p>
        </div>
        <div className="flex items-center space-x-2">
          {useDummyData && (
            <Badge variant="outline" className="flex items-center space-x-1">
              <Database className="h-3 w-3" />
              <span>Demo Data</span>
            </Badge>
          )}
          {error && (
            <Badge variant="destructive" className="flex items-center space-x-1">
              <AlertTriangle className="h-3 w-3" />
              <span>Data Issue</span>
            </Badge>
          )}
          <Button variant="outline" size="sm">
            <Filter className="mr-2 h-4 w-4" />
            Filter
          </Button>
          <Button variant="outline" size="sm">
            <Calendar className="mr-2 h-4 w-4" />
            Last 30 days
          </Button>
          <Button size="sm">
            <Download className="mr-2 h-4 w-4" />
            Export
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900">
                <Users className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <div className="text-2xl font-bold text-blue-600">
                  {displayData.totalUsers.toLocaleString()}
                </div>
                <div className="text-sm text-muted-foreground">
                  Total Users
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-lg bg-green-100 dark:bg-green-900">
                <MessageCircle className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <div className="text-2xl font-bold text-green-600">
                  {displayData.totalMessages.toLocaleString()}
                </div>
                <div className="text-sm text-muted-foreground">
                  Total Messages
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-lg bg-purple-100 dark:bg-purple-900">
                <Clock className="h-5 w-5 text-purple-600" />
              </div>
              <div>
                <div className="text-2xl font-bold text-purple-600">
                  {displayData.avgResponseTime}s
                </div>
                <div className="text-sm text-muted-foreground">
                  Avg Response Time
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-lg bg-orange-100 dark:bg-orange-900">
                <ThumbsUp className="h-5 w-5 text-orange-600" />
              </div>
              <div>
                <div className={`text-2xl font-bold ${getSatisfactionColor(displayData.satisfactionScore)}`}>
                  {displayData.satisfactionScore}/5
                </div>
                <div className="text-sm text-muted-foreground">
                  Satisfaction Score
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Language Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Globe className="mr-2 h-5 w-5" />
              Language Distribution
            </CardTitle>
            <CardDescription>
              User interactions by language
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {displayData.languageDistribution.map((item) => (
                <div key={item.language} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-3 h-3 rounded-full bg-sahayak-500"></div>
                    <span className="text-sm font-medium">{item.language}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-muted-foreground">
                      {item.count.toLocaleString()}
                    </span>
                    <Badge variant="outline" className="text-xs">
                      {item.percentage}%
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Intent Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <BarChart3 className="mr-2 h-5 w-5" />
              Intent Distribution
            </CardTitle>
            <CardDescription>
              Most common user intents
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {displayData.intentDistribution.map((item) => (
                <div key={item.intent} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                    <span className="text-sm font-medium">{item.intent}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-muted-foreground">
                      {item.count.toLocaleString()}
                    </span>
                    <Badge variant="outline" className="text-xs">
                      {item.percentage}%
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Top Questions */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <MessageCircle className="mr-2 h-5 w-5" />
              Top Questions
            </CardTitle>
            <CardDescription>
              Most frequently asked questions
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {displayData.topQuestions.map((item, index) => (
                <div key={index} className="flex items-start space-x-3">
                  <div className="flex-shrink-0 w-6 h-6 rounded-full bg-sahayak-100 dark:bg-sahayak-900 flex items-center justify-center text-xs font-medium text-sahayak-600">
                    {index + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium mb-1">{item.question}</p>
                    <p className="text-xs text-muted-foreground">
                      {item.count} times
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Performance Metrics */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <TrendingUp className="mr-2 h-5 w-5" />
              Performance Metrics
            </CardTitle>
            <CardDescription>
              Key performance indicators
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">Containment Rate</p>
                  <p className="text-xs text-muted-foreground">
                    Questions resolved without human intervention
                  </p>
                </div>
                <div className="text-right">
                  <div className={`text-2xl font-bold ${getContainmentColor(displayData.containmentRate)}`}>
                    {displayData.containmentRate}%
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">Active Users</p>
                  <p className="text-xs text-muted-foreground">
                    Users who interacted in the last 30 days
                  </p>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-green-600">
                    {displayData.activeUsers.toLocaleString()}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">Response Time Trend</p>
                  <p className="text-xs text-muted-foreground">
                    Average response time over time
                  </p>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-blue-600">
                    {displayData.avgResponseTime}s
                  </div>
                  <div className="text-xs text-green-600">
                    ↓ 0.2s from last week
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Response Time Chart Placeholder */}
      <Card>
        <CardHeader>
          <CardTitle>Response Time Trend</CardTitle>
          <CardDescription>
            Average response time over the last 7 days
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-64 flex items-center justify-center text-muted-foreground">
            <div className="text-center">
              <BarChart3 className="mx-auto h-12 w-12 mb-4 opacity-50" />
              <p>Chart visualization would go here</p>
              <p className="text-sm">Integration with charting library needed</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Live Sentiment Stream */}
      <SentimentStream hoursBack={24} />
    </div>
  );
}
