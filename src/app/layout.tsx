import type { Metadata } from "next";
import { Instrument_Serif, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import CommandPalette from "@/components/ui/CommandPalette";
import MotionProvider from "@/components/ui/MotionProvider";
import SmoothScrollProvider from "@/components/providers/SmoothScrollProvider";
import ShaderCanvas from "@/components/ui/ShaderCanvas";

const instrumentSerif = Instrument_Serif({
  variable: "--font-display-serif",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
});

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-body-sans",
  subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-code-mono",
  subsets: ["latin"],
});

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ??
  "https://portfolio-anish2905s-projects.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Anish Sharma | Full-Stack Software Engineer",
  description:
    "Full-Stack Software Engineer building multi-tenant Hospital EMR, analytics, and patient companion systems with React.js, Python/Django, PostgreSQL, Flutter, and Docker at HLTHTek Optimus.",
  keywords: [
    "Anish Sharma",
    "Full-Stack Software Engineer",
    "React.js",
    "JavaScript",
    "Python",
    "Django",
    "Django REST Framework",
    "PostgreSQL",
    "Flutter",
    "Flask",
    "Docker",
    "CI/CD",
    "Kolkata",
  ],
  authors: [{ name: "Anish Sharma", url: "https://github.com/Anish2905" }],
  creator: "Anish Sharma",
  openGraph: {
    type: "website",
    locale: "en_US",
    title: "Anish Sharma | Full-Stack Software Engineer",
    description:
      "Full-Stack Software Engineer specializing in React, Django, PostgreSQL, Flutter, and Dockerized CI/CD.",
    siteName: "Anish Sharma Portfolio",
  },
  twitter: {
    card: "summary_large_image",
    title: "Anish Sharma | Full-Stack Software Engineer",
    description:
      "Full-Stack Software Engineer specializing in React, Django, PostgreSQL, Flutter, and Docker.",
    creator: "@anish_log",
  },
  robots: {
    index: true,
    follow: true,
  },
};

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('theme');var l=t==='light';document.documentElement.classList.toggle('light',l);var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute('content',l?'#f7f6f2':'#050608');}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <meta name="theme-color" content="#050608" />
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body
        className={`${instrumentSerif.variable} ${plusJakarta.variable} ${jetbrainsMono.variable} relative antialiased`}
        suppressHydrationWarning
      >
        <MotionProvider>
          <SmoothScrollProvider>
            <a
              href="#main-content"
              className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:border focus:border-accent focus:bg-card focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:font-semibold focus:text-foreground"
            >
              Skip to content
            </a>
            {/* Full-page fixed WebGL Iridescent Silk shader backdrop with ambient CSS fallback */}
            <div
              className="pointer-events-none fixed inset-0 z-0"
              style={{
                background:
                  "radial-gradient(circle at 80% 25%, hsl(var(--accent) / 0.14), transparent 52%)",
              }}
            >
              <ShaderCanvas />
            </div>
            <Navbar />
            <CommandPalette />
            <main id="main-content" className="relative z-10">
              {children}
            </main>
            <Footer />
          </SmoothScrollProvider>
        </MotionProvider>
      </body>
    </html>
  );
}
