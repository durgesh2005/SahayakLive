'use client';

import { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  DollarSign, 
  Filter, 
  Download, 
  Search,
  RefreshCw,
  AlertTriangle
} from 'lucide-react';
import { FeesAdminTable } from '@/components/admin/fees/FeesAdminTable';
import { FeesRealtimeBadge } from '@/components/admin/fees/FeesRealtimeBadge';
import { Fee, FeeStatus, FeeCategory } from '@/lib/fees';

interface FeesFilters {
  search: string;
  status: FeeStatus | 'all';
  category: FeeCategory | 'all';
  dateRange: 'all' | '7d' | '30d' | '90d';
}

export default function AdminFeesPage() {
  const t = useTranslations();
  const [fees, setFees] = useState<Fee[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<FeesFilters>({
    search: '',
    status: 'all',
    category: 'all',
    dateRange: 'all'
  });
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    overdue: 0,
    paid: 0,
    totalAmount: 0
  });

  // Fetch fees data
  const fetchFees = async () => {
    try {
      setLoading(true);
      setError(null);

      const params = new URLSearchParams();
      if (filters.status !== 'all') params.append('status', filters.status);
      if (filters.category !== 'all') params.append('category', filters.category);
      
      // Add date range
      if (filters.dateRange !== 'all') {
        const now = new Date();
        const days = parseInt(filters.dateRange.replace('d', ''));
        const startDate = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
        params.append('startDate', startDate.toISOString());
      }

      params.append('limit', '100');

      const response = await fetch(`/api/admin/fees?${params.toString()}`, {
        credentials: 'include'
      });

      if (!response.ok) {
        throw new Error('Failed to fetch fees');
      }

      const result = await response.json();
      
      if (result.success) {
        const fetchedFees = result.data.fees;
        setFees(fetchedFees);
        
        // Calculate stats
        const newStats = {
          total: fetchedFees.length,
          pending: fetchedFees.filter((f: Fee) => f.status === 'pending').length,
          overdue: fetchedFees.filter((f: Fee) => f.status === 'overdue').length,
          paid: fetchedFees.filter((f: Fee) => f.status === 'paid').length,
          totalAmount: fetchedFees.reduce((sum: number, f: Fee) => sum + f.amount, 0)
        };
        setStats(newStats);
      } else {
        throw new Error(result.message || 'Failed to fetch fees');
      }
    } catch (err) {
      console.error('Error fetching fees:', err);
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  // Filter fees based on search
  const filteredFees = fees.filter(fee => {
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      return (
        fee.name.toLowerCase().includes(searchLower) ||
        fee.ownerId.toLowerCase().includes(searchLower) ||
        fee.description?.toLowerCase().includes(searchLower)
      );
    }
    return true;
  });

  useEffect(() => {
    fetchFees();
  }, [filters.status, filters.category, filters.dateRange]);

  const handleFilterChange = (key: keyof FeesFilters, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const handleExport = () => {
    // TODO: Implement CSV export
    console.log('Exporting fees data...');
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Fees Management</h1>
          <p className="text-muted-foreground">
            Manage student fees, payments, and financial records
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <FeesRealtimeBadge />
          <Button
            variant="outline"
            size="sm"
            onClick={fetchFees}
            disabled={loading}
          >
            <RefreshCw className={`mr-2 h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="mr-2 h-4 w-4" />
            Export
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-5">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900">
                <DollarSign className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{stats.total}</div>
                <div className="text-sm text-muted-foreground">Total Fees</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-lg bg-yellow-100 dark:bg-yellow-900">
                <AlertTriangle className="h-5 w-5 text-yellow-600" />
              </div>
              <div>
                <div className="text-2xl font-bold text-yellow-600">{stats.pending}</div>
                <div className="text-sm text-muted-foreground">Pending</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-lg bg-red-100 dark:bg-red-900">
                <AlertTriangle className="h-5 w-5 text-red-600" />
              </div>
              <div>
                <div className="text-2xl font-bold text-red-600">{stats.overdue}</div>
                <div className="text-sm text-muted-foreground">Overdue</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-lg bg-green-100 dark:bg-green-900">
                <DollarSign className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <div className="text-2xl font-bold text-green-600">{stats.paid}</div>
                <div className="text-sm text-muted-foreground">Paid</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div>
              <div className="text-lg font-bold">{formatCurrency(stats.totalAmount)}</div>
              <div className="text-sm text-muted-foreground">Total Amount</div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Filter className="mr-2 h-5 w-5" />
            Filters
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Search</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search fees, students..."
                  value={filters.search}
                  onChange={(e) => handleFilterChange('search', e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Status</label>
              <Select 
                value={filters.status} 
                onValueChange={(value) => handleFilterChange('status', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="paid">Paid</SelectItem>
                  <SelectItem value="overdue">Overdue</SelectItem>
                  <SelectItem value="waived">Waived</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Category</label>
              <Select 
                value={filters.category} 
                onValueChange={(value) => handleFilterChange('category', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  <SelectItem value="tuition">Tuition</SelectItem>
                  <SelectItem value="fees">Fees</SelectItem>
                  <SelectItem value="housing">Housing</SelectItem>
                  <SelectItem value="meal">Meal</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Date Range</label>
              <Select 
                value={filters.dateRange} 
                onValueChange={(value) => handleFilterChange('dateRange', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Time</SelectItem>
                  <SelectItem value="7d">Last 7 days</SelectItem>
                  <SelectItem value="30d">Last 30 days</SelectItem>
                  <SelectItem value="90d">Last 90 days</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Fees Table */}
      <Card>
        <CardHeader>
          <CardTitle>Fees ({filteredFees.length})</CardTitle>
          <CardDescription>
            Manage student fees and payments
          </CardDescription>
        </CardHeader>
        <CardContent>
          {error ? (
            <div className="text-center py-8">
              <div className="text-red-600 mb-2">{error}</div>
              <Button onClick={fetchFees} variant="outline">
                Try Again
              </Button>
            </div>
          ) : (
            <FeesAdminTable 
              fees={filteredFees} 
              loading={loading}
              onRefresh={fetchFees}
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
