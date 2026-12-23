import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Chef Dino's 3D Birthday Surprise 🎂",
  description:
    "An interactive 3D birthday-wishing experience built with Next.js, Three.js, React Three Fiber, and GSAP.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col font-sans">{children}</body>
    </html>
  );
}
