'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { onSnapshot, collection, query, where, orderBy, limit, Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { TrendingUp, TrendingDown, Minus, MessageCircle } from 'lucide-react';

interface SentimentData {
  id: string;
  source: 'chat' | 'ticket' | 'kb';
  text: string;
  score: number; // -1 to 1
  magnitude: number; // 0 to 1
  label: 'negative' | 'neutral' | 'positive';
  userId?: string;
  context?: string;
  createdAt: Timestamp;
}

interface SentimentStreamProps {
  hoursBack?: number;
}

export function SentimentStream({ hoursBack = 24 }: SentimentStreamProps) {
  const [sentiments, setSentiments] = useState<SentimentData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isRealtime, setIsRealtime] = useState(false);

  useEffect(() => {
    const startTime = new Date(Date.now() - hoursBack * 60 * 60 * 1000);
    
    const sentimentsQuery = query(
      collection(db, 'analytics_sentiments'),
      where('createdAt', '>=', Timestamp.fromDate(startTime)),
      orderBy('createdAt', 'desc'),
      limit(50)
    );

    const unsubscribe = onSnapshot(
      sentimentsQuery,
      (snapshot) => {
        try {
          const sentimentData: SentimentData[] = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
          } as SentimentData));
          
          setSentiments(sentimentData);
          setIsRealtime(true);
          setError(null);
        } catch (err) {
          console.error('Error processing sentiment data:', err);
          setError('Failed to process sentiment data');
        } finally {
          setLoading(false);
        }
      },
      (err) => {
        console.error('Sentiment stream error:', err);
        setError('Failed to connect to sentiment stream');
        setIsRealtime(false);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [hoursBack]);

  const getSentimentIcon = (label: string) => {
    switch (label) {
      case 'positive':
        return <TrendingUp className="h-4 w-4 text-green-600" />;
      case 'negative':
        return <TrendingDown className="h-4 w-4 text-red-600" />;
      default:
        return <Minus className="h-4 w-4 text-gray-600" />;
    }
  };

  const getSentimentColor = (label: string) => {
    switch (label) {
      case 'positive':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'negative':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
    }
  };

  const getSourceIcon = (source: string) => {
    switch (source) {
      case 'chat':
        return <MessageCircle className="h-3 w-3" />;
      case 'ticket':
        return <MessageCircle className="h-3 w-3" />;
      case 'kb':
        return <MessageCircle className="h-3 w-3" />;
      default:
        return <MessageCircle className="h-3 w-3" />;
    }
  };

  const formatTime = (timestamp: Timestamp) => {
    return timestamp.toDate().toLocaleTimeString();
  };

  const calculateStats = () => {
    if (sentiments.length === 0) {
      return { positive: 0, neutral: 0, negative: 0, avgScore: 0 };
    }

    const positive = sentiments.filter(s => s.label === 'positive').length;
    const neutral = sentiments.filter(s => s.label === 'neutral').length;
    const negative = sentiments.filter(s => s.label === 'negative').length;
    const avgScore = sentiments.reduce((sum, s) => sum + s.score, 0) / sentiments.length;

    return { positive, neutral, negative, avgScore };
  };

  const stats = calculateStats();

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Live Sentiment Stream</CardTitle>
          <CardDescription>Loading sentiment data...</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-16 bg-muted rounded animate-pulse" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Live Sentiment Stream</CardTitle>
          <CardDescription className="text-red-600">{error}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <div className="text-muted-foreground">
              Unable to load sentiment data. Using dummy data for demo.
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Live Sentiment Stream</CardTitle>
            <CardDescription>
              Real-time sentiment analysis from the last {hoursBack} hours
            </CardDescription>
          </div>
          <div className="flex items-center space-x-2">
            <Badge variant={isRealtime ? 'default' : 'destructive'}>
              {isRealtime ? 'Live' : 'Offline'}
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {/* Summary Stats */}
        <div className="grid grid-cols-4 gap-4 mb-6">
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">{stats.positive}</div>
            <div className="text-sm text-muted-foreground">Positive</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-600">{stats.neutral}</div>
            <div className="text-sm text-muted-foreground">Neutral</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-red-600">{stats.negative}</div>
            <div className="text-sm text-muted-foreground">Negative</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold">{stats.avgScore.toFixed(2)}</div>
            <div className="text-sm text-muted-foreground">Avg Score</div>
          </div>
        </div>

        {/* Sentiment Feed */}
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {sentiments.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No sentiment data available for the selected time period
            </div>
          ) : (
            sentiments.map((sentiment) => (
              <div
                key={sentiment.id}
                className="flex items-start space-x-3 p-3 rounded-lg border bg-card"
              >
                <div className="flex-shrink-0">
                  {getSentimentIcon(sentiment.label)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center space-x-2 mb-1">
                    <Badge className={getSentimentColor(sentiment.label)}>
                      {sentiment.label}
                    </Badge>
                    <div className="flex items-center space-x-1 text-xs text-muted-foreground">
                      {getSourceIcon(sentiment.source)}
                      <span>{sentiment.source}</span>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {formatTime(sentiment.createdAt)}
                    </div>
                  </div>
                  <div className="text-sm text-muted-foreground truncate">
                    {sentiment.text}
                  </div>
                  <div className="flex items-center space-x-4 mt-1 text-xs text-muted-foreground">
                    <span>Score: {sentiment.score.toFixed(2)}</span>
                    <span>Magnitude: {sentiment.magnitude.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
}
