import { getCurrentUser } from '@/lib/auth/server/getCurrentUser';
import { getUserRole } from '@/lib/auth/server/getUserRole';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Users, 
  DollarSign, 
  MessageCircle, 
  BarChart3,
  Settings,
  Shield,
  AlertTriangle,
  TrendingUp
} from 'lucide-react';
import Link from 'next/link';

interface AdminDashboardProps {
  params: { locale: string };
}

/**
 * Admin Dashboard - Server Component
 * Shows overview of admin capabilities and quick stats
 */
export default async function AdminDashboard({ params: { locale } }: AdminDashboardProps) {
  const currentUser = await getCurrentUser();
  const { role, source } = await getUserRole(currentUser?.uid);

  // Quick stats (these could be fetched from Firestore in a real implementation)
  const stats = {
    totalUsers: 1250,
    pendingFees: 45,
    activeTickets: 23,
    avgSentiment: 4.2
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Admin Dashboard</h1>
          <p className="text-muted-foreground">
            Manage student portal operations and analytics
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant={source === 'claims' ? 'default' : 'secondary'}>
            Role: {role} ({source})
          </Badge>
          <Badge variant="outline">
            <Shield className="mr-1 h-3 w-3" />
            Admin Access
          </Badge>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900">
                <Users className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{stats.totalUsers.toLocaleString()}</div>
                <div className="text-sm text-muted-foreground">Total Users</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-lg bg-red-100 dark:bg-red-900">
                <DollarSign className="h-5 w-5 text-red-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{stats.pendingFees}</div>
                <div className="text-sm text-muted-foreground">Pending Fees</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-lg bg-yellow-100 dark:bg-yellow-900">
                <MessageCircle className="h-5 w-5 text-yellow-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{stats.activeTickets}</div>
                <div className="text-sm text-muted-foreground">Active Tickets</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-lg bg-green-100 dark:bg-green-900">
                <TrendingUp className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{stats.avgSentiment}</div>
                <div className="text-sm text-muted-foreground">Avg Sentiment</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Admin Actions */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <DollarSign className="mr-2 h-5 w-5" />
              Fees Management
            </CardTitle>
            <CardDescription>
              Manage student fees, payments, and financial records
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <Link href={`/${locale}/admin/fees`}>
                <Button className="w-full">
                  View All Fees
                </Button>
              </Link>
              <p className="text-sm text-muted-foreground">
                {stats.pendingFees} pending payments require attention
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <BarChart3 className="mr-2 h-5 w-5" />
              Analytics
            </CardTitle>
            <CardDescription>
              Monitor AI performance and user engagement
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <Link href={`/${locale}/admin/analytics`}>
                <Button className="w-full">
                  View Analytics
                </Button>
              </Link>
              <p className="text-sm text-muted-foreground">
                Real-time sentiment and performance data
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Settings className="mr-2 h-5 w-5" />
              System Settings
            </CardTitle>
            <CardDescription>
              Configure portal settings and AI prompts
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="space-y-1">
                <Link href={`/${locale}/admin/knowledge`}>
                  <Button variant="outline" className="w-full justify-start">
                    Knowledge Base
                  </Button>
                </Link>
                <Link href={`/${locale}/admin/prompts`}>
                  <Button variant="outline" className="w-full justify-start">
                    AI Prompts
                  </Button>
                </Link>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* System Health */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <AlertTriangle className="mr-2 h-5 w-5" />
            System Health
          </CardTitle>
          <CardDescription>
            Current system status and alerts
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span>Firebase Connection</span>
              <Badge variant="default">Healthy</Badge>
            </div>
            <div className="flex items-center justify-between">
              <span>AI Services</span>
              <Badge variant="default">Operational</Badge>
            </div>
            <div className="flex items-center justify-between">
              <span>Background Jobs</span>
              <Badge variant="default">Running</Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
