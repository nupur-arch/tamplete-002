"use client";

import {useEffect, useRef, useTransition} from "react";
import {usePathname, useRouter} from "next/navigation";

/** Quietly refreshes sports pages while the tab is visible. */
export function LiveRefresh({intervalMs = 60_000}: {intervalMs?: number}) {
  const router = useRouter();
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();
  const pendingRef = useRef(pending);
  pendingRef.current = pending;

  useEffect(() => {
    let cancelled = false;

    const refresh = () => {
      if (
        cancelled ||
        pendingRef.current ||
        document.visibilityState !== "visible"
      ) {
        return;
      }
      startTransition(() => {
        if (!cancelled) router.refresh();
      });
    };

    const timer = window.setInterval(refresh, intervalMs);
    const onVisibility = () => {
      if (document.visibilityState === "visible") refresh();
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      cancelled = true;
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [router, pathname, intervalMs]);

  return (
    <span className="sr-only" role="status" aria-live="polite">
      {pending ? "Atualizando resultados…" : ""}
    </span>
  );
}
