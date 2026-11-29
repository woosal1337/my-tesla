import type { Metadata, Viewport } from "next";
import { Splash } from "@/components/splash";
import { readAnalyticsConfig } from "@/lib/analytics";
import { isDemoMode } from "@/lib/demo/mode";
import { inter, rootMetadata } from "@/lib/root-metadata";
import { getPreferences } from "@/lib/viewer";
import "./globals.css";

export const metadata: Metadata = rootMetadata;

export const instant = false;

const themeColors = { light: "#ffffff", dark: "#111215" };

export async function generateViewport(): Promise<Viewport> {
  const { theme } = await getPreferences();
  return {
    viewportFit: "cover",
    themeColor:
      theme === "system"
        ? [
            {
              media: "(prefers-color-scheme: light)",
              color: themeColors.light,
            },
            { media: "(prefers-color-scheme: dark)", color: themeColors.dark },
          ]
        : themeColors[theme],
  };
}

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const preferences = await getPreferences();
  const analytics = isDemoMode() ? readAnalyticsConfig(process.env) : null;
  return (
    <html
      lang="en"
      className={inter.variable}
      data-theme={
        preferences.theme === "system" ? undefined : preferences.theme
      }
      data-motion={preferences.motion}
    >
      <head>
        {analytics && (
          <script
            async
            src={`${analytics.collectorUrl}/oa.js`}
            data-key={analytics.key}
            data-collector={analytics.collectorUrl}
            data-respect-dnt="true"
            data-respect-gpc="true"
          />
        )}
      </head>
      <body className="min-h-dvh">
        {preferences.splash && <Splash />}
        {children}
      </body>
    </html>
  );
}
