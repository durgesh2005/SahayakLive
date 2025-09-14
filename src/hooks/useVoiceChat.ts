'use client';

import { useState, useCallback } from 'react';
import { apiClient } from '@/lib/api';

interface VoiceChatResponse {
  message: string;
  intent: string;
  confidence: number;
  voiceConfig: {
    language: string;
    voiceName: string;
    languageCode: string;
  };
}

interface UseVoiceChatOptions {
  language?: string;
  onError?: (error: string) => void;
}

export function useVoiceChat({ language = 'en', onError }: UseVoiceChatOptions = {}) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [lastResponse, setLastResponse] = useState<VoiceChatResponse | null>(null);

  const sendVoiceMessage = useCallback(async (
    message: string,
    intent?: string
  ): Promise<VoiceChatResponse | null> => {
    if (!message.trim()) return null;

    setIsProcessing(true);
    
    try {
      const response = await apiClient.sendVoiceMessage({
        message: message.trim(),
        language,
        intent,
      });

      if (response.success && response.data) {
        setLastResponse(response.data);
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to process voice message');
      }
    } catch (error) {
      console.error('Voice chat error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to process voice message';
      onError?.(errorMessage);
      return null;
    } finally {
      setIsProcessing(false);
    }
  }, [language, onError]);

  const getVoiceConfig = useCallback(async (lang: string) => {
    try {
      const response = await apiClient.getVoiceConfig(lang);
      if (response.success && response.data) {
        return response.data;
      }
      return null;
    } catch (error) {
      console.error('Get voice config error:', error);
      return null;
    }
  }, []);

  const getSupportedLanguages = useCallback(async () => {
    try {
      const response = await apiClient.getSupportedLanguages();
      if (response.success && response.data) {
        return response.data.languages;
      }
      return [];
    } catch (error) {
      console.error('Get supported languages error:', error);
      return [];
    }
  }, []);

  return {
    sendVoiceMessage,
    getVoiceConfig,
    getSupportedLanguages,
    isProcessing,
    lastResponse,
  };
}
