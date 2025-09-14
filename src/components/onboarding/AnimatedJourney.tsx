'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { 
  CheckCircle, 
  Clock, 
  Lock, 
  User,
  FileText,
  CreditCard,
  BookOpen,
  Calendar,
  Settings,
  MessageCircle,
  Star,
  Trophy,
  Zap
} from 'lucide-react';
import { OnboardingMilestone } from '@/services/onboardingService';

interface AnimatedJourneyProps {
  milestones: OnboardingMilestone[];
  currentMilestone: string;
  onMilestoneClick: (milestoneId: string) => void;
  isAnimating?: boolean;
}

const iconMap = {
  User,
  FileText,
  CreditCard,
  BookOpen,
  Calendar,
  Settings,
  MessageCircle,
};

export function AnimatedJourney({ 
  milestones, 
  currentMilestone, 
  onMilestoneClick,
  isAnimating = false 
}: AnimatedJourneyProps) {
  const [studentPosition, setStudentPosition] = useState(0);
  const [isWalking, setIsWalking] = useState(false);

  // Calculate student position based on current milestone
  useEffect(() => {
    const currentIndex = milestones.findIndex(m => m.id === currentMilestone);
    if (currentIndex !== -1) {
      const targetPosition = (currentIndex / (milestones.length - 1)) * 100;
      
      if (isAnimating) {
        setIsWalking(true);
        setStudentPosition(targetPosition);
        
        // Stop walking animation after 2 seconds
        setTimeout(() => setIsWalking(false), 2000);
      } else {
        setStudentPosition(targetPosition);
      }
    }
  }, [currentMilestone, milestones, isAnimating]);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'current':
        return <Zap className="h-5 w-5 text-blue-500 animate-pulse" />;
      case 'pending':
        return <Clock className="h-5 w-5 text-yellow-500" />;
      case 'blocked':
        return <Lock className="h-5 w-5 text-red-500" />;
      default:
        return <Clock className="h-5 w-5 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'current':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
      case 'blocked':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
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

  return (
    <div className="w-full px-2">
      {/* Journey Path */}
      <div className="relative mb-20 px-4">
        {/* Background Path */}
        <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-sahayak-500 to-sahayak-600 rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${studentPosition}%` }}
            transition={{ duration: 2, ease: "easeInOut" }}
          />
        </div>

        {/* Student Avatar */}
        <motion.div
          className="absolute top-1/2 transform -translate-y-1/2 -translate-x-1/2"
          style={{ left: `${studentPosition}%` }}
          animate={isWalking ? {
            y: [-2, -8, -2],
            rotate: [0, 5, -5, 0]
          } : {}}
          transition={{
            duration: 0.6,
            repeat: isWalking ? Infinity : 0,
            ease: "easeInOut"
          }}
        >
          <div className="relative">
            <div className="w-8 h-8 bg-sahayak-500 rounded-full flex items-center justify-center shadow-lg">
              <User className="h-4 w-4 text-white" />
            </div>
            {isWalking && (
              <motion.div
                className="absolute -bottom-1 left-1/2 transform -translate-x-1/2"
                animate={{ opacity: [0, 1, 0] }}
                transition={{ duration: 0.3, repeat: Infinity }}
              >
                <div className="w-1 h-1 bg-sahayak-500 rounded-full"></div>
              </motion.div>
            )}
          </div>
        </motion.div>

        {/* Milestone Markers */}
        {milestones.map((milestone, index) => {
          const position = (index / (milestones.length - 1)) * 100;
          const IconComponent = iconMap[milestone.icon as keyof typeof iconMap] || User;
          
          return (
            <motion.div
              key={milestone.id}
              className="absolute top-1/2 transform -translate-y-1/2 -translate-x-1/2 cursor-pointer"
              style={{ left: `${position}%` }}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => onMilestoneClick(milestone.id)}
            >
              <div className={`
                w-12 h-12 rounded-full flex items-center justify-center shadow-lg transition-all duration-300
                ${milestone.status === 'completed' 
                  ? 'bg-green-500 text-white' 
                  : milestone.status === 'current'
                  ? 'bg-blue-500 text-white ring-4 ring-blue-200 dark:ring-blue-800'
                  : milestone.status === 'blocked'
                  ? 'bg-gray-400 text-white'
                  : 'bg-yellow-500 text-white'
                }
              `}>
                <IconComponent className="h-5 w-5" />
              </div>
              
              {/* Milestone Label */}
              <div className="absolute top-full mt-6 left-1/2 transform -translate-x-1/2 text-center">
                <div className="text-xs font-medium text-gray-700 dark:text-gray-300 whitespace-nowrap">
                  {milestone.title.split(' ')[0]}
                </div>
                {milestone.rewards?.points && (
                  <div className="text-xs text-sahayak-600 font-bold">
                    +{milestone.rewards.points}pts
                  </div>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Milestone Details */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 px-2 pt-12">
        {milestones.map((milestone) => {
          const IconComponent = iconMap[milestone.icon as keyof typeof iconMap] || User;
          
          return (
            <motion.div
              key={milestone.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: milestone.position * 0.1 }}
            >
              <Card 
                className={`
                  card-hover cursor-pointer transition-all duration-300
                  ${milestone.status === 'current' 
                    ? 'ring-2 ring-blue-500 shadow-lg' 
                    : milestone.status === 'completed'
                    ? 'ring-2 ring-green-500'
                    : ''
                  }
                `}
                onClick={() => onMilestoneClick(milestone.id)}
              >
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <div className={`
                        p-2 rounded-lg
                        ${milestone.status === 'completed' 
                          ? 'bg-green-100 dark:bg-green-900' 
                          : milestone.status === 'current'
                          ? 'bg-blue-100 dark:bg-blue-900'
                          : 'bg-gray-100 dark:bg-gray-900'
                        }
                      `}>
                        <IconComponent className={`
                          h-5 w-5
                          ${milestone.status === 'completed' 
                            ? 'text-green-600' 
                            : milestone.status === 'current'
                            ? 'text-blue-600'
                            : 'text-gray-600'
                          }
                        `} />
                      </div>
                      <div>
                        <h3 className="font-semibold text-sm">{milestone.title}</h3>
                        <p className="text-xs text-muted-foreground">
                          {milestone.estimatedTime}
                        </p>
                      </div>
                    </div>
                    {getStatusIcon(milestone.status)}
                  </div>

                  <p className="text-sm text-muted-foreground mb-3">
                    {milestone.description}
                  </p>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Badge className={getStatusColor(milestone.status)}>
                        {milestone.status}
                      </Badge>
                      <Badge className={getPriorityColor(milestone.priority)}>
                        {milestone.priority}
                      </Badge>
                    </div>
                    
                    {milestone.rewards && (
                      <div className="flex items-center space-x-1 text-xs text-sahayak-600">
                        <Star className="h-3 w-3" />
                        <span>{milestone.rewards.points}</span>
                      </div>
                    )}
                  </div>

                  {milestone.status === 'current' && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="mt-3"
                    >
                      <Button size="sm" className="w-full">
                        Continue Journey
                      </Button>
                    </motion.div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
