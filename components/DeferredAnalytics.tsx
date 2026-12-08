'use client';

import { useState, useEffect } from 'react';
import Script from 'next/script';

const GA_ID = process.env.NEXT_PUBLIC_GA_ID || process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID || 'G-448JRKP87B';
const ADS_ID = process.env.NEXT_PUBLIC_GOOGLE_ADS_ID || 'AW-18483191132';

export function DeferredAnalytics() {
  const [loadAnalytics, setLoadAnalytics] = useState(false);

  useEffect(() => {
    let timeoutId: NodeJS.Timeout;

    const enableAnalytics = () => {
      setLoadAnalytics(true);
      cleanup();
    };

    const cleanup = () => {
      window.removeEventListener('scroll', enableAnalytics);
      window.removeEventListener('touchstart', enableAnalytics);
      window.removeEventListener('click', enableAnalytics);
      window.removeEventListener('keydown', enableAnalytics);
      clearTimeout(timeoutId);
    };

    // Load immediately on first interaction
    window.addEventListener('scroll', enableAnalytics, { passive: true, once: true });
    window.addEventListener('touchstart', enableAnalytics, { passive: true, once: true });
    window.addEventListener('click', enableAnalytics, { passive: true, once: true });
    window.addEventListener('keydown', enableAnalytics, { passive: true, once: true });

    // Fallback: If no interaction, load during idle time
    if ('requestIdleCallback' in window) {
      (window as any).requestIdleCallback(
        () => {
          timeoutId = setTimeout(enableAnalytics, 3500);
        },
        { timeout: 5000 }
      );
    } else {
      timeoutId = setTimeout(enableAnalytics, 4000);
    }

    return cleanup;
  }, []);

  if (!loadAnalytics) return null;

  return (
    <>
      <Script
        id="google-tag-manager"
        strategy="lazyOnload"
        dangerouslySetInnerHTML={{
          __html: `
            window.dataLayer = window.dataLayer || [];
            window.dataLayer.push({'gtm.start': new Date().getTime(), event: 'gtm.js'});
          `,
        }}
      />
      <Script
        src="https://www.googletagmanager.com/gtm.js?id=GTM-NFXN63W2"
        strategy="lazyOnload"
      />
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
        strategy="lazyOnload"
      />
      <Script
        id="google-analytics-init"
        strategy="lazyOnload"
        dangerouslySetInnerHTML={{
          __html: `
            window.dataLayer = window.dataLayer || [];
            window.gtag = window.gtag || function(){window.dataLayer.push(arguments);};
            window.gtag('js', new Date());
            window.gtag('config', '${GA_ID}', {
              page_location: window.location.href,
              page_path: window.location.pathname,
              page_title: document.title,
              send_page_view: false
            });
            window.gtag('config', '${ADS_ID}');
          `,
        }}
      />
    </>
  );
}

