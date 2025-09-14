'use client';

import { useTranslations } from 'next-intl';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  CreditCard, 
  DollarSign, 
  Calendar, 
  AlertCircle,
  CheckCircle,
  Clock,
  Download,
  Eye,
  Plus
} from 'lucide-react';

interface FeeItem {
  id: string;
  name: string;
  amount: number;
  dueDate: string;
  status: 'paid' | 'pending' | 'overdue';
  category: 'tuition' | 'fees' | 'housing' | 'meal' | 'other';
  description?: string;
  paymentMethod?: string;
  paidDate?: string;
}

interface PaymentMethod {
  id: string;
  type: 'credit_card' | 'bank_transfer' | 'scholarship' | 'loan';
  name: string;
  lastFour?: string;
  expiryDate?: string;
  isDefault: boolean;
}

export default function FeesPage() {
  const t = useTranslations();

  const feeItems: FeeItem[] = [
    {
      id: '1',
      name: 'Tuition - Spring 2024',
      amount: 15000,
      dueDate: '2024-02-15',
      status: 'pending',
      category: 'tuition',
      description: 'Full semester tuition for undergraduate program',
    },
    {
      id: '2',
      name: 'Student Activity Fee',
      amount: 150,
      dueDate: '2024-02-15',
      status: 'pending',
      category: 'fees',
      description: 'Annual student activity and recreation fee',
    },
    {
      id: '3',
      name: 'Technology Fee',
      amount: 200,
      dueDate: '2024-02-15',
      status: 'pending',
      category: 'fees',
      description: 'Technology and computer lab access fee',
    },
    {
      id: '4',
      name: 'Housing - Spring 2024',
      amount: 3500,
      dueDate: '2024-01-15',
      status: 'paid',
      category: 'housing',
      description: 'On-campus housing for spring semester',
      paymentMethod: 'Credit Card ending in 1234',
      paidDate: '2024-01-10',
    },
    {
      id: '5',
      name: 'Meal Plan - Spring 2024',
      amount: 2500,
      dueDate: '2024-01-15',
      status: 'paid',
      category: 'meal',
      description: 'Unlimited meal plan for spring semester',
      paymentMethod: 'Bank Transfer',
      paidDate: '2024-01-08',
    },
    {
      id: '6',
      name: 'Library Fine',
      amount: 25,
      dueDate: '2024-01-30',
      status: 'overdue',
      category: 'other',
      description: 'Late return fine for borrowed books',
    },
  ];

  const paymentMethods: PaymentMethod[] = [
    {
      id: '1',
      type: 'credit_card',
      name: 'Visa ending in 1234',
      lastFour: '1234',
      expiryDate: '12/25',
      isDefault: true,
    },
    {
      id: '2',
      type: 'bank_transfer',
      name: 'Bank Account - Chase',
      isDefault: false,
    },
    {
      id: '3',
      type: 'scholarship',
      name: 'Merit Scholarship',
      isDefault: false,
    },
  ];

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'paid':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'pending':
        return <Clock className="h-5 w-5 text-yellow-500" />;
      case 'overdue':
        return <AlertCircle className="h-5 w-5 text-red-500" />;
      default:
        return <Clock className="h-5 w-5 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
      case 'overdue':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'tuition':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
      case 'fees':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300';
      case 'housing':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'meal':
        return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300';
      case 'other':
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
    }
  };

  const getPaymentMethodIcon = (type: string) => {
    switch (type) {
      case 'credit_card':
        return <CreditCard className="h-4 w-4" />;
      case 'bank_transfer':
        return <DollarSign className="h-4 w-4" />;
      case 'scholarship':
        return <CheckCircle className="h-4 w-4" />;
      case 'loan':
        return <DollarSign className="h-4 w-4" />;
      default:
        return <CreditCard className="h-4 w-4" />;
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const totalDue = feeItems
    .filter(item => item.status === 'pending' || item.status === 'overdue')
    .reduce((sum, item) => sum + item.amount, 0);

  const totalPaid = feeItems
    .filter(item => item.status === 'paid')
    .reduce((sum, item) => sum + item.amount, 0);

  const overdueAmount = feeItems
    .filter(item => item.status === 'overdue')
    .reduce((sum, item) => sum + item.amount, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            {t('fees.title')}
          </h1>
          <p className="text-muted-foreground">
            Manage your tuition, fees, and payment methods.
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline" size="sm">
            <Download className="mr-2 h-4 w-4" />
            Download Statement
          </Button>
          <Button size="sm">
            <Plus className="mr-2 h-4 w-4" />
            Add Payment Method
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-lg bg-red-100 dark:bg-red-900">
                <AlertCircle className="h-5 w-5 text-red-600" />
              </div>
              <div>
                <div className="text-2xl font-bold text-red-600">
                  {formatCurrency(totalDue)}
                </div>
                <div className="text-sm text-muted-foreground">
                  {t('fees.totalDue')}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-lg bg-green-100 dark:bg-green-900">
                <CheckCircle className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <div className="text-2xl font-bold text-green-600">
                  {formatCurrency(totalPaid)}
                </div>
                <div className="text-sm text-muted-foreground">
                  {t('fees.paid')}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-lg bg-yellow-100 dark:bg-yellow-900">
                <Clock className="h-5 w-5 text-yellow-600" />
              </div>
              <div>
                <div className="text-2xl font-bold text-yellow-600">
                  {formatCurrency(overdueAmount)}
                </div>
                <div className="text-sm text-muted-foreground">
                  {t('fees.overdue')}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900">
                <CreditCard className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">
                  {paymentMethods.length}
                </div>
                <div className="text-sm text-muted-foreground">
                  Payment Methods
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Fee Items */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Fee Breakdown</CardTitle>
              <CardDescription>
                Detailed breakdown of all fees and payments
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {feeItems.map((item) => (
                  <div key={item.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-start space-x-3">
                      <div className="flex-shrink-0 mt-1">
                        {getStatusIcon(item.status)}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-1">
                          <h4 className="font-medium">{item.name}</h4>
                          <Badge className={getStatusColor(item.status)}>
                            {item.status}
                          </Badge>
                          <Badge className={getCategoryColor(item.category)}>
                            {item.category}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mb-2">
                          {item.description}
                        </p>
                        <div className="flex items-center space-x-4 text-xs text-muted-foreground">
                          <div className="flex items-center">
                            <Calendar className="mr-1 h-3 w-3" />
                            Due: {formatDate(item.dueDate)}
                          </div>
                          {item.paymentMethod && (
                            <div className="flex items-center">
                              <CreditCard className="mr-1 h-3 w-3" />
                              {item.paymentMethod}
                            </div>
                          )}
                          {item.paidDate && (
                            <div className="flex items-center">
                              <CheckCircle className="mr-1 h-3 w-3" />
                              Paid: {formatDate(item.paidDate)}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-semibold">
                        {formatCurrency(item.amount)}
                      </div>
                      {item.status === 'pending' && (
                        <Button size="sm" className="mt-2">
                          {t('fees.payNow')}
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Payment Methods */}
        <div>
          <Card>
            <CardHeader>
              <CardTitle>{t('fees.paymentMethods')}</CardTitle>
              <CardDescription>
                Manage your payment methods and preferences
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {paymentMethods.map((method) => (
                  <div key={method.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 rounded-lg bg-sahayak-100 dark:bg-sahayak-900">
                        {getPaymentMethodIcon(method.type)}
                      </div>
                      <div>
                        <div className="font-medium text-sm">{method.name}</div>
                        {method.lastFour && (
                          <div className="text-xs text-muted-foreground">
                            Expires {method.expiryDate}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      {method.isDefault && (
                        <Badge variant="secondary" className="text-xs">
                          Default
                        </Badge>
                      )}
                      <Button variant="ghost" size="sm">
                        <Eye className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
              <Button variant="outline" className="w-full mt-4">
                <Plus className="mr-2 h-4 w-4" />
                Add New Payment Method
              </Button>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card className="mt-6">
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button variant="outline" className="w-full justify-start">
                <Download className="mr-2 h-4 w-4" />
                Download Tax Documents
              </Button>
              <Button variant="outline" className="w-full justify-start">
                <Eye className="mr-2 h-4 w-4" />
                View Payment History
              </Button>
              <Button variant="outline" className="w-full justify-start">
                <Calendar className="mr-2 h-4 w-4" />
                Set Up Auto-Pay
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
