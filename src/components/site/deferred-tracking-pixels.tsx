import { useEffect, useState } from "react";

interface DeferredTrackingPixelsProps {
  metaId?: string;
  metaTestEventCode?: string;
  ga4Id?: string;
  tiktokId?: string;
  gtmId?: string;
}

export function DeferredTrackingPixels({
  metaId,
  metaTestEventCode,
  ga4Id,
  tiktokId,
  gtmId,
}: DeferredTrackingPixelsProps) {
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (loaded) return;

    // Detect test_event_code from URL search params if present (e.g. ?test_event_code=TEST39112)
    let urlTestCode = "";
    if (typeof window !== "undefined") {
      try {
        const params = new URLSearchParams(window.location.search);
        urlTestCode = params.get("test_event_code") || params.get("testEventCode") || "";
      } catch (_e) {
        urlTestCode = "";
      }
    }
    const activeTestCode = metaTestEventCode || urlTestCode;

    const loadScripts = () => {
      setLoaded(true);

      // 1. Google Tag Manager (GTM)
      if (gtmId) {
        try {
          const w = window as any;
          const d = document;
          w.dataLayer = w.dataLayer || [];
          w.dataLayer.push({
            "gtm.start": new Date().getTime(),
            event: "gtm.js",
          });
          const f = d.getElementsByTagName("script")[0];
          const j = d.createElement("script");
          j.async = true;
          j.src = "https://www.googletagmanager.com/gtm.js?id=" + gtmId;
          if (f && f.parentNode) {
            f.parentNode.insertBefore(j, f);
          } else {
            d.head.appendChild(j);
          }
          console.log("[Analytics] GTM loaded dynamically.");
        } catch (err) {
          console.warn("[Analytics] GTM dynamic load error:", err);
        }
      }

      // 2. Google Analytics 4 (GA4)
      if (ga4Id) {
        try {
          const s = document.createElement("script");
          s.async = true;
          s.src = `https://www.googletagmanager.com/gtag/js?id=${ga4Id}`;
          document.head.appendChild(s);

          const s2 = document.createElement("script");
          s2.innerHTML = `
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${ga4Id}');
          `;
          document.head.appendChild(s2);
          console.log("[Analytics] GA4 loaded dynamically.");
        } catch (err) {
          console.warn("[Analytics] GA4 dynamic load error:", err);
        }
      }

      // 3. Meta (Facebook) Pixel (Aktif di domain produksi apa pun kecuali localhost)
      if (
        metaId &&
        typeof window !== "undefined" &&
        !window.location.hostname.includes("localhost") &&
        !window.location.hostname.includes("127.0.0.1")
      ) {
        try {
          const w = window as any;
          const d = document;
          if (!w.fbq) {
            w.fbq = function () {
              w.fbq.callMethod
                ? w.fbq.callMethod.apply(w.fbq, arguments)
                : w.fbq.queue.push(arguments);
            };
            if (!w._fbq) w._fbq = w.fbq;
            w.fbq.push = w.fbq;
            w.fbq.loaded = true;
            w.fbq.version = "2.0";
            w.fbq.queue = [];
            const t = d.createElement("script");
            t.async = true;
            t.src = "https://connect.facebook.net/en_US/fbevents.js";
            const s = d.getElementsByTagName("script")[0];
            if (s && s.parentNode) {
              s.parentNode.insertBefore(t, s);
            } else {
              d.head.appendChild(t);
            }
          }
          // Off: automatic events would send button texts (e.g. reflection answers) and page titles.
          w.fbq("set", "autoConfig", false, metaId);
          w.fbq("init", metaId);
          if (activeTestCode) {
            w.fbq("track", "PageView", {}, { test_event_code: activeTestCode });
            console.log(
              `[Analytics] Meta Pixel PageView tracked with Test Event Code: ${activeTestCode}`,
            );
          } else {
            w.fbq("track", "PageView");
            console.log("[Analytics] Meta Pixel loaded dynamically on www.aldiwonkaksan.com.");
          }
        } catch (err) {
          console.warn("[Analytics] Meta Pixel dynamic load error:", err);
        }
      }

      // 4. TikTok Pixel
      if (tiktokId) {
        try {
          const w = window as any;
          const d = document;
          const t = "ttq";
          w.TiktokAnalyticsObject = t;
          const ttq = (w[t] = w[t] || []);
          ttq.methods = [
            "page",
            "track",
            "identify",
            "instances",
            "debug",
            "on",
            "off",
            "once",
            "ready",
            "alias",
            "group",
            "enableCookie",
            "disableCookie",
          ];
          ttq.setAndDefer = function (t: any, e: any) {
            t[e] = function () {
              t.push([e].concat(Array.prototype.slice.call(arguments, 0)));
            };
          };
          for (let i = 0; i < ttq.methods.length; i++) {
            ttq.setAndDefer(ttq, ttq.methods[i]);
          }
          ttq.instance = function (t: any) {
            const e = ttq._i[t] || [];
            for (let n = 0; n < ttq.methods.length; n++) {
              ttq.setAndDefer(e, ttq.methods[n]);
            }
            return e;
          };
          ttq.load = function (e: any, n: any) {
            const i = "https://analytics.tiktok.com/i18n/pixel/events.js";
            ttq._i = ttq._i || {};
            ttq._i[e] = [];
            ttq._i[e]._u = i;
            ttq._t = ttq._t || {};
            ttq._t[e] = +new Date();
            ttq._o = ttq._o || {};
            ttq._o[e] = n || {};
            const o = d.createElement("script");
            o.type = "text/javascript";
            o.async = true;
            o.src = i + "?sdkid=" + e + "&lib=" + t;
            const a = d.getElementsByTagName("script")[0];
            if (a && a.parentNode) {
              a.parentNode.insertBefore(o, a);
            } else {
              d.head.appendChild(o);
            }
          };
          ttq.load(tiktokId);
          ttq.page();
          console.log("[Analytics] TikTok Pixel loaded dynamically.");
        } catch (err) {
          console.warn("[Analytics] TikTok Pixel dynamic load error:", err);
        }
      }
    };

    // If activeTestCode is present (Meta Test Events mode), load immediately!
    if (activeTestCode) {
      loadScripts();
      return;
    }

    // Otherwise load after 3 seconds, or immediately on first user interaction
    const timer = setTimeout(loadScripts, 3000);

    const triggerEvents = ["scroll", "click", "touchstart", "mousemove", "keydown"];
    const handleInteraction = () => {
      loadScripts();
      triggerEvents.forEach((event) => {
        window.removeEventListener(event, handleInteraction);
      });
    };

    triggerEvents.forEach((event) => {
      window.addEventListener(event, handleInteraction, { passive: true });
    });

    return () => {
      clearTimeout(timer);
      triggerEvents.forEach((event) => {
        window.removeEventListener(event, handleInteraction);
      });
    };
  }, [loaded, metaId, metaTestEventCode, ga4Id, tiktokId, gtmId]);

  return null;
}
