'use client';

import { useTranslations, useLocale } from 'next-intl';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import { useAuth } from '@/contexts/AuthContext';
import {
  LayoutDashboard,
  MessageCircle,
  CheckSquare,
  Calendar,
  CreditCard,
  Ticket,
  BookOpen,
  MessageSquare,
  BarChart3,
  Settings,
  X,
  User,
  LogOut,
} from 'lucide-react';

interface SidebarProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function Sidebar({ open, onOpenChange }: SidebarProps) {
  const t = useTranslations();
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const { user, profile, signOut } = useAuth();

  const handleSignOut = async () => {
    try {
      await signOut();
      router.push(`/${locale}/auth/sign-in`);
    } catch (error) {
      console.error('Sign out error:', error);
    }
  };

  // Get user display information
  const displayName = profile?.firstName && profile?.lastName 
    ? `${profile.firstName} ${profile.lastName}`
    : user?.displayName || 'User';
  
  const userEmail = user?.email || '';
  const userInitials = profile?.firstName && profile?.lastName
    ? `${profile.firstName[0]}${profile.lastName[0]}`
    : user?.displayName?.split(' ').map(n => n[0]).join('') || 'U';
  
  const userRole = profile?.role || 'student';
  const userAvatar = profile?.avatar || user?.photoURL;

  const navigation = [
    {
      name: t('navigation.dashboard'),
      href: `/${locale}/dashboard`,
      icon: LayoutDashboard,
      current: pathname === `/${locale}/dashboard`,
    },
    {
      name: t('navigation.chat'),
      href: `/${locale}/chat`,
      icon: MessageCircle,
      current: pathname === `/${locale}/chat`,
      badge: 'New',
    },
    {
      name: t('navigation.onboarding'),
      href: `/${locale}/onboarding`,
      icon: CheckSquare,
      current: pathname === `/${locale}/onboarding`,
    },
    {
      name: t('navigation.schedule'),
      href: `/${locale}/schedule`,
      icon: Calendar,
      current: pathname === `/${locale}/schedule`,
    },
    {
      name: t('navigation.fees'),
      href: `/${locale}/fees`,
      icon: CreditCard,
      current: pathname === `/${locale}/fees`,
    },
    {
      name: t('navigation.tickets'),
      href: `/${locale}/tickets`,
      icon: Ticket,
      current: pathname === `/${locale}/tickets`,
    },
  ];

  const adminNavigation = [
    {
      name: t('navigation.knowledge'),
      href: `/${locale}/admin/knowledge`,
      icon: BookOpen,
      current: pathname === `/${locale}/admin/knowledge`,
    },
    {
      name: t('navigation.prompts'),
      href: `/${locale}/admin/prompts`,
      icon: MessageSquare,
      current: pathname === `/${locale}/admin/prompts`,
    },
    {
      name: t('navigation.analytics'),
      href: `/${locale}/admin/analytics`,
      icon: BarChart3,
      current: pathname === `/${locale}/admin/analytics`,
    },
  ];

  return (
    <>
      {/* Mobile sidebar */}
      <div
        className={cn(
          'fixed inset-y-0 left-0 z-50 w-64 transform bg-background border-r transition-transform duration-300 ease-in-out lg:hidden',
          open ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="flex h-full flex-col">
          {/* Header */}
          <div className="flex h-16 items-center justify-between px-4 border-b">
            <div className="flex items-center space-x-2">
              <div className="h-8 w-8 rounded-lg bg-sahayak-600 flex items-center justify-center">
                <MessageCircle className="h-5 w-5 text-white" />
              </div>
              <span className="text-xl font-bold gradient-text">Sahayak</span>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onOpenChange(false)}
            >
              <X className="h-5 w-5" />
            </Button>
          </div>

          {/* User Profile Section */}
          <div className="px-4 py-3 border-b">
            <div className="flex items-center space-x-3">
              <Avatar className="h-10 w-10">
                <AvatarImage src={userAvatar} alt={displayName} />
                <AvatarFallback className="bg-sahayak-100 text-sahayak-700 dark:bg-sahayak-900 dark:text-sahayak-300">
                  {userInitials.toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground truncate">
                  {displayName}
                </p>
                <div className="flex items-center space-x-2">
                  <p className="text-xs text-muted-foreground truncate">
                    {userEmail}
                  </p>
                  {userRole !== 'student' && (
                    <Badge variant="secondary" className="text-xs">
                      {userRole === 'admin' ? 'Admin' : userRole === 'advisor' ? 'Advisor' : userRole}
                    </Badge>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 space-y-1 px-2 py-4">
            {navigation.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  'group flex items-center px-2 py-2 text-sm font-medium rounded-md transition-colors',
                  item.current
                    ? 'bg-sahayak-100 text-sahayak-700 dark:bg-sahayak-900 dark:text-sahayak-300'
                    : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                )}
                onClick={() => onOpenChange(false)}
              >
                <item.icon
                  className={cn(
                    'mr-3 h-5 w-5 flex-shrink-0',
                    item.current
                      ? 'text-sahayak-500'
                      : 'text-muted-foreground group-hover:text-accent-foreground'
                  )}
                />
                <span className="flex-1">{item.name}</span>
                {item.badge && (
                  <Badge variant="secondary" className="ml-2 text-xs">
                    {item.badge}
                  </Badge>
                )}
              </Link>
            ))}

            {/* Profile & Settings Section */}
            <div className="pt-4">
              <div className="px-2 py-1 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Account
              </div>
              <Link
                href={`/${locale}/profile`}
                className={cn(
                  'group flex items-center px-2 py-2 text-sm font-medium rounded-md transition-colors',
                  pathname === `/${locale}/profile`
                    ? 'bg-sahayak-100 text-sahayak-700 dark:bg-sahayak-900 dark:text-sahayak-300'
                    : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                )}
                onClick={() => onOpenChange(false)}
              >
                <User
                  className={cn(
                    'mr-3 h-5 w-5 flex-shrink-0',
                    pathname === `/${locale}/profile`
                      ? 'text-sahayak-500'
                      : 'text-muted-foreground group-hover:text-accent-foreground'
                  )}
                />
                <span className="flex-1">{t('navigation.profile')}</span>
              </Link>
              <Link
                href={`/${locale}/settings`}
                className={cn(
                  'group flex items-center px-2 py-2 text-sm font-medium rounded-md transition-colors',
                  pathname === `/${locale}/settings`
                    ? 'bg-sahayak-100 text-sahayak-700 dark:bg-sahayak-900 dark:text-sahayak-300'
                    : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                )}
                onClick={() => onOpenChange(false)}
              >
                <Settings
                  className={cn(
                    'mr-3 h-5 w-5 flex-shrink-0',
                    pathname === `/${locale}/settings`
                      ? 'text-sahayak-500'
                      : 'text-muted-foreground group-hover:text-accent-foreground'
                  )}
                />
                <span className="flex-1">{t('navigation.settings')}</span>
              </Link>
            </div>

            {/* Admin Section */}
            {userRole === 'admin' && (
              <div className="pt-4">
                <div className="px-2 py-1 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Admin
                </div>
                {adminNavigation.map((item) => (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={cn(
                      'group flex items-center px-2 py-2 text-sm font-medium rounded-md transition-colors',
                      item.current
                        ? 'bg-sahayak-100 text-sahayak-700 dark:bg-sahayak-900 dark:text-sahayak-300'
                        : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                    )}
                    onClick={() => onOpenChange(false)}
                  >
                    <item.icon
                      className={cn(
                        'mr-3 h-5 w-5 flex-shrink-0',
                        item.current
                          ? 'text-sahayak-500'
                          : 'text-muted-foreground group-hover:text-accent-foreground'
                      )}
                    />
                    <span className="flex-1">{item.name}</span>
                  </Link>
                ))}
              </div>
            )}

            {/* Logout Section */}
            <div className="pt-4 border-t">
              <button
                onClick={handleSignOut}
                className="group flex items-center w-full px-2 py-2 text-sm font-medium rounded-md transition-colors text-muted-foreground hover:bg-accent hover:text-accent-foreground"
              >
                <LogOut className="mr-3 h-5 w-5 flex-shrink-0" />
                <span className="flex-1 text-left">{t('navigation.logout')}</span>
              </button>
            </div>
          </nav>
        </div>
      </div>

      {/* Desktop sidebar */}
      <div className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-64 lg:flex-col">
        <div className="flex flex-col flex-grow bg-background border-r">
          {/* Header */}
          <div className="flex h-16 items-center px-4 border-b">
            <div className="flex items-center space-x-2">
              <div className="h-8 w-8 rounded-lg bg-sahayak-600 flex items-center justify-center">
                <MessageCircle className="h-5 w-5 text-white" />
              </div>
              <span className="text-xl font-bold gradient-text">Sahayak</span>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 space-y-1 px-2 py-4">
            {navigation.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  'group flex items-center px-2 py-2 text-sm font-medium rounded-md transition-colors',
                  item.current
                    ? 'bg-sahayak-100 text-sahayak-700 dark:bg-sahayak-900 dark:text-sahayak-300'
                    : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                )}
              >
                <item.icon
                  className={cn(
                    'mr-3 h-5 w-5 flex-shrink-0',
                    item.current
                      ? 'text-sahayak-500'
                      : 'text-muted-foreground group-hover:text-accent-foreground'
                  )}
                />
                <span className="flex-1">{item.name}</span>
                {item.badge && (
                  <Badge variant="secondary" className="ml-2 text-xs">
                    {item.badge}
                  </Badge>
                )}
              </Link>
            ))}

            {/* Admin Section */}
            <div className="pt-4">
              <div className="px-2 py-1 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Admin
              </div>
              {adminNavigation.map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  className={cn(
                    'group flex items-center px-2 py-2 text-sm font-medium rounded-md transition-colors',
                    item.current
                      ? 'bg-sahayak-100 text-sahayak-700 dark:bg-sahayak-900 dark:text-sahayak-300'
                      : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                  )}
                >
                  <item.icon
                    className={cn(
                      'mr-3 h-5 w-5 flex-shrink-0',
                      item.current
                        ? 'text-sahayak-500'
                        : 'text-muted-foreground group-hover:text-accent-foreground'
                    )}
                  />
                  <span className="flex-1">{item.name}</span>
                </Link>
              ))}
            </div>
          </nav>
        </div>
      </div>
    </>
  );
}
