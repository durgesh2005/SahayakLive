'use client';

import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { VoiceInput } from './VoiceInput';
import { VoiceOutput } from './VoiceOutput';
import { useVoiceChat } from '@/hooks/useVoiceChat';
import { Mic, Bot, User, Loader2, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface VoiceMessageProps {
  onMessageSent?: (message: string, response: string) => void;
  language?: string;
  className?: string;
}

export function VoiceMessage({ 
  onMessageSent, 
  language = 'en',
  className 
}: VoiceMessageProps) {
  const [transcript, setTranscript] = useState('');
  const [lastResponse, setLastResponse] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [isExpanded, setIsExpanded] = useState(false);

  const { sendVoiceMessage, isProcessing } = useVoiceChat({
    language,
    onError: setError,
  });

  const handleTranscription = async (text: string) => {
    setTranscript(text);
    setError('');
    
    const response = await sendVoiceMessage(text);
    if (response) {
      setLastResponse(response.message);
      onMessageSent?.(text, response.message);
    }
  };

  const handleError = (errorMessage: string) => {
    setError(errorMessage);
  };

  const clearMessages = () => {
    setTranscript('');
    setLastResponse('');
    setError('');
  };

  return (
    <Card className={cn("w-full", className)}>
      <CardContent className="p-4">
        <div className="space-y-4">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Mic className="h-5 w-5 text-sahayak-600" />
              <h3 className="font-semibold">Voice Chat</h3>
              <Badge variant="secondary" className="text-xs">
                {language.toUpperCase()}
              </Badge>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsExpanded(!isExpanded)}
            >
              {isExpanded ? 'Collapse' : 'Expand'}
            </Button>
          </div>

          {/* Voice Input */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-muted-foreground">
              Speak your message
            </label>
            <VoiceInput
              onTranscription={handleTranscription}
              onError={handleError}
              language={language === 'en' ? 'en-US' : language}
              disabled={isProcessing}
              className="w-full"
            />
          </div>

          {/* Processing Indicator */}
          {isProcessing && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" />
              Processing your message...
            </div>
          )}

          {/* Error Display */}
          {error && (
            <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
              <AlertCircle className="h-4 w-4 text-red-600" />
              <span className="text-sm text-red-700">{error}</span>
            </div>
          )}

          {/* Messages Display */}
          {(transcript || lastResponse) && (
            <div className="space-y-3">
              {/* User Message */}
              {transcript && (
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 w-8 h-8 bg-sahayak-100 rounded-full flex items-center justify-center">
                    <User className="h-4 w-4 text-sahayak-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="bg-sahayak-50 rounded-lg p-3">
                      <p className="text-sm text-sahayak-900">{transcript}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* AI Response */}
              {lastResponse && (
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                    <Bot className="h-4 w-4 text-blue-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="bg-gray-50 rounded-lg p-3">
                      <p className="text-sm text-gray-900 mb-2">{lastResponse}</p>
                      <VoiceOutput
                        text={lastResponse}
                        language={language === 'en' ? 'en-US' : language}
                        className="justify-start"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Expanded View */}
          {isExpanded && (
            <div className="pt-4 border-t space-y-3">
              <div className="text-sm text-muted-foreground">
                <p><strong>Supported Languages:</strong> English, Hindi, Spanish, French, Arabic, Chinese</p>
                <p><strong>Voice Features:</strong> Speech-to-text, Text-to-speech, Multi-language support</p>
                <p><strong>Tips:</strong> Speak clearly and at a moderate pace for best results</p>
              </div>
              
              {(transcript || lastResponse) && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={clearMessages}
                  className="w-full"
                >
                  Clear Messages
                </Button>
              )}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
