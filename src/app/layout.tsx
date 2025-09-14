import type { Metadata } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import { ThemeProvider } from '@/components/theme-provider';
import { Toaster } from '@/components/ui/sonner';
import { AuthProvider } from '@/contexts/AuthContext';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Sahayak - AI-Powered Student Support',
  description: 'Multilingual AI assistant for student support, admissions, and academic guidance.',
  keywords: ['AI', 'student support', 'education', 'multilingual', 'chatbot'],
  authors: [{ name: 'Sahayak Team' }],
  creator: 'Sahayak',
  publisher: 'Sahayak',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL('https://sahayak.app'),
  openGraph: {
    title: 'Sahayak - AI-Powered Student Support',
    description: 'Multilingual AI assistant for student support, admissions, and academic guidance.',
    url: 'https://sahayak.app',
    siteName: 'Sahayak',
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Sahayak - AI-Powered Student Support',
    description: 'Multilingual AI assistant for student support, admissions, and academic guidance.',
    creator: '@sahayak',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${inter.variable} ${jetbrainsMono.variable} font-sans antialiased`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <AuthProvider>
            {children}
            <Toaster />
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
