'use client';

import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, CheckCircle, AlertCircle, Ticket, Send } from 'lucide-react';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';

interface TicketFormData {
  title: string;
  description: string;
  category: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  attachments?: File[];
}

const TICKET_CATEGORIES = [
  { value: 'academic', label: 'Academic Support', description: 'Course-related questions, assignments, grades' },
  { value: 'administrative', label: 'Administrative', description: 'Enrollment, fees, documents, registration' },
  { value: 'technical', label: 'Technical Support', description: 'Platform issues, login problems, bugs' },
  { value: 'financial', label: 'Financial Aid', description: 'Scholarships, loans, payment plans' },
  { value: 'housing', label: 'Housing & Campus', description: 'Dormitory, facilities, campus services' },
  { value: 'other', label: 'Other', description: 'General inquiries and other topics' },
];

const PRIORITY_LEVELS = [
  { value: 'low', label: 'Low', color: 'bg-green-100 text-green-800', description: 'General inquiry, no rush' },
  { value: 'medium', label: 'Medium', color: 'bg-yellow-100 text-yellow-800', description: 'Standard request' },
  { value: 'high', label: 'High', color: 'bg-orange-100 text-orange-800', description: 'Important, needs attention' },
  { value: 'urgent', label: 'Urgent', color: 'bg-red-100 text-red-800', description: 'Critical issue, immediate help needed' },
];

export default function TicketForm() {
  const { user } = useAuth();
  const router = useRouter();
  const [formData, setFormData] = useState<TicketFormData>({
    title: '',
    description: '',
    category: '',
    priority: 'medium',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const handleInputChange = (field: keyof TicketFormData, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));
    // Clear error when user starts typing
    if (submitStatus === 'error') {
      setSubmitStatus('idle');
      setErrorMessage('');
    }
  };

  const validateForm = (): boolean => {
    if (!formData.title.trim()) {
      setErrorMessage('Please enter a ticket title');
      setSubmitStatus('error');
      return false;
    }
    if (!formData.description.trim()) {
      setErrorMessage('Please enter a description');
      setSubmitStatus('error');
      return false;
    }
    if (!formData.category) {
      setErrorMessage('Please select a category');
      setSubmitStatus('error');
      return false;
    }
    if (formData.title.length < 5) {
      setErrorMessage('Title must be at least 5 characters long');
      setSubmitStatus('error');
      return false;
    }
    if (formData.description.length < 20) {
      setErrorMessage('Description must be at least 20 characters long');
      setSubmitStatus('error');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user) {
      setErrorMessage('Please sign in to create a ticket');
      setSubmitStatus('error');
      return;
    }

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    setSubmitStatus('idle');

    try {
      // Create ticket data
      const ticketData = {
        studentId: user.uid,
        studentEmail: user.email,
        studentName: user.displayName || 'Anonymous',
        title: formData.title.trim(),
        description: formData.description.trim(),
        category: formData.category,
        priority: formData.priority,
        status: 'open',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        assignedTo: null,
        assignedAt: null,
        resolvedAt: null,
        resolution: null,
        tags: [],
        attachments: [],
        // Analytics fields
        responseTime: null,
        satisfactionRating: null,
        feedback: null,
      };

      // Submit to Firestore
      const docRef = await addDoc(collection(db, 'tickets'), ticketData);
      
      console.log('Ticket created with ID:', docRef.id);
      
      setSubmitStatus('success');
      
      // Reset form after successful submission
      setTimeout(() => {
        setFormData({
          title: '',
          description: '',
          category: '',
          priority: 'medium',
        });
        setSubmitStatus('idle');
        // Optionally redirect to tickets list
        // router.push('/tickets');
      }, 2000);

    } catch (error) {
      console.error('Error creating ticket:', error);
      setErrorMessage('Failed to create ticket. Please try again.');
      setSubmitStatus('error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const selectedCategory = TICKET_CATEGORIES.find(cat => cat.value === formData.category);
  const selectedPriority = PRIORITY_LEVELS.find(pri => pri.value === formData.priority);

  return (
    <div className="max-w-2xl mx-auto p-6">
      <Card>
        <CardHeader>
          <div className="flex items-center space-x-3">
            <div className="h-10 w-10 rounded-full bg-sahayak-100 dark:bg-sahayak-900 flex items-center justify-center">
              <Ticket className="h-5 w-5 text-sahayak-600" />
            </div>
            <div>
              <CardTitle className="text-xl">Create Support Ticket</CardTitle>
              <p className="text-sm text-muted-foreground">
                Describe your issue and we'll help you resolve it
              </p>
            </div>
          </div>
        </CardHeader>
        
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Title Field */}
            <div className="space-y-2">
              <Label htmlFor="title">Title *</Label>
              <Input
                id="title"
                type="text"
                placeholder="Brief description of your issue"
                value={formData.title}
                onChange={(e) => handleInputChange('title', e.target.value)}
                className="w-full"
                maxLength={100}
              />
              <p className="text-xs text-muted-foreground">
                {formData.title.length}/100 characters
              </p>
            </div>

            {/* Category Selection */}
            <div className="space-y-2">
              <Label htmlFor="category">Category *</Label>
              <Select value={formData.category} onValueChange={(value) => handleInputChange('category', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a category" />
                </SelectTrigger>
                <SelectContent>
                  {TICKET_CATEGORIES.map((category) => (
                    <SelectItem key={category.value} value={category.value}>
                      <div className="flex flex-col">
                        <span className="font-medium">{category.label}</span>
                        <span className="text-xs text-muted-foreground">{category.description}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {selectedCategory && (
                <p className="text-xs text-muted-foreground">
                  {selectedCategory.description}
                </p>
              )}
            </div>

            {/* Priority Selection */}
            <div className="space-y-2">
              <Label htmlFor="priority">Priority</Label>
              <Select value={formData.priority} onValueChange={(value: any) => handleInputChange('priority', value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PRIORITY_LEVELS.map((priority) => (
                    <SelectItem key={priority.value} value={priority.value}>
                      <div className="flex items-center space-x-2">
                        <Badge className={priority.color}>
                          {priority.label}
                        </Badge>
                        <span className="text-xs text-muted-foreground">{priority.description}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Description Field */}
            <div className="space-y-2">
              <Label htmlFor="description">Description *</Label>
              <Textarea
                id="description"
                placeholder="Please provide detailed information about your issue. Include any relevant context, steps to reproduce, or specific questions you have."
                value={formData.description}
                onChange={(e) => handleInputChange('description', e.target.value)}
                className="min-h-[120px] resize-none"
                maxLength={2000}
              />
              <p className="text-xs text-muted-foreground">
                {formData.description.length}/2000 characters
              </p>
            </div>

            {/* Status Messages */}
            {submitStatus === 'error' && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{errorMessage}</AlertDescription>
              </Alert>
            )}

            {submitStatus === 'success' && (
              <Alert className="border-green-200 bg-green-50 text-green-800">
                <CheckCircle className="h-4 w-4" />
                <AlertDescription>
                  Ticket created successfully! Our support team will review it and get back to you soon.
                </AlertDescription>
              </Alert>
            )}

            {/* Submit Button */}
            <div className="flex justify-end space-x-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => router.back()}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting}
                className="bg-sahayak-600 hover:bg-sahayak-700"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Creating Ticket...
                  </>
                ) : (
                  <>
                    <Send className="mr-2 h-4 w-4" />
                    Create Ticket
                  </>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
