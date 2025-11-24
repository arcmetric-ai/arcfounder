import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

import AuthButton from "@/components/AuthButton";

export const metadata: Metadata = {
  title: "Arc Founder",
  description: "Internal collaboration tool",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <nav className="flex justify-between items-center p-8 bg-blue-600 border-b border-gray-200">
          <h1 className="text-3xl font-bold text-white">Arc Founder</h1>
          <AuthButton />
        </nav>
        {children}
      </body>
    </html>
  );
}
