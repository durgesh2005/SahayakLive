'use client';

import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Volume2, VolumeX, Play, Pause, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface VoiceOutputProps {
  text: string;
  language?: string;
  voiceName?: string;
  rate?: number;
  pitch?: number;
  volume?: number;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (error: string) => void;
  className?: string;
}

export function VoiceOutput({
  text,
  language = 'en-US',
  voiceName,
  rate = 1,
  pitch = 1,
  volume = 1,
  onStart,
  onEnd,
  onError,
  className
}: VoiceOutputProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isSupported, setIsSupported] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    // Check if speech synthesis is supported
    if ('speechSynthesis' in window) {
      setIsSupported(true);
    } else {
      setIsSupported(false);
      onError?.('Speech synthesis is not supported in this browser');
    }
  }, [onError]);

  useEffect(() => {
    // Clean up when component unmounts
    return () => {
      if (utteranceRef.current) {
        speechSynthesis.cancel();
      }
    };
  }, []);

  const speak = () => {
    if (!isSupported || !text.trim()) return;

    // Cancel any ongoing speech
    speechSynthesis.cancel();
    setIsLoading(true);

    const utterance = new SpeechSynthesisUtterance(text);
    utteranceRef.current = utterance;

    // Set voice properties
    utterance.lang = language;
    utterance.rate = rate;
    utterance.pitch = pitch;
    utterance.volume = volume;

    // Try to set the specific voice if provided
    if (voiceName) {
      const voices = speechSynthesis.getVoices();
      const selectedVoice = voices.find(voice => 
        voice.name === voiceName || voice.name.includes(voiceName)
      );
      if (selectedVoice) {
        utterance.voice = selectedVoice;
      }
    }

    utterance.onstart = () => {
      setIsPlaying(true);
      setIsPaused(false);
      setIsLoading(false);
      onStart?.();
    };

    utterance.onend = () => {
      setIsPlaying(false);
      setIsPaused(false);
      onEnd?.();
    };

    utterance.onerror = (event) => {
      console.error('Speech synthesis error:', event.error);
      setIsPlaying(false);
      setIsPaused(false);
      setIsLoading(false);
      
      let errorMessage = 'Speech synthesis failed';
      switch (event.error) {
        case 'network':
          errorMessage = 'Network error during speech synthesis';
          break;
        case 'synthesis-failed':
          errorMessage = 'Speech synthesis failed';
          break;
        case 'synthesis-unavailable':
          errorMessage = 'Speech synthesis unavailable';
          break;
        case 'language-unavailable':
          errorMessage = 'Language not available for speech synthesis';
          break;
        case 'voice-unavailable':
          errorMessage = 'Voice not available';
          break;
        case 'text-too-long':
          errorMessage = 'Text too long for speech synthesis';
          break;
        case 'invalid-argument':
          errorMessage = 'Invalid argument for speech synthesis';
          break;
        case 'not-allowed':
          errorMessage = 'Speech synthesis not allowed';
          break;
      }
      
      onError?.(errorMessage);
    };

    speechSynthesis.speak(utterance);
  };

  const pause = () => {
    if (isPlaying && !isPaused) {
      speechSynthesis.pause();
      setIsPaused(true);
    }
  };

  const resume = () => {
    if (isPaused) {
      speechSynthesis.resume();
      setIsPaused(false);
    }
  };

  const stop = () => {
    speechSynthesis.cancel();
    setIsPlaying(false);
    setIsPaused(false);
  };

  if (!isSupported) {
    return (
      <Button
        variant="outline"
        size="sm"
        disabled
        className={cn("text-muted-foreground", className)}
      >
        <VolumeX className="h-4 w-4 mr-2" />
        Voice not supported
      </Button>
    );
  }

  return (
    <div className={cn("flex items-center gap-2", className)}>
      {isLoading && (
        <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
      )}
      
      {!isPlaying && !isPaused && !isLoading && (
        <Button
          variant="outline"
          size="sm"
          onClick={speak}
          disabled={!text.trim()}
        >
          <Play className="h-4 w-4 mr-2" />
          Speak
        </Button>
      )}

      {isPlaying && !isPaused && (
        <Button
          variant="outline"
          size="sm"
          onClick={pause}
        >
          <Pause className="h-4 w-4 mr-2" />
          Pause
        </Button>
      )}

      {isPaused && (
        <Button
          variant="outline"
          size="sm"
          onClick={resume}
        >
          <Play className="h-4 w-4 mr-2" />
          Resume
        </Button>
      )}

      {(isPlaying || isPaused) && (
        <Button
          variant="outline"
          size="sm"
          onClick={stop}
        >
          <VolumeX className="h-4 w-4 mr-2" />
          Stop
        </Button>
      )}
    </div>
  );
}
