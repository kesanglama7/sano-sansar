import type { Metadata, Viewport } from "next";

import { Header } from "@/components/layout/header";
import { Preloader } from "@/components/layout/preloader";
import { siteConfig } from "@/config/site";
import { kalam, patrickHand } from "@/lib/fonts";
import { cn } from "@/lib/utils";
import { SmoothScrollProvider } from "@/providers/smooth-scroll-provider";

import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: siteConfig.name,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  openGraph: {
    type: "website",
    siteName: siteConfig.name,
    title: siteConfig.name,
    description: siteConfig.description,
    url: "/",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang={siteConfig.locale} className={cn(kalam.variable, patrickHand.variable)}>
      <body className="antialiased">
        {/* Without JavaScript the preloader could never lift: hide it. */}
        <noscript>
          <style>{"[data-preloader]{display:none}html{overflow:visible!important}"}</style>
        </noscript>
        <SmoothScrollProvider>
          <Preloader />
          <Header />
          {children}
        </SmoothScrollProvider>
      </body>
    </html>
  );
}
