'use client';

import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  MessageCircle, 
  BookOpen, 
  Users, 
  Globe, 
  Zap, 
  Shield,
  ArrowRight,
  CheckCircle
} from 'lucide-react';
import Link from 'next/link';

export default function LocalePage() {
  const t = useTranslations();

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 dark:from-gray-900 dark:to-gray-800">
      {/* Header */}
      <header className="container mx-auto px-4 py-6">
        <nav className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <MessageCircle className="h-8 w-8 text-green-600" />
            <span className="text-2xl font-bold text-gray-900 dark:text-white">Sahayak</span>
          </div>
          <div className="flex items-center space-x-4">
            <Link href="/en/sign-in">
              <Button variant="ghost">Sign In</Button>
            </Link>
            <Link href="/en/sign-up">
              <Button>Get Started</Button>
            </Link>
          </div>
        </nav>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20 text-center">
        <Badge variant="secondary" className="mb-4">
          AI-Powered Student Support
        </Badge>
        <h1 className="text-5xl font-bold text-gray-900 dark:text-white mb-6">
          Your Multilingual
          <span className="text-green-600"> Academic Assistant</span>
        </h1>
        <p className="text-xl text-gray-600 dark:text-gray-300 mb-8 max-w-3xl mx-auto">
          Get instant help with admissions, course selection, academic guidance, and more. 
          Available in multiple languages with 24/7 support.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/en/sign-up">
            <Button size="lg" className="w-full sm:w-auto">
              Start Free Trial
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
          <Link href="/en/dashboard">
            <Button variant="outline" size="lg" className="w-full sm:w-auto">
              View Demo
            </Button>
          </Link>
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-4 py-20">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
            Everything You Need for Academic Success
          </h2>
          <p className="text-lg text-gray-600 dark:text-gray-300">
            Comprehensive support for all your educational needs
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          <Card>
            <CardHeader>
              <MessageCircle className="h-8 w-8 text-green-600 mb-2" />
              <CardTitle>AI Chat Support</CardTitle>
              <CardDescription>
                Get instant answers to your questions with our intelligent chatbot
              </CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <BookOpen className="h-8 w-8 text-blue-600 mb-2" />
              <CardTitle>Course Guidance</CardTitle>
              <CardDescription>
                Personalized recommendations for courses and academic paths
              </CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <Users className="h-8 w-8 text-purple-600 mb-2" />
              <CardTitle>Admissions Help</CardTitle>
              <CardDescription>
                Expert guidance through the application and admission process
              </CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <Globe className="h-8 w-8 text-orange-600 mb-2" />
              <CardTitle>Multilingual Support</CardTitle>
              <CardDescription>
                Available in English, Hindi, Spanish, French, Arabic, and Chinese
              </CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <Zap className="h-8 w-8 text-yellow-600 mb-2" />
              <CardTitle>24/7 Availability</CardTitle>
              <CardDescription>
                Get help whenever you need it, day or night
              </CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <Shield className="h-8 w-8 text-red-600 mb-2" />
              <CardTitle>Secure & Private</CardTitle>
              <CardDescription>
                Your data is protected with enterprise-grade security
              </CardDescription>
            </CardHeader>
          </Card>
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 py-20">
        <Card className="text-center bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800">
          <CardContent className="pt-8">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
              Ready to Get Started?
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-300 mb-8">
              Join thousands of students who are already using Sahayak for their academic success
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/en/sign-up">
                <Button size="lg" className="w-full sm:w-auto">
                  Create Free Account
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Footer */}
      <footer className="container mx-auto px-4 py-8 border-t border-gray-200 dark:border-gray-700">
        <div className="flex flex-col md:flex-row justify-between items-center">
          <div className="flex items-center space-x-2 mb-4 md:mb-0">
            <MessageCircle className="h-6 w-6 text-green-600" />
            <span className="text-lg font-semibold text-gray-900 dark:text-white">Sahayak</span>
          </div>
          <div className="flex space-x-6">
            <Link href="/en/privacy" className="text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white">
              Privacy Policy
            </Link>
            <Link href="/en/terms" className="text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white">
              Terms of Service
            </Link>
            <Link href="/en/contact" className="text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white">
              Contact
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
