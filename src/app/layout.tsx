import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

/**
 * Root Layout
 * 
 * Sets up the Inter font, dark theme background, and page metadata.
 * The Inter font is used for its clean, modern, technical appearance
 * — perfect for a telecom monitoring dashboard.
 */

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "SLA Bandwidth Monitor — ILL Verification System",
  description:
    "Real-time Internet Leased Line bandwidth monitoring and SLA compliance verification dashboard for telecom services.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.variable} antialiased`}>
        {children}
      </body>
    </html>
  );
}
