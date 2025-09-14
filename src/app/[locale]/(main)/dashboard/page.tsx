'use client';

import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  MessageCircle, 
  Calendar, 
  CreditCard, 
  Ticket as TicketIcon, 
  Clock, 
  CheckCircle,
  AlertCircle,
  TrendingUp,
  Users,
  BookOpen,
  ArrowRight,
  Plus
} from 'lucide-react';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
// import { dashboardService, DashboardStats, Ticket, Event, UserProfile } from '@/services/dashboardService';

// Temporary interfaces for testing
interface DashboardStats {
  activeTickets: number;
  upcomingEvents: number;
  messages: number;
  completionRate: number;
}

interface Ticket {
  id: string;
  title: string;
  status: 'open' | 'in-progress' | 'closed';
  priority: 'low' | 'medium' | 'high';
  createdAt: any;
  assignedTo?: string;
}

interface Event {
  id: string;
  title: string;
  date: any;
  type: 'exam' | 'deadline' | 'event' | 'meeting' | 'personal';
  location: string;
}

interface UserProfile {
  firstName?: string;
  avatar?: string;
}

export default function DashboardPage() {
  const t = useTranslations();
  const { user, profile } = useAuth();
  
  // State for dashboard data
  const [stats, setStats] = useState<DashboardStats>({
    activeTickets: 0,
    upcomingEvents: 0,
    messages: 0,
    completionRate: 0
  });
  const [recentTickets, setRecentTickets] = useState<Ticket[]>([]);
  const [upcomingEvents, setUpcomingEvents] = useState<Event[]>([]);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  // Simplified data loading for testing
  useEffect(() => {
    const loadDummyData = () => {
      console.log('Loading dashboard data for user:', user?.uid);
      
      // Set dummy data for testing
      setStats({
        activeTickets: 2,
        upcomingEvents: 3,
        messages: 5,
        completionRate: 85
      });
      
      setRecentTickets([
        {
          id: 'ticket-1',
          title: 'Need help with course registration',
          status: 'open',
          priority: 'medium',
          createdAt: new Date(),
          assignedTo: 'Support Team'
        },
        {
          id: 'ticket-2', 
          title: 'Fee payment issue',
          status: 'in-progress',
          priority: 'high',
          createdAt: new Date(),
          assignedTo: 'Finance Team'
        }
      ]);
      
      setUpcomingEvents([
        {
          id: 'event-1',
          title: 'Mathematics Exam',
          date: new Date(),
          type: 'exam',
          location: 'Room 101'
        },
        {
          id: 'event-2',
          title: 'Project Deadline',
          date: new Date(),
          type: 'deadline', 
          location: 'Online Submission'
        }
      ]);
      
      setUserProfile({
        firstName: user?.displayName?.split(' ')[0] || 'Student',
        avatar: user?.photoURL || ''
      });
      
      setLoading(false);
    };

    if (user?.uid) {
      loadDummyData();
    } else {
      setLoading(false);
    }
  }, [user?.uid]);

  const quickActions = [
    {
      title: t('dashboard.admissions'),
      description: 'Check admission status and requirements',
      icon: BookOpen,
      href: '/en/admissions',
      color: 'bg-blue-500',
    },
    {
      title: t('dashboard.fees'),
      description: 'View and pay your fees',
      icon: CreditCard,
      href: '/en/fees',
      color: 'bg-green-500',
    },
    {
      title: t('dashboard.schedule'),
      description: 'View your class schedule',
      icon: Calendar,
      href: '/en/schedule',
      color: 'bg-purple-500',
    },
    {
      title: t('dashboard.support'),
      description: 'Get help and support',
      icon: MessageCircle,
      href: '/en/chat',
      color: 'bg-orange-500',
    },
  ];

  // Dynamic stats based on real data
  const statsData = [
    {
      title: 'Active Tickets',
      value: stats.activeTickets.toString(),
      change: stats.activeTickets > 0 ? `${stats.activeTickets} open` : 'No active tickets',
      icon: TicketIcon,
      color: 'text-blue-600',
    },
    {
      title: 'Upcoming Events',
      value: stats.upcomingEvents.toString(),
      change: stats.upcomingEvents > 0 ? `${stats.upcomingEvents} this week` : 'No upcoming events',
      icon: Calendar,
      color: 'text-green-600',
    },
    {
      title: 'Messages',
      value: stats.messages.toString(),
      change: stats.messages > 0 ? `${stats.messages} this month` : 'No recent messages',
      icon: MessageCircle,
      color: 'text-purple-600',
    },
    {
      title: 'Completion Rate',
      value: `${stats.completionRate}%`,
      change: stats.completionRate > 0 ? `${stats.completionRate}% resolved` : 'No tickets yet',
      icon: TrendingUp,
      color: 'text-orange-600',
    },
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
      case 'in-progress':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
      case 'closed':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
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

  const getEventIcon = (type: string) => {
    switch (type) {
      case 'exam':
        return <AlertCircle className="h-4 w-4 text-red-500" />;
      case 'deadline':
        return <Clock className="h-4 w-4 text-orange-500" />;
      case 'event':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      default:
        return <Calendar className="h-4 w-4 text-blue-500" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            {t('dashboard.welcome')}, {userProfile?.firstName || user?.displayName || 'Student'}! 👋
          </h1>
          <p className="text-muted-foreground">
            Here's what's happening with your academic journey today.
          </p>
        </div>
        <div className="flex items-center space-x-2">
          {/* Disabled Debug Button for Testing */}
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => {
              console.log('Debug button clicked - dashboard service temporarily disabled');
            }}
            disabled={loading}
          >
            Debug Events
          </Button>
          <Avatar className="h-10 w-10">
            <AvatarImage src={userProfile?.avatar || user?.photoURL || ""} alt={userProfile?.firstName || user?.displayName || "User"} />
            <AvatarFallback>
              {userProfile?.firstName?.[0] || user?.displayName?.[0] || user?.email?.[0] || 'U'}
            </AvatarFallback>
          </Avatar>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {statsData.map((stat, index) => (
          <Card key={index}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {stat.title}
              </CardTitle>
              <stat.icon className={`h-4 w-4 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className="text-xs text-muted-foreground">
                {stat.change}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick Actions */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-semibold tracking-tight">
            {t('dashboard.quickActions')}
          </h2>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {quickActions.map((action, index) => (
            <Card key={index} className="card-hover cursor-pointer">
              <Link href={action.href}>
                <CardHeader className="pb-3">
                  <div className="flex items-center space-x-3">
                    <div className={`p-2 rounded-lg ${action.color}`}>
                      <action.icon className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <CardTitle className="text-lg">{action.title}</CardTitle>
                      <CardDescription className="text-sm">
                        {action.description}
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="flex items-center text-sm text-muted-foreground">
                    <span>Get started</span>
                    <ArrowRight className="ml-1 h-3 w-3" />
                  </div>
                </CardContent>
              </Link>
            </Card>
          ))}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Tickets */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>{t('dashboard.recentTickets')}</CardTitle>
              <Link href="/en/tickets">
                <Button variant="outline" size="sm">
                  View All
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {loading ? (
                <div className="text-center py-4 text-muted-foreground">
                  Loading tickets...
                </div>
              ) : recentTickets.length > 0 ? (
                recentTickets.map((ticket) => (
                  <div key={ticket.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        <h4 className="font-medium text-sm">{ticket.title}</h4>
                        <Badge className={getStatusColor(ticket.status)}>
                          {ticket.status}
                        </Badge>
                        <Badge className={getPriorityColor(ticket.priority)}>
                          {ticket.priority}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {ticket.id} • Just now • {ticket.assignedTo || 'Unassigned'}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-4 text-muted-foreground">
                  No recent tickets found
                </div>
              )}
            </div>
            <div className="mt-4">
              <Link href="/en/tickets/create">
                <Button variant="outline" size="sm" className="w-full">
                  <Plus className="mr-2 h-4 w-4" />
                  Create New Ticket
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Upcoming Events */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>{t('dashboard.upcomingEvents')}</CardTitle>
              <Link href="/en/schedule">
                <Button variant="outline" size="sm">
                  View All
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {loading ? (
                <div className="text-center py-4 text-muted-foreground">
                  Loading events...
                </div>
              ) : upcomingEvents.length > 0 ? (
                upcomingEvents.map((event) => (
                  <div key={event.id} className="flex items-start space-x-3 p-3 border rounded-lg">
                    <div className="flex-shrink-0 mt-0.5">
                      {getEventIcon(event.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-sm mb-1">{event.title}</h4>
                      <p className="text-xs text-muted-foreground mb-1">
                        Today, 2:00 PM
                      </p>
                      <p className="text-xs text-muted-foreground">
                        📍 {event.location}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-4 text-muted-foreground">
                  No upcoming events found
                </div>
              )}
            </div>
            <div className="mt-4">
              <Link href="/en/schedule">
                <Button variant="outline" size="sm" className="w-full">
                  <Calendar className="mr-2 h-4 w-4" />
                  View Full Schedule
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
