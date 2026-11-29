import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { project } from "@/lib/project";
import { siteDescription, siteTagline, siteUrl } from "@/lib/site";

export const inter = Inter({
  subsets: ["latin", "latin-ext"],
  axes: ["opsz"],
  variable: "--font-inter",
  display: "swap",
});

const shareTitle = `${project.name} · ${siteTagline}`;

export const rootMetadata: Metadata = {
  metadataBase: siteUrl(process.env),
  title: { default: project.name, template: `%s · ${project.name}` },
  description: siteDescription,
  applicationName: project.name,
  authors: [
    { name: `${project.name} contributors`, url: project.repositoryUrl },
  ],
  keywords: [
    "Tesla",
    "TeslaMate",
    "dashboard",
    "self-hosted",
    "electric vehicle",
    "battery health",
    "charging",
    "MQTT",
  ],
  category: "technology",
  openGraph: {
    type: "website",
    siteName: project.name,
    locale: "en_US",
    title: shareTitle,
    description: siteDescription,
  },
  twitter: {
    card: "summary_large_image",
    title: shareTitle,
    description: siteDescription,
  },
  appleWebApp: {
    capable: true,
    title: project.name,
    statusBarStyle: "black-translucent",
  },
  formatDetection: { telephone: false, address: false, email: false },
  robots: { index: false, follow: false },
};
