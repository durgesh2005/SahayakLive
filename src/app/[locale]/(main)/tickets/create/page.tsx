'use client';

import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2, LogIn, ArrowLeft } from 'lucide-react';
import TicketForm from '@/components/tickets/TicketForm';

export default function CreateTicketPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  // Show loading state while checking authentication
  if (authLoading) {
    return (
      <div className="flex h-[calc(100vh-4rem)] items-center justify-center">
        <div className="flex items-center space-x-2">
          <Loader2 className="h-6 w-6 animate-spin" />
          <span>Loading...</span>
        </div>
      </div>
    );
  }

  // Show login prompt if user is not authenticated
  if (!user) {
    return (
      <div className="flex h-[calc(100vh-4rem)] items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="p-6 text-center">
            <div className="mb-4">
              <LogIn className="h-12 w-12 text-sahayak-600 mx-auto mb-2" />
              <h2 className="text-xl font-semibold mb-2">Sign In Required</h2>
              <p className="text-muted-foreground">
                Please sign in to create a support ticket
              </p>
            </div>
            <div className="space-y-2">
              <Button
                onClick={() => router.push('/auth/sign-in')}
                className="w-full"
              >
                Sign In
              </Button>
              <Button
                variant="outline"
                onClick={() => router.push('/auth/sign-up')}
                className="w-full"
              >
                Create Account
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-background">
      {/* Header */}
      <div className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 p-4">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => router.back()}
              className="flex items-center space-x-2"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back</span>
            </Button>
            <div>
              <h1 className="text-2xl font-bold">Create Support Ticket</h1>
              <p className="text-muted-foreground">
                Get help with your academic or administrative needs
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Form Content */}
      <div className="py-8">
        <TicketForm />
      </div>
    </div>
  );
}
