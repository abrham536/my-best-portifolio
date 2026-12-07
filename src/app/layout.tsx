import type { Metadata } from "next";
import "./globals.css";
import { PROFILE } from "@/data/portfolio";

export const metadata: Metadata = {
  title: `${PROFILE.name} | CS Portfolio — Full-Stack, Mobile, ML & CNN`,
  description:
    "Portfolio of Abrham Mesfin, 4th-Year Computer Science student specializing in Full-Stack Web Development, Mobile Apps, Machine Learning, and CNN Deep Learning.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
