import type React from "react"
import type { Metadata } from "next"
import { GeistSans } from "geist/font/sans"
import { GeistMono } from "geist/font/mono"
import { Noto_Sans_Arabic } from "next/font/google"
import { Suspense } from "react"
import { AuthProvider } from "@/lib/auth/auth-context"
import { ErrorBoundary } from "@/components/common/error-boundary"
import { ThemeProvider } from "@/components/theme-provider"
import "./globals.css"

const notoSansArabic = Noto_Sans_Arabic({
  subsets: ["arabic"],
  display: "swap",
  variable: "--font-arabic",
})

export const metadata: Metadata = {
  title: "لقاء - تطبيق الدردشة الاجتماعي",
  description: "انضم إلى غرف الدردشة الصوتية والمرئية وتواصل مع أشخاص من جميع أنحاء العالم العربي",
  keywords: ["دردشة", "صوتي", "مرئي", "عربي", "غرف", "تواصل"],
  authors: [{ name: "فريق لقاء" }],
  creator: "لقاء",
  publisher: "لقاء",
  robots: "index, follow",
  openGraph: {
    title: "لقاء - تطبيق الدردشة الاجتماعي",
    description: "انضم إلى غرف الدردشة الصوتية والمرئية وتواصل مع أشخاص من جميع أنحاء العالم العربي",
    type: "website",
    locale: "ar_SA",
  },
  twitter: {
    card: "summary_large_image",
    title: "لقاء - تطبيق الدردشة الاجتماعي",
    description: "انضم إلى غرف الدردشة الصوتية والمرئية وتواصل مع أشخاص من جميع أنحاء العالم العربي",
  }
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="ar" dir="rtl">
      <body className={`font-sans ${GeistSans.variable} ${GeistMono.variable} ${notoSansArabic.variable}`}>
        <ErrorBoundary>
          <ThemeProvider
            attribute="class"
            defaultTheme="light"
            enableSystem
            disableTransitionOnChange
          >
            <AuthProvider>
              <Suspense fallback={
                <div className="min-h-screen flex items-center justify-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                </div>
              }>
                {children}
              </Suspense>
            </AuthProvider>
          </ThemeProvider>
        </ErrorBoundary>
      </body>
    </html>
  )
}
