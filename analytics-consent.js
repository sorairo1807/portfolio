(() => {
  "use strict";

  const measurementId = "G-2WBGWCV5WX";
  const storageKey = "srir.analytics.consent.v1";
  const english = document.documentElement.lang.startsWith("en");
  const labels = english
    ? {
        settings: "Analytics settings",
        message: "May we use Google Analytics to understand which pages are useful? It loads only if you agree.",
        privacy: "Privacy notice",
        accept: "Allow analytics",
        decline: "Decline",
      }
    : {
        settings: "アクセス解析の設定",
        message: "サイト改善のため Google Analytics を利用します。同意するまで読み込みません。",
        privacy: "プライバシーについて",
        accept: "解析を許可",
        decline: "許可しない",
      };
  const privacyPath = english ? "/en/privacy/" : "/privacy/";
  let loaded = false;
  let banner;

  function readChoice() {
    try { return localStorage.getItem(storageKey); } catch { return null; }
  }

  function saveChoice(choice) {
    try { localStorage.setItem(storageKey, choice); } catch { /* Private browsing may block storage. */ }
  }

  function loadAnalytics() {
    if (loaded) return;
    loaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("consent", "default", {
      analytics_storage: "denied",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
    });
    window.gtag("consent", "update", { analytics_storage: "granted" });
    window.gtag("js", new Date());
    window.gtag("config", measurementId);
    const script = document.createElement("script");
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
    document.head.appendChild(script);
  }

  function hideBanner() {
    if (banner) banner.hidden = true;
  }

  function makeButton(text, className, onClick) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = className;
    button.textContent = text;
    button.addEventListener("click", onClick);
    return button;
  }

  function showBanner() {
    if (!banner) {
      banner = document.createElement("section");
      banner.className = "analytics-consent";
      banner.setAttribute("aria-label", labels.settings);
      const copy = document.createElement("p");
      copy.textContent = labels.message + " ";
      const privacy = document.createElement("a");
      privacy.href = privacyPath;
      privacy.textContent = labels.privacy;
      copy.appendChild(privacy);
      const actions = document.createElement("div");
      actions.className = "analytics-consent-actions";
      actions.appendChild(makeButton(labels.decline, "analytics-consent-decline", () => {
        saveChoice("declined");
        if (loaded) {
          window.gtag("consent", "update", { analytics_storage: "denied" });
          location.reload();
        } else {
          hideBanner();
        }
      }));
      actions.appendChild(makeButton(labels.accept, "analytics-consent-accept", () => {
        saveChoice("accepted");
        hideBanner();
        loadAnalytics();
      }));
      banner.append(copy, actions);
      document.body.appendChild(banner);
    }
    banner.hidden = false;
  }

  const footer = document.querySelector("footer");
  if (footer) {
    footer.appendChild(makeButton(labels.settings, "analytics-settings", showBanner));
  }
  if (readChoice() === "accepted") loadAnalytics();
  else if (readChoice() !== "declined") showBanner();
})();
