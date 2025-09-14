'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Trophy, 
  Star, 
  Zap, 
  Target, 
  Award,
  Sparkles,
  CheckCircle
} from 'lucide-react';

interface ProgressCelebrationProps {
  isVisible: boolean;
  milestone: {
    title: string;
    points: number;
    badge?: string;
  };
  totalPoints: number;
  completionPercentage: number;
  onClose: () => void;
}

export function ProgressCelebration({ 
  isVisible, 
  milestone, 
  totalPoints, 
  completionPercentage,
  onClose 
}: ProgressCelebrationProps) {
  if (!isVisible) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.8, opacity: 0 }}
          transition={{ type: "spring", duration: 0.5 }}
          className="bg-white dark:bg-gray-900 rounded-lg p-8 max-w-md mx-4 shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Celebration Animation */}
          <div className="text-center mb-6">
            <motion.div
              animate={{ 
                rotate: [0, 10, -10, 0],
                scale: [1, 1.1, 1]
              }}
              transition={{ 
                duration: 0.6,
                repeat: 3,
                ease: "easeInOut"
              }}
              className="inline-block"
            >
              <Trophy className="h-16 w-16 text-yellow-500 mx-auto mb-4" />
            </motion.div>
            
            <motion.h2
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="text-2xl font-bold text-gray-900 dark:text-white mb-2"
            >
              Milestone Complete! 🎉
            </motion.h2>
            
            <motion.p
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="text-gray-600 dark:text-gray-300"
            >
              You've completed: <strong>{milestone.title}</strong>
            </motion.p>
          </div>

          {/* Rewards */}
          <Card className="mb-6">
            <CardContent className="p-4">
              <h3 className="font-semibold mb-3 flex items-center">
                <Sparkles className="h-4 w-4 mr-2 text-yellow-500" />
                Rewards Earned
              </h3>
              
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Star className="h-4 w-4 text-yellow-500" />
                    <span className="text-sm">Points</span>
                  </div>
                  <Badge variant="outline" className="text-sahayak-600">
                    +{milestone.points}
                  </Badge>
                </div>
                
                {milestone.badge && (
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Award className="h-4 w-4 text-blue-500" />
                      <span className="text-sm">Badge</span>
                    </div>
                    <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300">
                      {milestone.badge}
                    </Badge>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Progress Update */}
          <Card className="mb-6">
            <CardContent className="p-4">
              <h3 className="font-semibold mb-3 flex items-center">
                <Target className="h-4 w-4 mr-2 text-green-500" />
                Journey Progress
              </h3>
              
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm">Total Points</span>
                  <span className="font-semibold text-sahayak-600">
                    {totalPoints}
                  </span>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-sm">Completion</span>
                  <span className="font-semibold text-green-600">
                    {completionPercentage}%
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Action Button */}
          <motion.button
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
            onClick={onClose}
            className="w-full bg-sahayak-600 hover:bg-sahayak-700 text-white font-semibold py-3 px-4 rounded-lg transition-colors"
          >
            Continue Journey
          </motion.button>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
