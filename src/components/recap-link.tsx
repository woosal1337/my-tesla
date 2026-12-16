"use client";

import { Play } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { recapOffer } from "@/lib/recap-season";

export function RecapLink({
  href,
  zone,
  renderedAt,
}: {
  href: string;
  zone: string;
  renderedAt: number;
}) {
  const [now, setNow] = useState(renderedAt);
  useEffect(() => {
    const update = () => setNow(Date.now());
    const timer = setInterval(update, 30000);
    document.addEventListener("visibilitychange", update);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", update);
    };
  }, []);
  const offer = recapOffer(new Date(now), zone);
  if (!offer) return null;
  return (
    <Link
      href={href}
      prefetch={false}
      transitionTypes={["tab-forward"]}
      className="mx-auto mt-5 flex min-h-12 w-full max-w-sm items-center justify-center gap-2 rounded bg-primary px-5 py-3 text-sm font-medium text-primary-foreground transition-tesla hover:opacity-90"
    >
      <Play className="size-4" fill="currentColor" aria-hidden />
      {offer.label}
    </Link>
  );
}
