'use client';

import { useState, useEffect, useMemo, useRef } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Loader2, 
  Settings, 
  Bell, 
  Shield, 
  Palette, 
  Globe,
  Save,
  CheckCircle,
  AlertCircle,
  Eye,
  EyeOff,
  Mail,
  Smartphone,
  Volume2,
  VolumeX,
  Moon,
  Sun,
  Monitor,
  Calendar
} from 'lucide-react';
import { 
  doc, 
  getDoc, 
  updateDoc, 
  serverTimestamp 
} from 'firebase/firestore';
import { db } from '@/lib/firebase';

interface UserSettings {
  id: string;
  notifications: {
    email: boolean;
    push: boolean;
    sms: boolean;
    academicUpdates: boolean;
    eventReminders: boolean;
    ticketUpdates: boolean;
  };
  privacy: {
    profileVisibility: 'public' | 'private' | 'friends';
    showEmail: boolean;
    showPhone: boolean;
    showAcademicInfo: boolean;
  };
  appearance: {
    theme: 'light' | 'dark' | 'system';
    language: string;
    fontSize: 'small' | 'medium' | 'large';
  };
  security: {
    twoFactorAuth: boolean;
    loginNotifications: boolean;
    sessionTimeout: number; // in minutes
  };
  updatedAt: any;
}

const THEMES = [
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
  { value: 'system', label: 'System', icon: Monitor },
];

const LANGUAGES = [
  { value: 'en', label: 'English' },
  { value: 'hi', label: 'Hindi' },
  { value: 'es', label: 'Spanish' },
  { value: 'fr', label: 'French' },
  { value: 'ar', label: 'Arabic' },
  { value: 'zh', label: 'Chinese' },
];

const FONT_SIZES = [
  { value: 'small', label: 'Small' },
  { value: 'medium', label: 'Medium' },
  { value: 'large', label: 'Large' },
];

const SESSION_TIMEOUTS = [
  { value: 15, label: '15 minutes' },
  { value: 30, label: '30 minutes' },
  { value: 60, label: '1 hour' },
  { value: 120, label: '2 hours' },
  { value: 480, label: '8 hours' },
];

export default function SettingsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Create default settings with useMemo to avoid recreation on every render
  const defaultSettings: UserSettings = useMemo(() => ({
    id: user?.uid || '',
    notifications: {
      email: true,
      push: true,
      sms: false,
      academicUpdates: true,
      eventReminders: true,
      ticketUpdates: true,
    },
    privacy: {
      profileVisibility: 'private',
      showEmail: false,
      showPhone: false,
      showAcademicInfo: true,
    },
    appearance: {
      theme: 'system',
      language: 'en',
      fontSize: 'medium',
    },
    security: {
      twoFactorAuth: false,
      loginNotifications: true,
      sessionTimeout: 60,
    },
    updatedAt: new Date() as any, // Use regular Date instead of serverTimestamp in useMemo
  }), [user?.uid]);

  useEffect(() => {
    if (!user) return;

    const fetchSettings = async () => {
      try {
        setLoading(true);
        setError('');

        const settingsDoc = await getDoc(doc(db, 'userSettings', user.uid));
        
        if (settingsDoc.exists()) {
          const settingsData = settingsDoc.data() as UserSettings;
          setSettings(settingsData);
        } else {
          // Create default settings if doesn't exist
          setSettings(defaultSettings);
        }
      } catch (error) {
        console.error('Error fetching settings:', error);
        setError('Failed to load settings. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchSettings();
  }, [user]);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const handleSave = async () => {
    if (!user || !settings) return;

    try {
      setSaving(true);
      setError('');
      setSuccess('');

      const updatedSettings = {
        ...settings,
        updatedAt: serverTimestamp(),
      };

      await updateDoc(doc(db, 'userSettings', user.uid), updatedSettings);
      
      setSuccess('Settings saved successfully!');
      
      // Clear any existing timeout
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      
      // Clear success message after 3 seconds
      timeoutRef.current = setTimeout(() => {
        setSuccess('');
        timeoutRef.current = null;
      }, 3000);
      
    } catch (error) {
      console.error('Error updating settings:', error);
      setError('Failed to save settings. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const updateNotificationSetting = (key: keyof UserSettings['notifications'], value: boolean) => {
    if (!settings) return;
    setSettings({
      ...settings,
      notifications: {
        ...settings.notifications,
        [key]: value,
      },
    });
  };

  const updatePrivacySetting = (key: keyof UserSettings['privacy'], value: any) => {
    if (!settings) return;
    setSettings({
      ...settings,
      privacy: {
        ...settings.privacy,
        [key]: value,
      },
    });
  };

  const updateAppearanceSetting = (key: keyof UserSettings['appearance'], value: any) => {
    if (!settings) return;
    setSettings({
      ...settings,
      appearance: {
        ...settings.appearance,
        [key]: value,
      },
    });
  };

  const updateSecuritySetting = (key: keyof UserSettings['security'], value: any) => {
    if (!settings) return;
    setSettings({
      ...settings,
      security: {
        ...settings.security,
        [key]: value,
      },
    });
  };

  if (authLoading || loading) {
    return (
      <div className="flex h-[calc(100vh-4rem)] items-center justify-center">
        <div className="flex items-center space-x-2">
          <Loader2 className="h-6 w-6 animate-spin" />
          <span>Loading settings...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex h-[calc(100vh-4rem)] items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="p-6 text-center">
            <div className="mb-4">
              <Settings className="h-12 w-12 text-sahayak-600 mx-auto mb-2" />
              <h2 className="text-xl font-semibold mb-2">Sign In Required</h2>
              <p className="text-muted-foreground">
                Please sign in to access your settings
              </p>
            </div>
            <Button
              onClick={() => router.push('/auth/sign-in')}
              className="w-full"
            >
              Sign In
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!settings) {
    return (
      <div className="flex h-[calc(100vh-4rem)] items-center justify-center">
        <div className="text-center">
          <Settings className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">Settings not found</h3>
          <p className="text-muted-foreground mb-6">
            Unable to load your settings. Please try again.
          </p>
          <Button onClick={() => window.location.reload()}>
            Retry
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-background">
      {/* Header */}
      <div className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 p-4">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold">Settings</h1>
              <p className="text-muted-foreground">
                Manage your preferences and account settings
              </p>
            </div>
            <Button
              onClick={handleSave}
              disabled={saving}
              className="bg-sahayak-600 hover:bg-sahayak-700"
            >
              {saving ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Save className="mr-2 h-4 w-4" />
              )}
              Save Changes
            </Button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto p-6 space-y-6">
        {/* Status Messages */}
        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {success && (
          <Alert className="border-green-200 bg-green-50 text-green-800">
            <CheckCircle className="h-4 w-4" />
            <AlertDescription>{success}</AlertDescription>
          </Alert>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Notifications */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Bell className="h-5 w-5" />
                <span>Notifications</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Mail className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-medium">Email Notifications</span>
                  </div>
                  <Button
                    variant={settings.notifications.email ? "default" : "outline"}
                    size="sm"
                    onClick={() => updateNotificationSetting('email', !settings.notifications.email)}
                  >
                    {settings.notifications.email ? 'On' : 'Off'}
                  </Button>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Smartphone className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-medium">Push Notifications</span>
                  </div>
                  <Button
                    variant={settings.notifications.push ? "default" : "outline"}
                    size="sm"
                    onClick={() => updateNotificationSetting('push', !settings.notifications.push)}
                  >
                    {settings.notifications.push ? 'On' : 'Off'}
                  </Button>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Volume2 className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-medium">Academic Updates</span>
                  </div>
                  <Button
                    variant={settings.notifications.academicUpdates ? "default" : "outline"}
                    size="sm"
                    onClick={() => updateNotificationSetting('academicUpdates', !settings.notifications.academicUpdates)}
                  >
                    {settings.notifications.academicUpdates ? 'On' : 'Off'}
                  </Button>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-medium">Event Reminders</span>
                  </div>
                  <Button
                    variant={settings.notifications.eventReminders ? "default" : "outline"}
                    size="sm"
                    onClick={() => updateNotificationSetting('eventReminders', !settings.notifications.eventReminders)}
                  >
                    {settings.notifications.eventReminders ? 'On' : 'Off'}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Privacy */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Shield className="h-5 w-5" />
                <span>Privacy</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="space-y-2">
                  <Label>Profile Visibility</Label>
                  <select
                    value={settings.privacy.profileVisibility}
                    onChange={(e) => updatePrivacySetting('profileVisibility', e.target.value)}
                    className="w-full px-3 py-2 border rounded-md text-sm"
                  >
                    <option value="public">Public</option>
                    <option value="private">Private</option>
                    <option value="friends">Friends Only</option>
                  </select>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Show Email</span>
                  <Button
                    variant={settings.privacy.showEmail ? "default" : "outline"}
                    size="sm"
                    onClick={() => updatePrivacySetting('showEmail', !settings.privacy.showEmail)}
                  >
                    {settings.privacy.showEmail ? 'Show' : 'Hide'}
                  </Button>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Show Phone</span>
                  <Button
                    variant={settings.privacy.showPhone ? "default" : "outline"}
                    size="sm"
                    onClick={() => updatePrivacySetting('showPhone', !settings.privacy.showPhone)}
                  >
                    {settings.privacy.showPhone ? 'Show' : 'Hide'}
                  </Button>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Show Academic Info</span>
                  <Button
                    variant={settings.privacy.showAcademicInfo ? "default" : "outline"}
                    size="sm"
                    onClick={() => updatePrivacySetting('showAcademicInfo', !settings.privacy.showAcademicInfo)}
                  >
                    {settings.privacy.showAcademicInfo ? 'Show' : 'Hide'}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Appearance */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Palette className="h-5 w-5" />
                <span>Appearance</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="space-y-2">
                  <Label>Theme</Label>
                  <div className="flex space-x-2">
                    {THEMES.map((theme) => {
                      const Icon = theme.icon;
                      return (
                        <Button
                          key={theme.value}
                          variant={settings.appearance.theme === theme.value ? "default" : "outline"}
                          size="sm"
                          onClick={() => updateAppearanceSetting('theme', theme.value)}
                          className="flex items-center space-x-2"
                        >
                          <Icon className="h-4 w-4" />
                          <span>{theme.label}</span>
                        </Button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Language</Label>
                  <select
                    value={settings.appearance.language}
                    onChange={(e) => updateAppearanceSetting('language', e.target.value)}
                    className="w-full px-3 py-2 border rounded-md text-sm"
                  >
                    {LANGUAGES.map((language) => (
                      <option key={language.value} value={language.value}>
                        {language.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <Label>Font Size</Label>
                  <select
                    value={settings.appearance.fontSize}
                    onChange={(e) => updateAppearanceSetting('fontSize', e.target.value)}
                    className="w-full px-3 py-2 border rounded-md text-sm"
                  >
                    {FONT_SIZES.map((size) => (
                      <option key={size.value} value={size.value}>
                        {size.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Security */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Shield className="h-5 w-5" />
                <span>Security</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Two-Factor Authentication</span>
                  <Button
                    variant={settings.security.twoFactorAuth ? "default" : "outline"}
                    size="sm"
                    onClick={() => updateSecuritySetting('twoFactorAuth', !settings.security.twoFactorAuth)}
                  >
                    {settings.security.twoFactorAuth ? 'Enabled' : 'Disabled'}
                  </Button>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Login Notifications</span>
                  <Button
                    variant={settings.security.loginNotifications ? "default" : "outline"}
                    size="sm"
                    onClick={() => updateSecuritySetting('loginNotifications', !settings.security.loginNotifications)}
                  >
                    {settings.security.loginNotifications ? 'On' : 'Off'}
                  </Button>
                </div>

                <div className="space-y-2">
                  <Label>Session Timeout</Label>
                  <select
                    value={settings.security.sessionTimeout}
                    onChange={(e) => updateSecuritySetting('sessionTimeout', parseInt(e.target.value))}
                    className="w-full px-3 py-2 border rounded-md text-sm"
                  >
                    {SESSION_TIMEOUTS.map((timeout) => (
                      <option key={timeout.value} value={timeout.value}>
                        {timeout.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
