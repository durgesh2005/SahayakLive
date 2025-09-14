'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Loader2, CheckCircle, XCircle, Calendar, Ticket, User, Clock } from 'lucide-react';
import { type ActionData } from '@/services/actionService';
import { actionHandlers } from '@/services/actionHandlers';

interface ActionConfirmationProps {
  action: ActionData;
  userId: string;
  onConfirm: (result: { success: boolean; message: string; data?: any }) => void;
  onCancel: () => void;
}

export function ActionConfirmation({ action, userId, onConfirm, onCancel }: ActionConfirmationProps) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);

  const handleConfirm = async () => {
    setIsProcessing(true);
    setValidationErrors([]);

    try {
      // Validate action data
      const validation = actionHandlers.validateActionData(action);
      if (!validation.isValid) {
        setValidationErrors(validation.errors);
        setIsProcessing(false);
        return;
      }

      // Execute the action
      const result = await actionHandlers.handleAction(action, userId);
      onConfirm(result);
    } catch (error) {
      console.error('Error executing action:', error);
      onConfirm({
        success: false,
        message: '❌ An unexpected error occurred. Please try again.',
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const getActionIcon = () => {
    switch (action.type) {
      case 'create_ticket':
        return <Ticket className="h-5 w-5" />;
      case 'schedule_event':
        return <Calendar className="h-5 w-5" />;
      case 'book_appointment':
        return <User className="h-5 w-5" />;
      case 'update_profile':
        return <User className="h-5 w-5" />;
      default:
        return <CheckCircle className="h-5 w-5" />;
    }
  };

  const getActionTitle = () => {
    switch (action.type) {
      case 'create_ticket':
        return 'Create Support Ticket';
      case 'schedule_event':
        return 'Schedule Event';
      case 'book_appointment':
        return 'Book Appointment';
      case 'update_profile':
        return 'Update Profile';
      default:
        return 'Confirm Action';
    }
  };

  const getActionColor = () => {
    switch (action.type) {
      case 'create_ticket':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'schedule_event':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'book_appointment':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'update_profile':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const renderActionDetails = () => {
    switch (action.type) {
      case 'create_ticket':
        const ticketData = action.extractedData;
        return (
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <span className="font-medium">Title:</span>
              <span>{ticketData.title}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-medium">Priority:</span>
              <Badge variant={ticketData.priority === 'urgent' ? 'destructive' : 'secondary'}>
                {ticketData.priority}
              </Badge>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-medium">Category:</span>
              <span>{ticketData.category || 'General'}</span>
            </div>
            <div>
              <span className="font-medium">Description:</span>
              <p className="text-sm text-muted-foreground mt-1">{ticketData.description}</p>
            </div>
          </div>
        );

      case 'schedule_event':
        const scheduleData = action.extractedData;
        return (
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <span className="font-medium">Title:</span>
              <span>{scheduleData.title}</span>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              <span className="font-medium">Date:</span>
              <span>{scheduleData.date}</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              <span className="font-medium">Time:</span>
              <span>{scheduleData.time}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-medium">Duration:</span>
              <span>{scheduleData.duration || 60} minutes</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-medium">Type:</span>
              <Badge variant="outline">{scheduleData.type}</Badge>
            </div>
            {scheduleData.description && (
              <div>
                <span className="font-medium">Description:</span>
                <p className="text-sm text-muted-foreground mt-1">{scheduleData.description}</p>
              </div>
            )}
          </div>
        );

      case 'book_appointment':
        const appointmentData = action.extractedData;
        return (
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <span className="font-medium">Title:</span>
              <span>{appointmentData.title}</span>
            </div>
            <div className="flex items-center gap-2">
              <User className="h-4 w-4" />
              <span className="font-medium">With:</span>
              <span>{appointmentData.with}</span>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              <span className="font-medium">Date:</span>
              <span>{appointmentData.date}</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              <span className="font-medium">Time:</span>
              <span>{appointmentData.time}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-medium">Duration:</span>
              <span>{appointmentData.duration || 30} minutes</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-medium">Type:</span>
              <Badge variant="outline">{appointmentData.type}</Badge>
            </div>
            {appointmentData.description && (
              <div>
                <span className="font-medium">Description:</span>
                <p className="text-sm text-muted-foreground mt-1">{appointmentData.description}</p>
              </div>
            )}
          </div>
        );

      case 'update_profile':
        const updates = action.extractedData.updates;
        return (
          <div className="space-y-3">
            <span className="font-medium">Updates to be made:</span>
            <div className="space-y-2">
              {Object.entries(updates).map(([key, value]) => (
                <div key={key} className="flex items-center gap-2">
                  <span className="font-medium capitalize">{key}:</span>
                  <span>{value as string}</span>
                </div>
              ))}
            </div>
          </div>
        );

      default:
        return <div>No details available</div>;
    }
  };

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader className="pb-4">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg ${getActionColor()}`}>
            {getActionIcon()}
          </div>
          <div>
            <CardTitle className="text-lg">{getActionTitle()}</CardTitle>
            <CardDescription>
              Please review the details before confirming
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {validationErrors.length > 0 && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
            <div className="flex items-center gap-2 text-red-800">
              <XCircle className="h-4 w-4" />
              <span className="font-medium">Validation Errors:</span>
            </div>
            <ul className="mt-2 text-sm text-red-700 list-disc list-inside">
              {validationErrors.map((error, index) => (
                <li key={index}>{error}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="border-t pt-4">
          <div className="space-y-2">
            <h4 className="font-medium">Action Details:</h4>
            {renderActionDetails()}
          </div>
        </div>

        <div className="flex gap-3">
          <Button
            variant="outline"
            onClick={onCancel}
            disabled={isProcessing}
            className="flex-1"
          >
            Cancel
          </Button>
          <Button
            onClick={handleConfirm}
            disabled={isProcessing}
            className="flex-1"
          >
            {isProcessing ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Processing...
              </>
            ) : (
              'Confirm'
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
