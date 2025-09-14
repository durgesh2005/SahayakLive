import { 
  collection, 
  doc, 
  getDoc, 
  setDoc, 
  updateDoc, 
  arrayUnion,
  Timestamp 
} from 'firebase/firestore';
import { db } from '@/lib/firebase';

export interface OnboardingMilestone {
  id: string;
  title: string;
  description: string;
  status: 'completed' | 'pending' | 'blocked' | 'current';
  priority: 'high' | 'medium' | 'low';
  category: string;
  icon: string;
  position: number; // For journey visualization
  rewards?: {
    points: number;
    badge?: string;
    unlockFeature?: string;
  };
  dependencies?: string[]; // IDs of milestones that must be completed first
  estimatedTime?: string; // e.g., "5 minutes", "1 hour"
  dueDate?: Timestamp;
  completedAt?: Timestamp;
  metadata?: {
    [key: string]: any;
  };
}

export interface OnboardingProgress {
  userId: string;
  currentMilestone: string;
  completedMilestones: string[];
  totalPoints: number;
  badges: string[];
  startDate: Timestamp;
  lastUpdated: Timestamp;
  completionPercentage: number;
  streak: number;
  achievements: {
    [key: string]: {
      unlockedAt: Timestamp;
      points: number;
    };
  };
}

class OnboardingService {
  private milestones: OnboardingMilestone[] = [
    {
      id: 'profile-setup',
      title: 'Complete Profile Setup',
      description: 'Add your personal information, contact details, and academic background.',
      status: 'completed',
      priority: 'high',
      category: 'Profile',
      icon: 'User',
      position: 1,
      rewards: { points: 100, badge: 'profile-master' },
      estimatedTime: '5 minutes',
    },
    {
      id: 'documents-upload',
      title: 'Upload Required Documents',
      description: 'Submit your transcripts, ID documents, and other required paperwork.',
      status: 'completed',
      priority: 'high',
      category: 'Documents',
      icon: 'FileText',
      position: 2,
      rewards: { points: 150, badge: 'document-organizer' },
      estimatedTime: '10 minutes',
      dependencies: ['profile-setup'],
    },
    {
      id: 'payment-setup',
      title: 'Set Up Payment Method',
      description: 'Add your payment information for tuition and fees.',
      status: 'current',
      priority: 'high',
      category: 'Financial',
      icon: 'CreditCard',
      position: 3,
      rewards: { points: 200, badge: 'payment-ready' },
      estimatedTime: '5 minutes',
      dependencies: ['documents-upload'],
    },
    {
      id: 'academic-assessment',
      title: 'Complete Academic Assessment',
      description: 'Take the required placement tests and assessments.',
      status: 'pending',
      priority: 'medium',
      category: 'Academic',
      icon: 'BookOpen',
      position: 4,
      rewards: { points: 300, badge: 'academic-ready' },
      estimatedTime: '30 minutes',
      dependencies: ['payment-setup'],
    },
    {
      id: 'orientation-schedule',
      title: 'Schedule Orientation Session',
      description: 'Book your orientation session to learn about campus resources.',
      status: 'pending',
      priority: 'medium',
      category: 'Orientation',
      icon: 'Calendar',
      position: 5,
      rewards: { points: 150, badge: 'orientation-ready' },
      estimatedTime: '5 minutes',
      dependencies: ['academic-assessment'],
    },
    {
      id: 'notification-preferences',
      title: 'Configure Notification Preferences',
      description: 'Set up how you want to receive important updates and reminders.',
      status: 'pending',
      priority: 'low',
      category: 'Settings',
      icon: 'Settings',
      position: 6,
      rewards: { points: 100, badge: 'notification-master' },
      estimatedTime: '3 minutes',
      dependencies: ['orientation-schedule'],
    },
    {
      id: 'community-join',
      title: 'Join Student Community',
      description: 'Connect with other students and join relevant groups.',
      status: 'pending',
      priority: 'low',
      category: 'Community',
      icon: 'MessageCircle',
      position: 7,
      rewards: { points: 200, badge: 'community-member' },
      estimatedTime: '10 minutes',
      dependencies: ['notification-preferences'],
    },
  ];

  // Get user's onboarding progress
  async getOnboardingProgress(userId: string): Promise<OnboardingProgress | null> {
    try {
      const progressDoc = await getDoc(doc(db, 'onboarding_progress', userId));
      if (progressDoc.exists()) {
        return progressDoc.data() as OnboardingProgress;
      }
      return null;
    } catch (error) {
      console.error('Error fetching onboarding progress:', error);
      return null;
    }
  }

  // Initialize onboarding progress for new user
  async initializeOnboardingProgress(userId: string): Promise<OnboardingProgress> {
    try {
      const progress: OnboardingProgress = {
        userId,
        currentMilestone: 'profile-setup',
        completedMilestones: [],
        totalPoints: 0,
        badges: [],
        startDate: Timestamp.now(),
        lastUpdated: Timestamp.now(),
        completionPercentage: 0,
        streak: 0,
        achievements: {},
      };

      await setDoc(doc(db, 'onboarding_progress', userId), progress);
      return progress;
    } catch (error) {
      console.error('Error initializing onboarding progress:', error);
      throw error;
    }
  }

  // Complete a milestone
  async completeMilestone(userId: string, milestoneId: string): Promise<OnboardingProgress> {
    try {
      const milestone = this.milestones.find(m => m.id === milestoneId);
      if (!milestone) {
        throw new Error('Milestone not found');
      }

      const progressDoc = await getDoc(doc(db, 'onboarding_progress', userId));
      let progress: OnboardingProgress;

      if (progressDoc.exists()) {
        progress = progressDoc.data() as OnboardingProgress;
      } else {
        progress = await this.initializeOnboardingProgress(userId);
      }

      // Check if milestone is already completed
      if (progress.completedMilestones.includes(milestoneId)) {
        return progress;
      }

      // Check dependencies
      if (milestone.dependencies) {
        const unmetDependencies = milestone.dependencies.filter(
          dep => !progress.completedMilestones.includes(dep)
        );
        if (unmetDependencies.length > 0) {
          throw new Error(`Dependencies not met: ${unmetDependencies.join(', ')}`);
        }
      }

      // Update progress
      const updatedProgress: OnboardingProgress = {
        ...progress,
        completedMilestones: [...progress.completedMilestones, milestoneId],
        totalPoints: progress.totalPoints + (milestone.rewards?.points || 0),
        badges: milestone.rewards?.badge 
          ? [...progress.badges, milestone.rewards.badge]
          : progress.badges,
        lastUpdated: Timestamp.now(),
        completionPercentage: Math.round((progress.completedMilestones.length + 1) / this.milestones.length * 100),
        achievements: {
          ...progress.achievements,
          [milestoneId]: {
            unlockedAt: Timestamp.now(),
            points: milestone.rewards?.points || 0,
          },
        },
      };

      // Set next current milestone
      const nextMilestone = this.getNextAvailableMilestone(updatedProgress);
      if (nextMilestone) {
        updatedProgress.currentMilestone = nextMilestone.id;
      }

      await updateDoc(doc(db, 'onboarding_progress', userId), updatedProgress);
      return updatedProgress;
    } catch (error) {
      console.error('Error completing milestone:', error);
      throw error;
    }
  }

  // Get next available milestone
  private getNextAvailableMilestone(progress: OnboardingProgress): OnboardingMilestone | null {
    return this.milestones.find(milestone => {
      if (progress.completedMilestones.includes(milestone.id)) {
        return false;
      }

      if (milestone.dependencies) {
        return milestone.dependencies.every(dep => 
          progress.completedMilestones.includes(dep)
        );
      }

      return true;
    }) || null;
  }

  // Get all milestones with current progress
  async getMilestonesWithProgress(userId: string): Promise<OnboardingMilestone[]> {
    try {
      const progress = await this.getOnboardingProgress(userId);
      if (!progress) {
        return this.milestones.map(m => ({ ...m, status: 'pending' as const }));
      }

      return this.milestones.map(milestone => {
        if (progress.completedMilestones.includes(milestone.id)) {
          return { ...milestone, status: 'completed' as const };
        } else if (milestone.id === progress.currentMilestone) {
          return { ...milestone, status: 'current' as const };
        } else if (milestone.dependencies) {
          const canUnlock = milestone.dependencies.every(dep => 
            progress.completedMilestones.includes(dep)
          );
          return { ...milestone, status: canUnlock ? 'pending' as const : 'blocked' as const };
        }
        return { ...milestone, status: 'pending' as const };
      });
    } catch (error) {
      console.error('Error getting milestones with progress:', error);
      return this.milestones;
    }
  }

  // Get milestone by ID
  getMilestoneById(id: string): OnboardingMilestone | undefined {
    return this.milestones.find(m => m.id === id);
  }

  // Get journey statistics
  async getJourneyStats(userId: string): Promise<{
    totalMilestones: number;
    completedMilestones: number;
    currentMilestone: string;
    completionPercentage: number;
    totalPoints: number;
    badges: string[];
    streak: number;
  }> {
    try {
      const progress = await this.getOnboardingProgress(userId);
      if (!progress) {
        return {
          totalMilestones: this.milestones.length,
          completedMilestones: 0,
          currentMilestone: 'profile-setup',
          completionPercentage: 0,
          totalPoints: 0,
          badges: [],
          streak: 0,
        };
      }

      return {
        totalMilestones: this.milestones.length,
        completedMilestones: progress.completedMilestones.length,
        currentMilestone: progress.currentMilestone,
        completionPercentage: progress.completionPercentage,
        totalPoints: progress.totalPoints,
        badges: progress.badges,
        streak: progress.streak,
      };
    } catch (error) {
      console.error('Error getting journey stats:', error);
      return {
        totalMilestones: this.milestones.length,
        completedMilestones: 0,
        currentMilestone: 'profile-setup',
        completionPercentage: 0,
        totalPoints: 0,
        badges: [],
        streak: 0,
      };
    }
  }
}

export const onboardingService = new OnboardingService();
