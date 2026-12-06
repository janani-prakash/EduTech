import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import ThemePreference from "./components/theme-preference";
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
  title: "EduTech | AI Usage Dashboard",
  description: "Understand how students are using AI in your courses.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body>
        <ThemePreference />
        {children}
      </body>
    </html>
  );
}
