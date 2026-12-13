"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/**
 * Re-renders the page when the other side of the demo (student or reviewer) changes an application.
 * Polls a tiny stamp instead of refreshing blindly: a full refresh re-runs CamDX lookups and fills the Data log.
 */
export function LiveRefresh({ every = 4000 }: { every?: number }) {
  const router = useRouter();
  useEffect(() => {
    let last: string | null = null;
    const tick = async () => {
      // The first reading is the baseline, so take it even in a background tab.
      if (document.hidden && last !== null) return;
      const res = await fetch("/live", { cache: "no-store" }).catch(() => null);
      if (!res?.ok) return;
      const stamp = await res.text();
      if (last !== null && stamp !== last) router.refresh();
      last = stamp;
    };
    tick();
    const id = setInterval(tick, every);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [router, every]);
  return null;
}
