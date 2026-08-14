import type { Metadata } from 'next';
import CloudscapeProvider from '@/components/CloudscapeProvider';
import './globals.css';

export const metadata: Metadata = {
  title: 'Route 53 - AWS Console Clone',
  description: 'AWS Route 53 Console Clone',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <CloudscapeProvider>
          {children}
        </CloudscapeProvider>
      </body>
    </html>
  );
}
