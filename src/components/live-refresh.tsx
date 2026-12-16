"use client";

import { useRouter, usePathname } from "next/navigation";
import { useEffect } from "react";

export function LiveRefresh({ intervalMs = 30_000 }: { intervalMs?: number }) {
  const router = useRouter();
  const recap = usePathname().endsWith("/stats/recap");

  useEffect(() => {
    if (recap) return;
    const refresh = () => {
      if (document.visibilityState === "visible") router.refresh();
    };
    const timer = setInterval(refresh, intervalMs);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [router, intervalMs, recap]);

  return null;
}
