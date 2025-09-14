import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth/server/getCurrentUser';
import { getUserRole } from '@/lib/auth/server/getUserRole';

interface AdminLayoutProps {
  children: React.ReactNode;
  params: { locale: string };
}

/**
 * Server-side admin layout that enforces RBAC
 * Redirects non-admin users to student dashboard
 */
export default async function AdminLayout({ 
  children, 
  params: { locale } 
}: AdminLayoutProps) {
  // Verify authentication
  const currentUser = await getCurrentUser();
  
  if (!currentUser) {
    // Not authenticated - redirect to sign in
    redirect(`/${locale}/auth/sign-in`);
  }

  // Check if user has admin role
  const { role } = await getUserRole(currentUser.uid);
  
  if (role !== 'admin') {
    // Not admin - redirect to student dashboard
    console.log(`Access denied: User ${currentUser.uid} with role ${role} attempted to access admin area`);
    redirect(`/${locale}/dashboard`);
  }

  // User is authenticated and has admin role
  return (
    <div className="admin-layout">
      {/* Optional: Add admin-specific header/nav here */}
      <div className="admin-content">
        {children}
      </div>
    </div>
  );
}
