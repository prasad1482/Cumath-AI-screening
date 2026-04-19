import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Aria — Cuemath Tutor Screener',
  description: 'AI-powered voice interview platform for Cuemath tutor candidates. Meet Aria, your intelligent interview assistant.',
  keywords: 'Cuemath, tutor, interview, AI, screener',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body>{children}</body>
    </html>
  );
}
