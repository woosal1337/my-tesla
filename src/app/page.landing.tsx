import type { Metadata } from "next";
import { Landing } from "@/components/landing/landing";
import { project } from "@/lib/project";
import {
  siteDescription,
  siteTagline,
  siteUrl,
  softwareApplication,
} from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: `${project.name} · ${siteTagline}` },
  description: siteDescription,
  alternates: { canonical: "/" },
  robots: { index: true, follow: true },
};

export default function StaticHome() {
  const structuredData = softwareApplication(siteUrl(process.env));
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />
      <Landing stars={null} counted={false} live={false} />
    </>
  );
}
