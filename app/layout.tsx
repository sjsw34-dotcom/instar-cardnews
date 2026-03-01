import type { Metadata } from "next";
import { Nanum_Myeongjo, East_Sea_Dokdo } from "next/font/google";
import "./globals.css";

const nanumMyeongjo = Nanum_Myeongjo({
  variable: "--font-nanum",
  weight: ["400", "700"],
  subsets: ["latin"],
});

const eastSeaDokdo = East_Sea_Dokdo({
  variable: "--font-dokdo",
  weight: "400",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Unmyung Therapy — Destiny Card Generator",
  description: "Korean Saju destiny therapy card news for Instagram & Threads by Ksaju Kim",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${nanumMyeongjo.variable} ${eastSeaDokdo.variable} antialiased`}>
        {children}
      </body>
    </html>
  );
}
