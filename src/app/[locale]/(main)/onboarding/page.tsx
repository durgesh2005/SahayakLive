'use client';

import { useTranslations } from 'next-intl';
import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { 
  CheckCircle, 
  Clock, 
  AlertCircle, 
  Lock, 
  ArrowRight,
  User,
  CreditCard,
  Calendar,
  BookOpen,
  FileText,
  Settings,
  MessageCircle,
  Trophy,
  Star,
  Zap
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { onboardingService, OnboardingMilestone } from '@/services/onboardingService';
import { AnimatedJourney, ProgressCelebration } from '@/components/onboarding';

interface OnboardingTask {
  id: string;
  title: string;
  description: string;
  status: 'completed' | 'pending' | 'blocked' | 'due';
  priority: 'high' | 'medium' | 'low';
  dueDate?: string;
  category: string;
  icon: React.ComponentType<{ className?: string }>;
}

export default function OnboardingPage() {
  const t = useTranslations();
  const { user } = useAuth();
  
  // State management
  const [milestones, setMilestones] = useState<OnboardingMilestone[]>([]);
  const [journeyStats, setJourneyStats] = useState({
    totalMilestones: 0,
    completedMilestones: 0,
    currentMilestone: 'profile-setup',
    completionPercentage: 0,
    totalPoints: 0,
    badges: [] as string[],
    streak: 0,
  });
  const [loading, setLoading] = useState(true);
  const [isAnimating, setIsAnimating] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  const [lastCompletedMilestone, setLastCompletedMilestone] = useState<{
    title: string;
    points: number;
    badge?: string;
  } | null>(null);

  // Load onboarding data
  useEffect(() => {
    const loadOnboardingData = async () => {
      if (!user?.uid) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        
        // Get milestones with progress
        const milestonesData = await onboardingService.getMilestonesWithProgress(user.uid);
        setMilestones(milestonesData);
        
        // Get journey statistics
        const stats = await onboardingService.getJourneyStats(user.uid);
        setJourneyStats(stats);
      } catch (error) {
        console.error('Error loading onboarding data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadOnboardingData();
  }, [user?.uid]);

  // Handle milestone completion
  const handleMilestoneClick = async (milestoneId: string) => {
    if (!user?.uid) return;

    const milestone = milestones.find(m => m.id === milestoneId);
    if (!milestone || milestone.status === 'completed' || milestone.status === 'blocked') {
      return;
    }

    try {
      setIsAnimating(true);
      
      // Complete the milestone
      await onboardingService.completeMilestone(user.uid, milestoneId);
      
      // Show celebration
      setLastCompletedMilestone({
        title: milestone.title,
        points: milestone.rewards?.points || 0,
        badge: milestone.rewards?.badge,
      });
      setShowCelebration(true);
      
      // Refresh data
      const milestonesData = await onboardingService.getMilestonesWithProgress(user.uid);
      const stats = await onboardingService.getJourneyStats(user.uid);
      
      setMilestones(milestonesData);
      setJourneyStats(stats);
      
    } catch (error) {
      console.error('Error completing milestone:', error);
    } finally {
      setIsAnimating(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'pending':
        return <Clock className="h-5 w-5 text-yellow-500" />;
      case 'blocked':
        return <Lock className="h-5 w-5 text-red-500" />;
      case 'due':
        return <AlertCircle className="h-5 w-5 text-orange-500" />;
      default:
        return <Clock className="h-5 w-5 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
      case 'blocked':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
      case 'due':
        return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
      case 'low':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-sahayak-600 mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading your onboarding journey...</p>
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
            {t('onboarding.title')}
          </h1>
          <p className="text-muted-foreground">
            Complete your journey to unlock your full academic potential.
          </p>
        </div>
        <div className="text-right">
          <div className="text-2xl font-bold text-sahayak-600">
            {journeyStats.completedMilestones}/{journeyStats.totalMilestones}
          </div>
          <div className="text-sm text-muted-foreground">Milestones Complete</div>
        </div>
      </div>

      {/* Journey Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Trophy className="h-5 w-5 text-yellow-500" />
              <div>
                <div className="text-2xl font-bold">{journeyStats.totalPoints}</div>
                <div className="text-sm text-muted-foreground">Total Points</div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Star className="h-5 w-5 text-blue-500" />
              <div>
                <div className="text-2xl font-bold">{journeyStats.badges.length}</div>
                <div className="text-sm text-muted-foreground">Badges Earned</div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Zap className="h-5 w-5 text-green-500" />
              <div>
                <div className="text-2xl font-bold">{journeyStats.streak}</div>
                <div className="text-sm text-muted-foreground">Day Streak</div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-5 w-5 text-sahayak-500" />
              <div>
                <div className="text-2xl font-bold">{journeyStats.completionPercentage}%</div>
                <div className="text-sm text-muted-foreground">Complete</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Progress Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Journey Progress</span>
            <span className="text-sm font-normal text-muted-foreground">
              {journeyStats.completionPercentage}% Complete
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Progress value={journeyStats.completionPercentage} className="mb-4" />
          <p className="text-sm text-muted-foreground">
            Keep going! You're making great progress on your academic journey.
          </p>
        </CardContent>
      </Card>

      {/* Animated Journey */}
      <Card>
        <CardHeader>
          <CardTitle>Your Academic Journey</CardTitle>
          <CardDescription>
            Click on milestones to complete them and advance your journey.
          </CardDescription>
        </CardHeader>
        <CardContent className="px-6 py-6">
          <AnimatedJourney
            milestones={milestones}
            currentMilestone={journeyStats.currentMilestone}
            onMilestoneClick={handleMilestoneClick}
            isAnimating={isAnimating}
          />
        </CardContent>
      </Card>

      {/* Celebration Modal */}
      <ProgressCelebration
        isVisible={showCelebration}
        milestone={lastCompletedMilestone || { title: '', points: 0 }}
        totalPoints={journeyStats.totalPoints}
        completionPercentage={journeyStats.completionPercentage}
        onClose={() => setShowCelebration(false)}
      />
    </div>
  );
}
