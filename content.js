(() => {
  if (globalThis.__xdgContentScriptInjected) return;
  globalThis.__xdgContentScriptInjected = true;

  const DEFAULTS = {
    enabled: true,
    mode: "dynamic",
    listMode: "include",
    autoDarkenBright: true,
    siteList: [],
    ignoreList: [],
    siteSettings: {}
  };

  function parseColor(str) {
    if (globalThis.xDarkGuard?.parseColorString) {
      return globalThis.xDarkGuard.parseColorString(str);
    }
    if (!str || str === "transparent") return null;
    if (str.startsWith("#")) {
      let hex = str.slice(1);
      if (hex.length === 3) hex = hex.split("").map(c => c + c).join("");
      if (hex.length === 6) {
        const r = parseInt(hex.slice(0, 2), 16);
        const g = parseInt(hex.slice(2, 4), 16);
        const b = parseInt(hex.slice(4, 6), 16);
        return { r, g, b, a: 1 };
      }
    }
    const match = str.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
    if (!match) return null;
    const r = parseInt(match[1], 10);
    const g = parseInt(match[2], 10);
    const b = parseInt(match[3], 10);
    const a = match[4] !== undefined ? parseFloat(match[4]) : 1.0;
    return { r, g, b, a };
  }

  function getLuminance(r, g, b) {
    return (r * 299 + g * 587 + b * 114) / 1000;
  }

  function getElementBgColorOnly(el) {
    if (!el || el.nodeType !== Node.ELEMENT_NODE) return null;
    try {
      const style = getComputedStyle(el);
      return parseColor(style.backgroundColor);
    } catch (_) {
      return null;
    }
  }

  function getEffectiveBgColor(el) {
    let curr = el;
    while (curr && curr !== document && curr.nodeType === Node.ELEMENT_NODE) {
      try {
        const style = getComputedStyle(curr);
        if (globalThis.xDarkGuard?.isGradientBright && globalThis.xDarkGuard.isGradientBright(style.backgroundImage)) {
          return { r: 245, g: 245, b: 245, a: 1 };
        }
        const bg = parseColor(style.backgroundColor);
        if (bg && bg.a > 0.4) {
          return bg;
        }
      } catch (_) {}
      curr = curr.parentElement;
    }

    try {
      const root = document.documentElement;
      const body = document.body;
      if (body) {
        const bodyBg = getElementBgColorOnly(body);
        if (bodyBg && bodyBg.a > 0.4) return bodyBg;
      }
      const rootBg = getElementBgColorOnly(root);
      if (rootBg && rootBg.a > 0.4) return rootBg;
    } catch (_) {}

    // Default browser canvas is white when neither body nor html specifies a dark background
    return { r: 255, g: 255, b: 255, a: 1 };
  }

  function isPageTooBright() {
    if (!document.documentElement) return false;

    const probe = () => {
      const rootBg = getElementBgColorOnly(document.documentElement);
      const bodyBg = document.body ? getElementBgColorOnly(document.body) : null;
      const isRootDark = rootBg && rootBg.a > 0.4 && getLuminance(rootBg.r, rootBg.g, rootBg.b) < 120;
      const isBodyDark = bodyBg && bodyBg.a > 0.4 && getLuminance(bodyBg.r, bodyBg.g, bodyBg.b) < 120;

      // If body itself is explicitly bright white/light-gray, darken it immediately
      if (bodyBg && bodyBg.a > 0.5 && getLuminance(bodyBg.r, bodyBg.g, bodyBg.b) >= 170) {
        return true;
      }

      const w = window.innerWidth || document.documentElement.clientWidth || 800;
      const h = window.innerHeight || document.documentElement.clientHeight || 600;

      const xFractions = [0.10, 0.30, 0.50, 0.70, 0.90];
      const yFractions = [0.15, 0.35, 0.55, 0.75, 0.92];

      let brightPoints = 0;
      let totalPoints = 0;

      for (const yf of yFractions) {
        const y = Math.floor(h * yf);
        for (const xf of xFractions) {
          const x = Math.floor(w * xf);
          totalPoints++;
          try {
            const el = document.elementFromPoint(x, y);
            if (el) {
              const bg = getEffectiveBgColor(el);
              const lum = getLuminance(bg.r, bg.g, bg.b);
              if (lum >= 150) {
                brightPoints++;
              }
            } else if (!isRootDark && !isBodyDark) {
              brightPoints++;
            }
          } catch (_) {
            if (!isRootDark && !isBodyDark) {
              brightPoints++;
            }
          }
        }
      }

      // Also sample full-page content blocks (including body > div for div-based layouts)
      // so a dark top hero banner never masks a bright white page body below the fold.
      const blocks = Array.from(
        document.querySelectorAll("main, article, section, form, [role='main'], body > div")
      ).filter(el => {
        try {
          const r = el.getBoundingClientRect();
          return r.width >= 200 && r.height >= 80;
        } catch (_) {
          return false;
        }
      }).slice(0, 16);

      if (blocks.length > 0) {
        let brightBlocks = 0;
        for (const block of blocks) {
          const bg = getEffectiveBgColor(block);
          if (bg && getLuminance(bg.r, bg.g, bg.b) >= 150) {
            brightBlocks++;
          }
        }
        if ((brightBlocks / blocks.length) >= 0.30) {
          return true;
        }
      }

      if (totalPoints === 0) return true;

      return (brightPoints / totalPoints) >= 0.25;
    };

    return globalThis.xDarkGuard?.withoutOwnStyles
      ? globalThis.xDarkGuard.withoutOwnStyles(probe)
      : probe();
  }

  function isHostInList(host, list = []) {
    if (!host || !Array.isArray(list)) return false;
    const lowerHost = host.toLowerCase();
    return list.some(item => {
      const lowerItem = item.toLowerCase().trim();
      if (!lowerItem) return false;
      return lowerHost === lowerItem || lowerHost.endsWith("." + lowerItem);
    });
  }

  function isSiteDark(host, data) {
    if (data.enabled === false) return false;
    if (isHostInList(host, data.ignoreList || [])) return false;
    const inList = isHostInList(host, data.siteList || []);
    const listMode = data.listMode || "include";
    if (listMode === "include") {
      return inList;
    } else {
      return !inList;
    }
  }

  async function resolveSettings() {
    try {
      const data = await chrome.storage.local.get(DEFAULTS);
      const host = location.hostname;
      const site = data.siteSettings?.[host] || {};
      const defaultMode = data.mode || "dynamic";
      const mode = globalThis.xDarkGuard?.determineBestProfile
        ? globalThis.xDarkGuard.determineBestProfile(host, defaultMode, data.siteSettings)
        : (site.mode || defaultMode);

      // 1. TOP PRIORITY: Check if host is in ignoreList
      if (isHostInList(host, data.ignoreList || [])) {
        return { enabled: false, mode, isIgnored: true, reason: "ignored" };
      }

      // 2. If user explicitly disabled dark mode for this site
      if (site.userDisabled) {
        return { enabled: false, mode, isUserDisabled: true, reason: "user-disabled" };
      }

      // 3. Check if site is explicitly configured dark via include/exclude list
      const listMode = data.listMode || "include";
      const inList = isHostInList(host, data.siteList || []);
      const explicitlyInList = (listMode === "include" && inList) || (listMode === "exclude" && !inList);

      if (explicitlyInList) {
        return { enabled: true, mode, userExplicit: true, reason: "site-list" };
      }

      let fastCached = null;
      try {
        const rawSession = sessionStorage.getItem("xdg_fast_settings_v2");
        if (rawSession) fastCached = JSON.parse(rawSession);
      } catch (_) {}
      if (!fastCached) {
        try {
          const rawLocal = localStorage.getItem("xdg_host_config_v2");
          if (rawLocal) fastCached = JSON.parse(rawLocal);
        } catch (_) {}
      }

      // 4. Check auto-darken setting for bright pages
      const autoBright = data.autoDarkenBright ?? true;
      if (autoBright) {
        // While DOM is still loading, use fastCache / explicit dark-mode hints to avoid flashes
        if (document.readyState === "loading" || !document.body) {
          const nativeDarkHint = globalThis.xDarkGuard?.isElementAlreadyDark
            ? globalThis.xDarkGuard.isElementAlreadyDark()
            : false;
          if (nativeDarkHint || (fastCached && (fastCached.enabled === false || fastCached.isNativeDark))) {
            return { enabled: false, mode, isNativeDark: true, reason: "loading-native-hint" };
          }
          return { enabled: true, mode, isAutoBright: true, reason: "loading-auto" };
        }

        // Once DOM is ready, measure actual rendered brightness as ground truth so
        // light pages are never skipped by false-positive cookies/classes/attributes.
        if (isPageTooBright()) {
          return { enabled: true, mode, isAutoBright: true, reason: "auto-bright" };
        } else {
          return { enabled: false, mode, isNativeDark: true, reason: "native-dark" };
        }
      }

      // 5. Auto-darken is disabled; check native dark only for status display
      const nativeDark = globalThis.xDarkGuard?.isElementAlreadyDark
        ? globalThis.xDarkGuard.isElementAlreadyDark()
        : false;
      if (nativeDark) {
        return { enabled: false, mode, isNativeDark: true, reason: "native-dark" };
      }

      return { enabled: false, mode, reason: "not-listed" };
    } catch (err) {
      console.warn("[xDarkGuard] resolveSettings error:", err);
      return { enabled: false, mode: "dynamic", reason: "error" };
    }
  }

  async function applyCurrentSettings() {
    const settings = await resolveSettings();
    if (globalThis.xDarkGuard?.apply) {
      globalThis.xDarkGuard.apply(settings);
      if (document.documentElement) {
        document.documentElement.dataset.xdarkguardReason = settings.reason || "";
        if (settings.isIgnored) {
          document.documentElement.dataset.xdarkguardIgnored = "true";
          delete document.documentElement.dataset.xdarkguardAuto;
          delete document.documentElement.dataset.xdarkguardNative;
        } else if (settings.isNativeDark) {
          document.documentElement.dataset.xdarkguardNative = "true";
          delete document.documentElement.dataset.xdarkguardAuto;
          delete document.documentElement.dataset.xdarkguardIgnored;
        } else if (settings.isAutoBright && settings.enabled) {
          document.documentElement.dataset.xdarkguardAuto = "true";
          delete document.documentElement.dataset.xdarkguardIgnored;
          delete document.documentElement.dataset.xdarkguardNative;
        } else {
          delete document.documentElement.dataset.xdarkguardAuto;
          delete document.documentElement.dataset.xdarkguardIgnored;
          delete document.documentElement.dataset.xdarkguardNative;
        }
      }
    }
  }

  // Initial apply at document_start
  applyCurrentSettings();

  // Re-evaluate as page elements render
  if (!document.body) {
    const observer = new MutationObserver(() => {
      if (document.body) {
        observer.disconnect();
        applyCurrentSettings();
      }
    });
    observer.observe(document.documentElement || document, { childList: true });
  }

  // Re-run once DOM is fully structured and external stylesheets finish loading
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      applyCurrentSettings();
      setTimeout(applyCurrentSettings, 150);
      setTimeout(applyCurrentSettings, 500);
      setTimeout(applyCurrentSettings, 1200);
    }, { once: true });
  } else {
    setTimeout(applyCurrentSettings, 50);
    setTimeout(applyCurrentSettings, 350);
    setTimeout(applyCurrentSettings, 900);
  }
  window.addEventListener("load", () => {
    applyCurrentSettings();
  }, { once: true });

  // React to storage changes (e.g. from popup or options)
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "local") {
      if (
        changes.siteList ||
        changes.ignoreList ||
        changes.listMode ||
        changes.autoDarkenBright ||
        changes.enabled ||
        changes.mode ||
        changes.siteSettings
      ) {
        applyCurrentSettings();
      }
    }
  });

  // Direct runtime message listener
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message?.type === "XDG_APPLY") {
      if (globalThis.xDarkGuard?.apply) {
        globalThis.xDarkGuard.apply(message.settings);
        sendResponse?.({ ok: true });
      }
    }
  });
})();
