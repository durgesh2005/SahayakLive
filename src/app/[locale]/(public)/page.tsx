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

export default function LandingPage() {
  const t = useTranslations();

  const features = [
    {
      icon: MessageCircle,
      title: 'AI-Powered Chat',
      description: 'Get instant answers to your academic questions with our intelligent AI assistant.',
    },
    {
      icon: BookOpen,
      title: 'Knowledge Base',
      description: 'Access comprehensive information about admissions, fees, and academic policies.',
    },
    {
      icon: Users,
      title: 'Student Support',
      description: '24/7 support for all your academic and administrative needs.',
    },
    {
      icon: Globe,
      title: 'Multilingual',
      description: 'Available in 6 languages including Hindi, Spanish, French, Arabic, and Chinese.',
    },
    {
      icon: Zap,
      title: 'Fast & Reliable',
      description: 'Lightning-fast responses with 99.9% uptime guarantee.',
    },
    {
      icon: Shield,
      title: 'Secure & Private',
      description: 'Your data is protected with enterprise-grade security.',
    },
  ];

  const stats = [
    { label: 'Students Helped', value: '10,000+' },
    { label: 'Questions Answered', value: '50,000+' },
    { label: 'Languages Supported', value: '6' },
    { label: 'Response Time', value: '< 2s' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-sahayak-50 to-white dark:from-sahayak-950 dark:to-gray-900">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm dark:bg-gray-900/80">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="h-8 w-8 rounded-lg bg-sahayak-600 flex items-center justify-center">
                <MessageCircle className="h-5 w-5 text-white" />
              </div>
              <span className="text-xl font-bold gradient-text">Sahayak</span>
            </div>
            <div className="flex items-center space-x-4">
              <Link href="/en/auth/sign-in">
                <Button variant="ghost">Sign In</Button>
              </Link>
              <Link href="/en/auth/sign-up">
                <Button>Get Started</Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20">
        <div className="container mx-auto px-4 text-center">
          <Badge variant="secondary" className="mb-4">
            🚀 Now Available in 6 Languages
          </Badge>
          <h1 className="text-5xl font-bold tracking-tight mb-6">
            Your AI-Powered{' '}
            <span className="gradient-text">Student Support</span>{' '}
            Companion
          </h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Get instant answers to your academic questions, manage your schedule, 
            track fees, and access comprehensive support in your preferred language.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/en/auth/sign-up">
              <Button size="lg" className="w-full sm:w-auto">
                Start Free Trial
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
            <Link href="/en/demo">
              <Button variant="outline" size="lg" className="w-full sm:w-auto">
                View Demo
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-white/50 dark:bg-gray-800/50">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-3xl font-bold text-sahayak-600 mb-2">
                  {stat.value}
                </div>
                <div className="text-sm text-muted-foreground">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold mb-4">
              Everything You Need for Academic Success
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Our comprehensive platform provides all the tools and support 
              you need to excel in your academic journey.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <Card key={index} className="card-hover">
                <CardHeader>
                  <div className="h-12 w-12 rounded-lg bg-sahayak-100 dark:bg-sahayak-900 flex items-center justify-center mb-4">
                    <feature.icon className="h-6 w-6 text-sahayak-600" />
                  </div>
                  <CardTitle className="text-xl">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-base">
                    {feature.description}
                  </CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-sahayak-600 text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">
            Ready to Transform Your Academic Experience?
          </h2>
          <p className="text-xl mb-8 opacity-90 max-w-2xl mx-auto">
            Join thousands of students who are already using Sahayak to 
            streamline their academic journey.
          </p>
          <Link href="/en/auth/sign-up">
            <Button size="lg" variant="secondary">
              Get Started Today
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t bg-white/80 backdrop-blur-sm dark:bg-gray-900/80">
        <div className="container mx-auto px-4 py-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center space-x-2 mb-4 md:mb-0">
              <div className="h-6 w-6 rounded bg-sahayak-600 flex items-center justify-center">
                <MessageCircle className="h-4 w-4 text-white" />
              </div>
              <span className="font-semibold">Sahayak</span>
            </div>
            <div className="flex space-x-6 text-sm text-muted-foreground">
              <Link href="/en/privacy" className="hover:text-foreground">
                Privacy Policy
              </Link>
              <Link href="/en/terms" className="hover:text-foreground">
                Terms of Service
              </Link>
              <Link href="/en/contact" className="hover:text-foreground">
                Contact
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
