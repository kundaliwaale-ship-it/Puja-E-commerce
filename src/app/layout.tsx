import type { Metadata } from "next";
import "@fontsource-variable/newsreader/opsz.css";
import "@fontsource-variable/newsreader/opsz-italic.css";
import "@fontsource-variable/plus-jakarta-sans";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Samagri — Curated Puja Packages & Essentials",
    template: "%s | Samagri",
  },
  description:
    "Curated complete Hindu puja packages and authentic individual puja samagri.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-background text-foreground selection:bg-crimson-soft selection:text-crimson">
        {children}
      </body>
    </html>
  );
}
