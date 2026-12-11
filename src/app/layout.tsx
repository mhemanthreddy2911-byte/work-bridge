import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import AIFloatingWidget from '@/components/ai/AIFloatingWidget'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'WorkBridge - Skill-First Work & Hiring Platform',
  description: 'Connecting daily wage workers, skilled tradespeople, and job seekers with hirers.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${inter.className} antialiased`}>
        {children}
        <AIFloatingWidget />
      </body>
    </html>
  )
}
