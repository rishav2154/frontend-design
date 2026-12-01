// src/components/MetaPixelTracker.tsx

import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";

declare global {
  interface Window {
    fbq: (...args: any[]) => void;
  }
}

export default function MetaPixelTracker() {
  const location = useLocation();
  const lastLocation = useRef(location);

  useEffect(() => {
    // The HTML initializes and tracks the initial navigation.
    if (lastLocation.current === location) return;
    lastLocation.current = location;
    window.fbq?.("track", "PageView");
  }, [location]);

  return null;
}
