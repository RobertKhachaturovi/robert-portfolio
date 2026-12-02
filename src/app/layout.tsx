import type { Metadata } from "next";
import { getSiteUrl } from "@/lib/site-url";
import "./globals.css";

const siteUrl = getSiteUrl();

const faviconAsset = "/Neon Cosmic R.K. Developer Header.png";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  icons: {
    icon: [{ url: faviconAsset, type: "image/png" }],
    apple: faviconAsset,
  },
  title: {
    default: "Portfolio",
    template: "%s | Portfolio",
  },
  description: "Personal portfolio and contact",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    siteName: "Portfolio",
    title: "Portfolio",
    description: "Personal portfolio and contact",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}