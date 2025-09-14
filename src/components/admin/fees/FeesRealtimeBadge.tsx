'use client';

import { useState, useEffect } from 'react';
import { Badge } from '@/components/ui/badge';
import { onSnapshot, collection, query, where, orderBy, limit } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Wifi, WifiOff } from 'lucide-react';

export function FeesRealtimeBadge() {
  const [isConnected, setIsConnected] = useState(false);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);
  const [updateCount, setUpdateCount] = useState(0);

  useEffect(() => {
    // Subscribe to recent fee updates (last 24 hours)
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    
    const feesQuery = query(
      collection(db, 'fees'),
      where('updatedAt', '>=', oneDayAgo),
      orderBy('updatedAt', 'desc'),
      limit(50)
    );

    const unsubscribe = onSnapshot(
      feesQuery,
      (snapshot) => {
        setIsConnected(true);
        setLastUpdate(new Date());
        
        // Count actual changes (not initial load)
        if (updateCount > 0) {
          const changes = snapshot.docChanges();
          if (changes.length > 0) {
            setUpdateCount(prev => prev + changes.length);
          }
        } else {
          setUpdateCount(1); // Initial load
        }
      },
      (error) => {
        console.error('Realtime fees subscription error:', error);
        setIsConnected(false);
      }
    );

    return () => unsubscribe();
  }, [updateCount]);

  const formatLastUpdate = () => {
    if (!lastUpdate) return 'Never';
    
    const now = new Date();
    const diffMs = now.getTime() - lastUpdate.getTime();
    const diffSecs = Math.floor(diffMs / 1000);
    const diffMins = Math.floor(diffSecs / 60);
    
    if (diffSecs < 60) {
      return `${diffSecs}s ago`;
    } else if (diffMins < 60) {
      return `${diffMins}m ago`;
    } else {
      return lastUpdate.toLocaleTimeString();
    }
  };

  return (
    <div className="flex items-center space-x-2">
      <Badge 
        variant={isConnected ? 'default' : 'destructive'}
        className="flex items-center space-x-1"
      >
        {isConnected ? (
          <Wifi className="h-3 w-3" />
        ) : (
          <WifiOff className="h-3 w-3" />
        )}
        <span>
          {isConnected ? 'Live' : 'Offline'}
        </span>
      </Badge>
      
      {lastUpdate && (
        <div className="text-xs text-muted-foreground">
          Updated {formatLastUpdate()}
        </div>
      )}
    </div>
  );
}
