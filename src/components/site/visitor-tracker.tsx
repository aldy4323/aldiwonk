import { useEffect, useRef } from "react";
import { useLocation } from "@tanstack/react-router";
import { trackPageView, pingActiveSession } from "@/lib/visitor-tracker";

export function VisitorTracker() {
  const location = useLocation();
  const activePageViewIdRef = useRef<string | null>(null);

  useEffect(() => {
    const pathname = location.pathname || "/";

    // Track initial page view when route changes
    let isMounted = true;
    trackPageView(pathname).then((id) => {
      if (isMounted) {
        activePageViewIdRef.current = id;
      }
    });

    // Heartbeat ping every 30 seconds to maintain "Active Live Visitor" presence status
    const pingInterval = setInterval(() => {
      pingActiveSession(activePageViewIdRef.current, pathname);
    }, 30000);

    return () => {
      isMounted = false;
      clearInterval(pingInterval);
    };
  }, [location.pathname]);

  return null; // Headless component
}
