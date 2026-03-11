import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Meds Tracker",
  description: "Track your medications and doses",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-tracker-bg text-tracker-brown antialiased">
        {children}
      </body>
    </html>
  );
}
