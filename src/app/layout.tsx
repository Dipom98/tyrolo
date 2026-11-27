import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Tyrolo — All-in-One Creator Operating System",
  description: "Create once. Grow everywhere. Manage publishing, analytics, automation, AI studios, video editing, and monetisation in one OS.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} min-h-screen bg-[#0B1020] text-[#F8FAFC] antialiased`}>
        {children}
      </body>
    </html>
  );
}
