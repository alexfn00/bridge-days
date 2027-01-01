"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import Script from "next/script";

declare global {
  interface Window {
    goatcounter?: {
      count: (params: { path: string }) => void;
    };
  }
}

/**
 * GoatCounter analytics — cookieless, free tier (SPEC §11).
 *
 * count.js counts a pageview when it loads, but this site navigates
 * client-side between statically exported pages, so those visits would
 * go untracked. The initial pageview is left to count.js itself and
 * goatcounter.count() is called on every subsequent pathname change
 * (SPA pattern, goatcounter.com/help/spa).
 */
export function Analytics() {
  const pathname = usePathname();
  const isInitialLoad = useRef(true);

  useEffect(() => {
    if (isInitialLoad.current) {
      isInitialLoad.current = false;
      return; // count.js already counted the initial pageview on load
    }
    window.goatcounter?.count({ path: pathname });
  }, [pathname]);

  return (
    <Script
      data-goatcounter="https://alexfan.goatcounter.com/count"
      src="https://gc.zgo.at/count.js"
      strategy="afterInteractive"
    />
  );
}
