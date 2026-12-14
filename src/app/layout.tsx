import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import PageTransition from "@/components/PageTransition";
import WaspCursor from "@/components/WaspCursor";
import CursorProvider from "@/components/CursorProvider";
import SiteThemeProvider from "@/components/SiteThemeProvider";
import SpecimenWidget from "@/components/SpecimenWidget";
import AsciiBackdrop from "@/components/AsciiBackdrop";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "d4rkc0de",
  description:
    "d4rkc0de — cybersecurity club at Indraprastha Institute of Information Technology Delhi.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <CursorProvider>
          <SiteThemeProvider>
          <WaspCursor />
          <AsciiBackdrop />
          <div className="flex flex-1 flex-col">
            <div className="flex flex-1 flex-col">
              <SiteHeader />
              <main className="flex flex-1 flex-col">
                <PageTransition>{children}</PageTransition>
              </main>
              <SiteFooter />
            </div>
          </div>
          <SpecimenWidget />
          </SiteThemeProvider>
        </CursorProvider>
      </body>
    </html>
  );
}
