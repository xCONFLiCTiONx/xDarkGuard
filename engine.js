(() => {
  if (globalThis.xDarkGuard) return;

  const STYLE_ID = "xdg-darkguard-style";
  const FLASH_BLOCKER_ID = "xdg-instant-flash-blocker";
  const SHADOW_STYLE_ID = "xdg-shadow-dark-style";
  const SESSION_KEY = "xdg_fast_settings_v2";
  const LOCAL_KEY = "xdg_host_config_v2";

  // Shared Fluent UI / Microsoft Fabric & common light-theme design token overrides
  const fluentDarkTokensCss = `
    :root, body, .fui-FluentProvider, [class*="FluentProvider"], [data-theme="light"] {
      --colorNeutralBackground1: #1c2028 !important;
      --colorNeutralBackground1Hover: #242934 !important;
      --colorNeutralBackground1Pressed: #2b313e !important;
      --colorNeutralBackground1Selected: #282e3b !important;
      --colorNeutralBackground2: #15181f !important;
      --colorNeutralBackground2Hover: #1d212b !important;
      --colorNeutralBackground3: #12151a !important;
      --colorNeutralBackground4: #101318 !important;
      --colorNeutralBackground5: #0d1014 !important;
      --colorNeutralBackground6: #242934 !important;
      --colorNeutralBackgroundStatic: #242934 !important;
      --colorNeutralBackgroundDisabled: #181c23 !important;
      --colorSubtleBackground: transparent !important;
      --colorSubtleBackgroundHover: rgba(255, 255, 255, 0.08) !important;
      --colorSubtleBackgroundPressed: rgba(255, 255, 255, 0.12) !important;
      --colorNeutralForeground1: #eaeef5 !important;
      --colorNeutralForeground1Hover: #ffffff !important;
      --colorNeutralForeground2: #b8c0cf !important;
      --colorNeutralForeground2Hover: #eaeef5 !important;
      --colorNeutralForeground3: #95a0b3 !important;
      --colorNeutralForeground4: #8490a3 !important;
      --colorNeutralForegroundDisabled: #646e80 !important;
      --colorNeutralStroke1: #3a4150 !important;
      --colorNeutralStroke1Hover: #4f586b !important;
      --colorNeutralStroke2: #2d3340 !important;
      --colorNeutralStrokeAccessible: #7b869b !important;
      --colorNeutralStrokeDisabled: #2b303c !important;
      --colorBrandForegroundLink: #6cb4ff !important;
      --colorBrandForegroundLinkHover: #8cc6ff !important;
      --colorBrandForegroundLinkPressed: #4ea2ff !important;
      --colorBrandForeground1: #6cb4ff !important;
      --colorBrandForeground2: #8cc6ff !important;
      --fill-color: #161a21 !important;
      --neutral-layer-1: #1c2028 !important;
      --neutral-layer-2: #15181f !important;
      --neutral-layer-3: #12151a !important;
      --neutral-layer-4: #101318 !important;
      --neutral-layer-card-container: #14171d !important;
      --neutral-layer-floating: #202530 !important;
      --neutral-fill-rest: #242934 !important;
      --neutral-fill-hover: #2d3341 !important;
      --neutral-fill-active: #343b4b !important;
      --neutral-fill-input-rest: #14181f !important;
      --neutral-fill-input-hover: #191e27 !important;
      --neutral-fill-input-active: #14181f !important;
      --neutral-foreground-rest: #eaeef5 !important;
      --neutral-foreground-hint: #9aa4b6 !important;
      --neutral-stroke-rest: #3a4150 !important;
      --neutral-stroke-divider-rest: #2b313e !important;
      --accent-foreground-rest: #6cb4ff !important;
      --accent-foreground-hover: #8cc6ff !important;
    }
  `;

  const scrollbarDarkCss = `
    :root, html {
      scrollbar-color: #4b5563 #14171c;
    }
    @supports not (scrollbar-color: auto) {
      ::-webkit-scrollbar {
        width: 10px;
        height: 10px;
      }
      ::-webkit-scrollbar-track {
        background: #14171c;
      }
      ::-webkit-scrollbar-thumb {
        background: #4b5563;
        border-radius: 5px;
      }
      ::-webkit-scrollbar-thumb:hover {
        background: #64748b;
      }
    }
  `;

  const cssByMode = {
    "filter+": `
      /* Filter+ uses light color-scheme on the root so native scrollbars and form controls
         render light first, then invert cleanly into dark mode without turning white. */
      :root, html {
        color-scheme: light !important;
        background-color: #ffffff !important;
        min-height: 100vh !important;
      }
      html {
        filter: invert(0.92) hue-rotate(180deg) contrast(0.96) !important;
      }
      /* Preserve photographic/video media while avoiding double-inversion on nested elements
         and keeping full-page decorative light backdrops & monochrome SVG icons inverted. */
      img:not([src$=".svg"]):not([src*=".svg?"]):not([class*="background-image"]):not([class*="ext-background"]):not([class*="bg-image"]):not([data-xdg-bg]),
      video, canvas, iframe, picture, [data-darkguard-preserve] {
        filter: invert(1) hue-rotate(180deg) brightness(0.93) contrast(1.04) !important;
      }
      picture img, video img, iframe img, [data-darkguard-preserve] img,
      [data-darkguard-preserve] video, [data-darkguard-preserve] canvas {
        filter: none !important;
      }
      video, canvas {
        background-color: #000000 !important;
      }
    `,
    filter: `
      :root, html {
        color-scheme: light !important;
        background-color: #ffffff !important;
        min-height: 100vh !important;
      }
      html {
        filter: invert(0.94) hue-rotate(180deg) !important;
      }
      img:not([src$=".svg"]):not([src*=".svg?"]):not([class*="background-image"]):not([class*="ext-background"]):not([class*="bg-image"]),
      video, canvas, iframe, picture {
        filter: invert(1) hue-rotate(180deg) !important;
      }
      picture img, video img {
        filter: none !important;
      }
    `,
    dynamic: `
      :root, html {
        color-scheme: dark !important;
        background-color: #12151a !important;
        color: #e6e9ef !important;
        min-height: 100vh !important;
      }
      body {
        background-color: #12151a;
        color: #e6e9ef;
        min-height: 100vh;
      }
      ${fluentDarkTokensCss}
      ${scrollbarDarkCss}
      ::placeholder {
        color: #8f99ab !important;
        opacity: 1;
      }
      ::selection {
        background-color: #2b579a !important;
        color: #ffffff !important;
      }
      input:not([type="submit"]):not([type="button"]):not([type="reset"]):not([type="checkbox"]):not([type="radio"]):not([type="range"]):not([type="color"]):not([type="image"]),
      textarea, select {
        color-scheme: dark !important;
        caret-color: #eaeef5;
      }
      input:-webkit-autofill,
      input:-webkit-autofill:hover,
      input:-webkit-autofill:focus,
      textarea:-webkit-autofill,
      select:-webkit-autofill {
        -webkit-text-fill-color: #eaeef5 !important;
        -webkit-box-shadow: 0 0 0 1000px #191e27 inset !important;
        transition: background-color 5000s ease-in-out 0s;
      }
      option, optgroup {
        background-color: #1c2028 !important;
        color: #eaeef5 !important;
      }
      img, video, canvas, picture {
        opacity: 0.96;
      }
    `,
    static: `
      :root, html {
        color-scheme: dark !important;
        background-color: #121316 !important;
        color: #e3e6ec !important;
        min-height: 100vh !important;
      }
      html, body {
        background-color: #121316 !important;
        color: #e3e6ec !important;
        min-height: 100vh !important;
      }
      ${fluentDarkTokensCss}
      ${scrollbarDarkCss}
      main, section, article, aside, nav, header, footer,
      table, thead, tbody, tfoot, tr, td, th,
      form, fieldset, dialog, details, pre, code, blockquote,
      [role="main"], [role="dialog"], [role="region"], [role="banner"], [role="navigation"] {
        background-color: #1a1d23 !important;
        color: #e3e6ec !important;
        border-color: #323845 !important;
      }
      /* Target known card/box containers on login & form pages without painting transparent overlays */
      .inner, .sign-in-box, .lightbox-cover, .card, .modal, .modal-content, .panel, .paper {
        background-color: #1c2028 !important;
        color: #e3e6ec !important;
        border-color: #323845 !important;
      }
      .background-image-holder, .ext-background-image, [class*="background-image"] {
        filter: brightness(0.32) contrast(1.06) !important;
      }
      h1, h2, h3, h4, h5, h6, p, label, li, dt, dd, legend, caption, strong, b {
        color: #e3e6ec !important;
      }
      a, a:link {
        color: #7ab8ff !important;
      }
      a:visited {
        color: #c596ff !important;
      }
      input:not([type="submit"]):not([type="button"]):not([type="reset"]):not([type="checkbox"]):not([type="radio"]):not([type="range"]):not([type="color"]):not([type="image"]),
      textarea, select {
        background-color: #161920 !important;
        color: #f0f2f7 !important;
        border-color: #464f61 !important;
        color-scheme: dark !important;
      }
      button:not([class*="primary"]):not([class*="accent"]):not([data-variant="primary"]),
      input[type="button"]:not([class*="primary"]):not([class*="accent"]) {
        background-color: #262b36 !important;
        color: #f0f2f7 !important;
        border-color: #414856 !important;
      }
      ::placeholder {
        color: #8f99ab !important;
        opacity: 1;
      }
      img[src*="microsoft_logo"], img[src*="mslogo"], img[class*="bannerlogo"], img[alt*="Microsoft" i] {
        filter: invert(0.92) hue-rotate(180deg) brightness(1.08) !important;
      }
    `
  };

  const baselineDarkCss = `
    :root, html {
      color-scheme: dark !important;
      background-color: #12151a !important;
    }
  `;

  // ---------------------------------------------------------------------------
  // Color Parsing & Perceptual HSL Transformations
  // ---------------------------------------------------------------------------

  function oklabToSrgb(L, a, b) {
    const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
    const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
    const s_ = L - 0.0894841775 * a - 1.2914855480 * b;
    const l = l_ * l_ * l_;
    const m = m_ * m_ * m_;
    const s = s_ * s_ * s_;
    const toSrgb = c => {
      const clamped = Math.max(0, Math.min(1, c));
      const v = clamped <= 0.0031308 ? 12.92 * clamped : 1.055 * Math.pow(clamped, 1 / 2.4) - 0.055;
      return Math.round(Math.max(0, Math.min(255, v * 255)));
    };
    return {
      r: toSrgb(+4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
      g: toSrgb(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
      b: toSrgb(-0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s)
    };
  }

  function parseAlpha(str) {
    if (str === undefined || str === "") return 1.0;
    const v = str.endsWith("%") ? parseFloat(str) / 100 : parseFloat(str);
    return Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : 1.0;
  }

  function parseColorString(str) {
    if (!str || str === "transparent" || str === "none") return null;
    const trimmed = str.trim().toLowerCase();
    if (trimmed === "transparent" || trimmed === "none") return null;

    if (trimmed.startsWith("#")) {
      let hex = trimmed.slice(1);
      if (hex.length === 3 || hex.length === 4) {
        hex = hex.split("").map(c => c + c).join("");
      }
      if (hex.length === 6 || hex.length === 8) {
        const r = parseInt(hex.slice(0, 2), 16);
        const g = parseInt(hex.slice(2, 4), 16);
        const b = parseInt(hex.slice(4, 6), 16);
        const a = hex.length === 8 ? parseInt(hex.slice(6, 8), 16) / 255 : 1;
        return { r, g, b, a };
      }
    }

    // rgb(...) / rgba(...) — both legacy comma and modern space/slash syntax
    const rgbMatch = trimmed.match(
      /^rgba?\(\s*([\d.]+%?)[,\s]+([\d.]+%?)[,\s]+([\d.]+%?)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/
    );
    if (rgbMatch) {
      const ch = v => v.endsWith("%") ? Math.round(parseFloat(v) * 2.55) : Math.round(parseFloat(v));
      return {
        r: Math.max(0, Math.min(255, ch(rgbMatch[1]))),
        g: Math.max(0, Math.min(255, ch(rgbMatch[2]))),
        b: Math.max(0, Math.min(255, ch(rgbMatch[3]))),
        a: parseAlpha(rgbMatch[4])
      };
    }

    // color(srgb r g b / a) or color(display-p3 r g b / a)
    const colorFnMatch = trimmed.match(
      /^color\(\s*(?:srgb|display-p3|srgb-linear)\s+([\d.+-]+%?)\s+([\d.+-]+%?)\s+([\d.+-]+%?)(?:\s*\/\s*([\d.]+%?))?\s*\)$/
    );
    if (colorFnMatch) {
      const ch = v => {
        const n = v.endsWith("%") ? parseFloat(v) / 100 : parseFloat(v);
        return Math.round(Math.max(0, Math.min(1, n)) * 255);
      };
      return {
        r: ch(colorFnMatch[1]),
        g: ch(colorFnMatch[2]),
        b: ch(colorFnMatch[3]),
        a: parseAlpha(colorFnMatch[4])
      };
    }

    // oklch(L C H / a)
    const oklchMatch = trimmed.match(
      /^oklch\(\s*([\d.]+%?)\s+([\d.]+%?)\s+([\d.+-]+(?:deg|rad|turn)?|none)(?:\s*\/\s*([\d.]+%?))?\s*\)$/
    );
    if (oklchMatch) {
      const L = oklchMatch[1].endsWith("%") ? parseFloat(oklchMatch[1]) / 100 : parseFloat(oklchMatch[1]);
      const C = oklchMatch[2].endsWith("%") ? parseFloat(oklchMatch[2]) * 0.004 : parseFloat(oklchMatch[2]);
      let H = 0;
      if (oklchMatch[3] !== "none") {
        const rawH = oklchMatch[3];
        if (rawH.endsWith("rad")) H = parseFloat(rawH);
        else if (rawH.endsWith("turn")) H = parseFloat(rawH) * Math.PI * 2;
        else H = (parseFloat(rawH) * Math.PI) / 180;
      }
      const rgb = oklabToSrgb(L, C * Math.cos(H), C * Math.sin(H));
      return { r: rgb.r, g: rgb.g, b: rgb.b, a: parseAlpha(oklchMatch[4]) };
    }

    // oklab(L a b / a)
    const oklabMatch = trimmed.match(
      /^oklab\(\s*([\d.]+%?)\s+([\d.+-]+%?)\s+([\d.+-]+%?)(?:\s*\/\s*([\d.]+%?))?\s*\)$/
    );
    if (oklabMatch) {
      const L = oklabMatch[1].endsWith("%") ? parseFloat(oklabMatch[1]) / 100 : parseFloat(oklabMatch[1]);
      const aVal = oklabMatch[2].endsWith("%") ? parseFloat(oklabMatch[2]) * 0.004 : parseFloat(oklabMatch[2]);
      const bVal = oklabMatch[3].endsWith("%") ? parseFloat(oklabMatch[3]) * 0.004 : parseFloat(oklabMatch[3]);
      const rgb = oklabToSrgb(L, aVal, bVal);
      return { r: rgb.r, g: rgb.g, b: rgb.b, a: parseAlpha(oklabMatch[4]) };
    }

    // hsl(...) / hsla(...)
    const hslMatch = trimmed.match(
      /^hsla?\(\s*([\d.+-]+)(?:deg)?[,\s]+([\d.]+)%[,\s]+([\d.]+)%(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/
    );
    if (hslMatch) {
      const rgb = hslToRgb(parseFloat(hslMatch[1]), parseFloat(hslMatch[2]) / 100, parseFloat(hslMatch[3]) / 100);
      return { r: rgb.r, g: rgb.g, b: rgb.b, a: parseAlpha(hslMatch[4]) };
    }

    return null;
  }

  function rgbToHsl(r, g, b) {
    const rn = r / 255;
    const gn = g / 255;
    const bn = b / 255;
    const max = Math.max(rn, gn, bn);
    const min = Math.min(rn, gn, bn);
    const l = (max + min) / 2;
    let h = 0;
    let s = 0;

    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      switch (max) {
        case rn:
          h = ((gn - bn) / d + (gn < bn ? 6 : 0)) / 6;
          break;
        case gn:
          h = ((bn - rn) / d + 2) / 6;
          break;
        default:
          h = ((rn - gn) / d + 4) / 6;
          break;
      }
    }
    return { h: h * 360, s, l };
  }

  function hslToRgb(h, s, l) {
    const hn = ((h % 360) + 360) % 360 / 360;
    if (s === 0) {
      const v = Math.round(l * 255);
      return { r: v, g: v, b: v };
    }
    const hue2rgb = (p, q, t) => {
      let tt = t;
      if (tt < 0) tt += 1;
      if (tt > 1) tt -= 1;
      if (tt < 1 / 6) return p + (q - p) * 6 * tt;
      if (tt < 1 / 2) return q;
      if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
      return p;
    };
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    return {
      r: Math.round(hue2rgb(p, q, hn + 1 / 3) * 255),
      g: Math.round(hue2rgb(p, q, hn) * 255),
      b: Math.round(hue2rgb(p, q, hn - 1 / 3) * 255)
    };
  }

  function formatColor(r, g, b, a = 1) {
    if (a < 0.995) {
      return `rgba(${r}, ${g}, ${b}, ${Number(a.toFixed(3))})`;
    }
    return `rgb(${r}, ${g}, ${b})`;
  }

  function getLuminance(r, g, b) {
    return (r * 299 + g * 587 + b * 114) / 1000;
  }

  /**
   * Transform a light background color into a dark-mode surface while:
   * - Leaving transparent backgrounds untouched
   * - Preserving saturated brand accents (e.g. Microsoft blue #0067b8 buttons)
   * - Preserving elevation contrast between off-white backdrops (#f2f2f2 -> #12151b)
   *   and pure white cards (#ffffff -> #1c2028)
   */
  function transformBackgroundColor(c, isRootOrPageWrapper = false) {
    if (!c || c.a <= 0.05) return null;
    const { h, s, l } = rgbToHsl(c.r, c.g, c.b);

    // Already dark enough
    if (l <= 0.24) return null;

    // Saturated brand/CTA colors (e.g., #0067b8 Microsoft blue, #107c10 green, #d13438 red)
    if (s >= 0.32 && l >= 0.22 && l <= 0.56) {
      return null;
    }

    // Bright saturated accents (e.g., bright yellow/cyan highlights) -> calm dark-tinted container
    if (s >= 0.35 && l > 0.56) {
      const targetL = 0.17 + (1 - Math.min(l, 0.98)) * 0.14;
      const targetS = Math.min(s * 0.65, 0.55);
      const rgb = hslToRgb(h, targetS, targetL);
      return formatColor(rgb.r, rgb.g, rgb.b, c.a);
    }

    // Neutral & pastel light surfaces (the vast majority of strictly-white sites)
    if (l > 0.32) {
      let targetL;
      if (isRootOrPageWrapper) {
        targetL = 0.085; // #12151a base canvas
      } else if (l >= 0.975) {
        // Pure white (#ffffff / #fafafa) -> elevated dark card surface (#1c2028)
        targetL = 0.135;
      } else if (l >= 0.89) {
        // Off-white / light gray page backdrops (#f2f2f2, #f3f2f1, #eaeaea) -> deeper canvas (#14171e)
        targetL = 0.095 + ((l - 0.89) / 0.085) * 0.025;
      } else {
        // Medium-light controls/chips/secondary buttons (#e1dfdd, #d2d0ce, #cccccc) -> raised dark (#232833)
        targetL = 0.155 + (1 - l) * 0.12;
      }

      const targetS = s < 0.12 ? 0.14 : Math.min(s * 0.55, 0.38);
      const targetH = s < 0.12 ? 220 : h;
      const rgb = hslToRgb(targetH, targetS, Math.min(0.26, Math.max(0.08, targetL)));
      return formatColor(rgb.r, rgb.g, rgb.b, c.a);
    }

    return null;
  }

  /**
   * Transform dark text into crisp, readable light text while leaving already-light text
   * (such as white text on blue CTA buttons) completely untouched.
   */
  function transformTextColor(c) {
    if (!c || c.a <= 0.05) return null;
    const { h, s, l } = rgbToHsl(c.r, c.g, c.b);

    // Already readable on dark surfaces
    if (l >= 0.58) return null;

    // Saturated text (links like #0067b8, error red #a80000, success green)
    if (s >= 0.28) {
      // Lift lightness so links/accents pop cleanly on #1c2028
      const targetL = Math.max(0.68, Math.min(0.78, 0.68 + (0.58 - l) * 0.18));
      const targetS = Math.min(0.92, Math.max(s, 0.62));
      const rgb = hslToRgb(h, targetS, targetL);
      return formatColor(rgb.r, rgb.g, rgb.b, c.a);
    }

    // Neutral dark text (#000, #1b1a19, #323130 -> #eaeef5; muted #605e5c -> #a8b2c4)
    const targetL = l < 0.25
      ? 0.92 - l * 0.2
      : 0.84 - (l - 0.25) * 0.45;
    const rgb = hslToRgb(218, 0.16, Math.max(0.66, Math.min(0.94, targetL)));
    return formatColor(rgb.r, rgb.g, rgb.b, c.a);
  }

  /**
   * Transform border colors without adding borders where none existed.
   */
  function transformBorderColor(c) {
    if (!c || c.a <= 0.05) return null;
    const { h, s, l } = rgbToHsl(c.r, c.g, c.b);

    // Preserve saturated focus/brand borders (e.g. Microsoft blue focus underline)
    if (s >= 0.35 && l >= 0.30 && l <= 0.65) {
      const rgb = hslToRgb(h, Math.min(0.9, s), Math.max(0.56, l));
      return formatColor(rgb.r, rgb.g, rgb.b, c.a);
    }

    // Light borders (#e1dfdd, #ccc) -> subtle dark border; very dark borders (#000, #333) -> visible slate border
    const targetL = l > 0.7 ? 0.25 : (l < 0.25 ? 0.38 : 0.31);
    const targetS = s < 0.12 ? 0.14 : Math.min(s * 0.5, 0.35);
    const targetH = s < 0.12 ? 220 : h;
    const rgb = hslToRgb(targetH, targetS, targetL);
    return formatColor(rgb.r, rgb.g, rgb.b, c.a);
  }

  function isGradientBright(bgImage) {
    if (!bgImage || !bgImage.includes("gradient(")) return false;
    const colorMatches = bgImage.match(/rgba?\([^)]+\)|oklch\([^)]+\)|oklab\([^)]+\)|color\([^)]+\)|hsla?\([^)]+\)|#[0-9a-fA-F]{3,8}/gi);
    if (!colorMatches || colorMatches.length === 0) return false;
    let lumSum = 0;
    let count = 0;
    for (const token of colorMatches) {
      const c = parseColorString(token);
      if (c && c.a > 0.15) {
        lumSum += getLuminance(c.r, c.g, c.b);
        count++;
      }
    }
    return count > 0 && (lumSum / count) > 155;
  }

  function isLikelyDarkLogoImg(el) {
    if (!el || el.tagName !== "IMG") return false;
    const src = (el.getAttribute("src") || "").toLowerCase();
    const alt = (el.getAttribute("alt") || "").toLowerCase();
    const cls = (el.className || "").toString().toLowerCase();
    const id = (el.id || "").toLowerCase();
    const combined = `${src} ${alt} ${cls} ${id}`;

    const looksLikeLogo =
      combined.includes("microsoft_logo") ||
      combined.includes("mslogo") ||
      combined.includes("bannerlogo") ||
      combined.includes("aad_logo") ||
      combined.includes("msft") ||
      (combined.includes("logo") && (src.includes(".svg") || src.includes("data:image/svg"))) ||
      (alt === "microsoft" || alt === "microsoft logo");

    if (!looksLikeLogo) return false;

    const rect = el.getBoundingClientRect();
    // Only apply to reasonably sized header/card logos, never huge hero photos
    return (rect.width === 0 || (rect.width <= 320 && rect.height <= 120));
  }

  function isLikelyPageBackdrop(el, computed) {
    const cls = (el.className || "").toString().toLowerCase();
    const id = (el.id || "").toLowerCase();
    const combined = `${cls} ${id}`;
    if (
      combined.includes("background-image") ||
      combined.includes("ext-background") ||
      combined.includes("backgroundimage") ||
      combined.includes("bg-image") ||
      combined.includes("wallpaper")
    ) {
      return true;
    }

    // Full-viewport fixed/absolute image or url() background behind content
    if (computed.position === "fixed" || computed.position === "absolute") {
      const rect = el.getBoundingClientRect();
      const vw = window.innerWidth || 1280;
      const vh = window.innerHeight || 720;
      if (rect.width >= vw * 0.6 && rect.height >= vh * 0.6) {
        const hasUrlBg = computed.backgroundImage && computed.backgroundImage.includes("url(");
        if (el.tagName === "IMG" || hasUrlBg) {
          return true;
        }
      }
    }
    return false;
  }

  // ---------------------------------------------------------------------------
  // Runtime Dynamic Mode Engine (DOM-aware, rAF-batched, cleanly reversible)
  // ---------------------------------------------------------------------------

  const originalInlineStyles = new WeakMap();
  const modifiedElements = new Set();
  const patchedShadowRoots = new Set();
  let dynamicActive = false;
  let dynamicObserver = null;
  let pendingQueue = new Set();
  let rafScheduled = false;

  const TRACKED_PROPS = [
    "background-color",
    "background-image",
    "color",
    "border-top-color",
    "border-right-color",
    "border-bottom-color",
    "border-left-color",
    "box-shadow",
    "filter",
    "fill",
    "stroke"
  ];

  function setTrackedStyle(el, prop, value) {
    let saved = originalInlineStyles.get(el);
    if (!saved) {
      saved = new Map();
      originalInlineStyles.set(el, saved);
    }
    if (!saved.has(prop)) {
      saved.set(prop, {
        value: el.style.getPropertyValue(prop),
        priority: el.style.getPropertyPriority(prop)
      });
    }
    el.style.setProperty(prop, value, "important");
    modifiedElements.add(el);
  }

  function restoreElementStyles(el) {
    const saved = originalInlineStyles.get(el);
    if (!saved) return;
    for (const [prop, orig] of saved.entries()) {
      if (orig.value) {
        el.style.setProperty(prop, orig.value, orig.priority);
      } else {
        el.style.removeProperty(prop);
      }
    }
    originalInlineStyles.delete(el);
  }

  function adaptSvgElement(svg) {
    try {
      const rect = svg.getBoundingClientRect();
      // Only adapt UI icons & small monochrome graphics (avoid recoloring big charts/illustrations)
      if (rect.width > 96 || rect.height > 96) return;

      const shapes = svg.querySelectorAll("path, circle, rect, polygon, line, polyline, ellipse");
      const targets = shapes.length ? Array.from(shapes) : [svg];

      // Detect if the SVG is multi-colored (e.g. Microsoft 4-color flag) -> don't flatten brand colors
      let hasSaturatedColor = false;
      for (const node of targets) {
        const cs = getComputedStyle(node);
        for (const prop of ["fill", "stroke"]) {
          const c = parseColorString(cs[prop]);
          if (c && c.a > 0.2) {
            const { s } = rgbToHsl(c.r, c.g, c.b);
            if (s >= 0.35) {
              hasSaturatedColor = true;
              break;
            }
          }
        }
        if (hasSaturatedColor) break;
      }

      for (const node of targets) {
        const cs = getComputedStyle(node);
        const fill = parseColorString(cs.fill);
        if (fill && fill.a > 0.15) {
          const { s, l } = rgbToHsl(fill.r, fill.g, fill.b);
          if (l < 0.48 && (s < 0.25 || !hasSaturatedColor)) {
            const next = transformTextColor(fill);
            if (next) setTrackedStyle(node, "fill", next);
          }
        }
        const stroke = parseColorString(cs.stroke);
        if (stroke && stroke.a > 0.15) {
          const { s, l } = rgbToHsl(stroke.r, stroke.g, stroke.b);
          if (l < 0.48 && (s < 0.25 || !hasSaturatedColor)) {
            const next = transformTextColor(stroke);
            if (next) setTrackedStyle(node, "stroke", next);
          }
        }
      }
    } catch (_) {}
  }

  function hasPreservedColoredBg(el) {
    let curr = el;
    let depth = 0;
    while (curr && curr.nodeType === Node.ELEMENT_NODE && depth < 4) {
      try {
        const cs = getComputedStyle(curr);
        const bg = parseColorString(cs.backgroundColor);
        if (bg && bg.a > 0.5) {
          const { s, l } = rgbToHsl(bg.r, bg.g, bg.b);
          return s >= 0.32 && l >= 0.20 && l <= 0.58;
        }
      } catch (_) {}
      curr = curr.parentElement;
      depth++;
    }
    return false;
  }

  function adaptElement(el) {
    if (!el || el.nodeType !== Node.ELEMENT_NODE) return;
    const tag = el.tagName;
    if (
      tag === "SCRIPT" || tag === "STYLE" || tag === "LINK" ||
      tag === "META" || tag === "HEAD" || tag === "TITLE" ||
      tag === "NOSCRIPT" || tag === "BR" || tag === "WBR"
    ) {
      return;
    }

    // Attach companion style to open Shadow DOM roots (used by Fluent Web Components / MSN / MS Store)
    if (el.shadowRoot && !patchedShadowRoots.has(el.shadowRoot)) {
      patchShadowRoot(el.shadowRoot);
    }

    if (tag === "SVG") {
      adaptSvgElement(el);
      return;
    }

    // Avoid touching internal SVG child nodes directly here (handled by adaptSvgElement)
    if (el instanceof SVGElement) return;

    let computed;
    try {
      computed = getComputedStyle(el);
    } catch (_) {
      return;
    }

    if (computed.display === "none") return;

    // 1. Handle images (logos & full-viewport bright backdrops)
    if (tag === "IMG") {
      if (isLikelyPageBackdrop(el, computed)) {
        setTrackedStyle(el, "filter", "brightness(0.32) contrast(1.06) saturate(0.85)");
      } else if (isLikelyDarkLogoImg(el)) {
        setTrackedStyle(el, "filter", "invert(0.92) hue-rotate(180deg) brightness(1.08)");
      }
      return;
    }

    if (tag === "VIDEO" || tag === "CANVAS" || tag === "IFRAME" || tag === "PICTURE") {
      return;
    }

    // 2. Handle bright background-image gradients, light SVG/hero backgrounds, and full-viewport backdrop divs
    const bgImg = computed.backgroundImage;
    if (bgImg && bgImg !== "none") {
      if (isGradientBright(bgImg)) {
        setTrackedStyle(
          el,
          "background-image",
          "linear-gradient(135deg, #101318 0%, #161b24 55%, #11151c 100%)"
        );
      } else if (isLikelyPageBackdrop(el, computed)) {
        setTrackedStyle(el, "filter", "brightness(0.32) contrast(1.06) saturate(0.85)");
      } else if (bgImg.includes("url(")) {
        const rect = el.getBoundingClientRect();
        const isLargeSection = rect.width >= (window.innerWidth || 1280) * 0.45 && rect.height >= 160;
        if (isLargeSection && (bgImg.toLowerCase().includes(".svg") || bgImg.toLowerCase().includes("hero") || bgImg.toLowerCase().includes("pattern") || bgImg.toLowerCase().includes("bg"))) {
          // Multiply-blend the light decorative background image onto a dark base without dimming child text/cards
          setTrackedStyle(el, "background-color", "#141820");
          setTrackedStyle(el, "background-blend-mode", "multiply");
        }
      }
    }

    // 3. Handle background-color (preserves transparent layers & brand buttons!)
    const bgColor = parseColorString(computed.backgroundColor);
    const isRootOrWrapper =
      tag === "HTML" || tag === "BODY" ||
      (el.parentElement === document.body && el.getBoundingClientRect().height >= (window.innerHeight || 600) * 0.85);
    const nextBg = transformBackgroundColor(bgColor, isRootOrWrapper);
    if (nextBg) {
      setTrackedStyle(el, "background-color", nextBg);
    }

    // 4. Handle text color (preserve already-light text on brand buttons)
    const textColor = parseColorString(computed.color);
    if (textColor) {
      const nextText = transformTextColor(textColor);
      if (nextText && !hasPreservedColoredBg(el)) {
        setTrackedStyle(el, "color", nextText);
      }
    }

    // 5. Handle borders per-side ONLY where a border actually exists
    const borderSides = [
      ["borderTopWidth", "borderTopStyle", "borderTopColor", "border-top-color"],
      ["borderRightWidth", "borderRightStyle", "borderRightColor", "border-right-color"],
      ["borderBottomWidth", "borderBottomStyle", "borderBottomColor", "border-bottom-color"],
      ["borderLeftWidth", "borderLeftStyle", "borderLeftColor", "border-left-color"]
    ];
    for (const [wProp, sProp, cProp, cssProp] of borderSides) {
      if (computed[sProp] !== "none" && computed[wProp] !== "0px") {
        const bc = parseColorString(computed[cProp]);
        const nextBc = transformBorderColor(bc);
        if (nextBc) {
          setTrackedStyle(el, cssProp, nextBc);
        }
      }
    }

    // 6. Soften harsh light-mode box-shadows on elevated cards/modals
    const shadow = computed.boxShadow;
    if (shadow && shadow !== "none" && !shadow.includes("inset")) {
      const parsedBg = bgColor ? rgbToHsl(bgColor.r, bgColor.g, bgColor.b) : null;
      if (parsedBg && parsedBg.l > 0.75) {
        setTrackedStyle(el, "box-shadow", "0 6px 28px rgba(0, 0, 0, 0.52), 0 0 0 1px rgba(255, 255, 255, 0.06)");
      }
    }
  }

  function patchShadowRoot(shadowRoot) {
    if (!shadowRoot || patchedShadowRoots.has(shadowRoot)) return;
    patchedShadowRoots.add(shadowRoot);
    try {
      let s = shadowRoot.getElementById(SHADOW_STYLE_ID);
      if (!s) {
        s = document.createElement("style");
        s.id = SHADOW_STYLE_ID;
        s.textContent = `
          :host {
            color-scheme: dark !important;
          }
          ${fluentDarkTokensCss}
        `;
        shadowRoot.appendChild(s);
      }
      shadowRoot.querySelectorAll("*").forEach(child => queueElement(child));
    } catch (_) {}
  }

  function queueElement(el) {
    if (!dynamicActive || !el || el.nodeType !== Node.ELEMENT_NODE) return;
    pendingQueue.add(el);
    scheduleFlush();
  }

  function queueSubtree(root) {
    if (!dynamicActive || !root) return;
    if (root.nodeType === Node.ELEMENT_NODE) {
      pendingQueue.add(root);
    }
    if (root.querySelectorAll) {
      const all = root.querySelectorAll("*");
      for (let i = 0; i < all.length; i++) {
        pendingQueue.add(all[i]);
      }
    }
    scheduleFlush();
  }

  function scheduleFlush() {
    if (rafScheduled || !dynamicActive) return;
    rafScheduled = true;
    requestAnimationFrame(flushQueue);
  }

  function flushQueue() {
    rafScheduled = false;
    if (!dynamicActive) {
      pendingQueue.clear();
      return;
    }

    const BATCH_LIMIT = 140;
    let processed = 0;
    const iter = pendingQueue.values();

    while (processed < BATCH_LIMIT) {
      const next = iter.next();
      if (next.done) break;
      const el = next.value;
      pendingQueue.delete(el);
      if (el.isConnected) {
        adaptElement(el);
      }
      processed++;
    }

    if (pendingQueue.size > 0 && dynamicActive) {
      scheduleFlush();
    }
  }

  let dynamicDomReadyListener = null;

  function runDynamicPass() {
    if (!dynamicActive || !document.body) return;
    // Fast synchronous pass for compact pages (like login screens) so there is zero pop-in
    const elements = document.body.querySelectorAll("*");
    if (elements.length <= 260) {
      adaptElement(document.body);
      for (let i = 0; i < elements.length; i++) {
        adaptElement(elements[i]);
      }
    } else {
      queueSubtree(document.body);
    }

    if (!dynamicObserver && document.documentElement) {
      dynamicObserver = new MutationObserver(mutations => {
        if (!dynamicActive) return;
        for (const m of mutations) {
          if (m.type === "childList") {
            for (const node of m.addedNodes) {
              if (node.nodeType === Node.ELEMENT_NODE) {
                queueSubtree(node);
              }
            }
          } else if (m.type === "attributes" && m.target?.nodeType === Node.ELEMENT_NODE) {
            if (m.attributeName === "class") {
              queueElement(m.target);
            }
          }
        }
      });
      dynamicObserver.observe(document.documentElement, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ["class"]
      });
    }
  }

  function startDynamicEngine() {
    if (dynamicActive) {
      if (document.readyState !== "loading" && document.body) {
        queueSubtree(document.body);
      }
      return;
    }
    dynamicActive = true;

    // Defer getComputedStyle() passes until DOMContentLoaded to avoid forcing a
    // premature isolated-world style recalc that triggers cross-world-for-csp preload warnings.
    if (document.readyState === "loading") {
      if (!dynamicDomReadyListener) {
        dynamicDomReadyListener = () => {
          dynamicDomReadyListener = null;
          runDynamicPass();
        };
        document.addEventListener("DOMContentLoaded", dynamicDomReadyListener, { once: true });
      }
      return;
    }

    runDynamicPass();
  }

  function stopDynamicEngine() {
    dynamicActive = false;
    pendingQueue.clear();
    rafScheduled = false;

    if (dynamicDomReadyListener) {
      document.removeEventListener("DOMContentLoaded", dynamicDomReadyListener);
      dynamicDomReadyListener = null;
    }

    if (dynamicObserver) {
      dynamicObserver.disconnect();
      dynamicObserver = null;
    }

    for (const el of modifiedElements) {
      try {
        restoreElementStyles(el);
      } catch (_) {}
    }
    modifiedElements.clear();

    for (const sr of patchedShadowRoots) {
      try {
        sr.getElementById?.(SHADOW_STYLE_ID)?.remove();
      } catch (_) {}
    }
    patchedShadowRoots.clear();
  }

  // ---------------------------------------------------------------------------
  // Site Profile & Native Dark Detection
  // ---------------------------------------------------------------------------

  function determineBestProfile(host, defaultMode, siteSettings = {}) {
    if (siteSettings?.[host]?.mode && ["filter+", "filter", "dynamic", "static"].includes(siteSettings[host].mode)) {
      return siteSettings[host].mode;
    }

    const lowerHost = (host || "").toLowerCase();

    // Specific video / heavy media sites that require filter+ for proper media color preservation
    const mediaDomains = [
      "youtube.com", "youtu.be", "vimeo.com", "twitch.tv", "netflix.com",
      "hulu.com", "disneyplus.com", "spotify.com", "soundcloud.com",
      "figma.com", "canva.com", "maps.google.com"
    ];
    if (mediaDomains.some(domain => lowerHost === domain || lowerHost.endsWith("." + domain))) {
      return "filter+";
    }

    return defaultMode || "dynamic";
  }

  /**
   * Temporarily suspends xDarkGuard's own injected <style> elements and root colorScheme
   * so native-dark and brightness checks inspect the page's true un-modified styles.
   */
  function withoutOwnStyles(fn) {
    const mainStyle = document.getElementById(STYLE_ID);
    const flashStyle = document.getElementById(FLASH_BLOCKER_ID);
    const root = document.documentElement;
    const prevMainDisabled = mainStyle ? mainStyle.disabled : null;
    const prevFlashDisabled = flashStyle ? flashStyle.disabled : null;
    const prevColorScheme = root ? root.style.colorScheme : "";
    const hadOurColorScheme = root?.dataset?.xdgSetColorScheme === "true";

    // Snapshot and temporarily suspend any dynamic inline overrides so probes see true native colors
    const suspendedDynamic = [];
    if (modifiedElements.size > 0) {
      for (const el of modifiedElements) {
        const saved = originalInlineStyles.get(el);
        if (!saved) continue;
        const currentApplied = [];
        for (const [prop, orig] of saved.entries()) {
          currentApplied.push([prop, el.style.getPropertyValue(prop), el.style.getPropertyPriority(prop)]);
          if (orig.value) {
            el.style.setProperty(prop, orig.value, orig.priority);
          } else {
            el.style.removeProperty(prop);
          }
        }
        suspendedDynamic.push([el, currentApplied]);
      }
    }

    if (mainStyle) mainStyle.disabled = true;
    if (flashStyle) flashStyle.disabled = true;
    if (root && hadOurColorScheme) {
      try {
        root.style.colorScheme = "";
      } catch (_) {}
    }

    try {
      return fn();
    } finally {
      if (mainStyle) mainStyle.disabled = prevMainDisabled;
      if (flashStyle) flashStyle.disabled = prevFlashDisabled;
      if (root && hadOurColorScheme) {
        try {
          root.style.colorScheme = prevColorScheme;
        } catch (_) {}
      }
      for (const [el, applied] of suspendedDynamic) {
        for (const [prop, val, prio] of applied) {
          if (val) {
            el.style.setProperty(prop, val, prio);
          }
        }
      }
    }
  }

  function isElementAlreadyDark() {
    return withoutOwnStyles(() => {
      try {
        const root = document.documentElement;
        const body = document.body;

        // 1. Check exact class tokens on root or body (avoid substring false-positives like "black-friday" or "dark-header")
        const rootTokens = (root ? root.className : "").toString().toLowerCase().split(/\s+/).filter(Boolean);
        const bodyTokens = (body ? body.className : "").toString().toLowerCase().split(/\s+/).filter(Boolean);
        const exactDarkClasses = new Set([
          "dark", "night", "vscode-dark", "tw-dark",
          "ui-dark", "is-dark", "color-scheme-dark", "mode-dark",
          "app-dark", "theme-night", "theme-dark", "dark-theme", "dark-mode"
        ]);
        for (const token of rootTokens) {
          if (exactDarkClasses.has(token)) return true;
        }
        for (const token of bodyTokens) {
          if (exactDarkClasses.has(token)) return true;
        }

        // 2. Check attributes on root or body
        const attrs = [
          "data-theme", "theme", "data-color-mode", "color-scheme",
          "data-bs-theme", "data-ui-theme", "data-mode", "data-scheme", "dark"
        ];
        for (const attr of attrs) {
          const rootVal = (root ? root.getAttribute(attr) || "" : "").trim().toLowerCase();
          const bodyVal = (body ? body.getAttribute(attr) || "" : "").trim().toLowerCase();
          if (rootVal === "dark" || rootVal === "night" || rootVal === "dark-mode" || rootVal === "dark-theme" || (attr === "dark" && rootVal === "true")) return true;
          if (bodyVal === "dark" || bodyVal === "night" || bodyVal === "dark-mode" || bodyVal === "dark-theme" || (attr === "dark" && bodyVal === "true")) return true;
        }

        // 3. Check inline style / color-scheme (only if not set by xDarkGuard)
        const rootStyle = (root ? root.getAttribute("style") || "" : "").toLowerCase();
        const bodyStyle = (body ? body.getAttribute("style") || "" : "").toLowerCase();
        if (rootStyle.includes("color-scheme: dark") || rootStyle.includes("color-scheme:dark") ||
            bodyStyle.includes("color-scheme: dark") || bodyStyle.includes("color-scheme:dark")) {
          return true;
        }

        // 4. Check meta color-scheme (only if explicitly dark-only, NOT "light dark").
        // Note: intentionally do NOT check meta[name="theme-color"], because light sites
        // frequently set theme-color to a dark brand accent (e.g. navy/blue) for the mobile toolbar.
        const metaColorScheme = document.querySelector('meta[name="color-scheme"]');
        if (metaColorScheme && metaColorScheme.content) {
          const val = metaColorScheme.content.trim().toLowerCase();
          if (val === "dark" || val === "only dark") {
            return true;
          }
        }

        // 5. Check cookies (YouTube f6=400, theme=dark, etc.)
        if (document.cookie) {
          const cookie = document.cookie.toLowerCase();
          if (
            cookie.includes("f6=400") || cookie.includes("f6=40") ||
            cookie.includes("theme=dark") || cookie.includes("theme=night") ||
            cookie.includes("dark_mode=1") || cookie.includes("dark_mode=true") ||
            cookie.includes("darkmode=1") || cookie.includes("darkmode=true") ||
            cookie.includes("color_mode=dark") || cookie.includes("twilight-theme=dark") ||
            cookie.includes("night_mode=1")
          ) {
            return true;
          }
        }

        // 6. Check LocalStorage if accessible (exact dark values only)
        try {
          const darkKeys = ["theme", "color-mode", "dark-mode", "theme-preference", "colorScheme", "ui-theme"];
          for (const k of darkKeys) {
            const val = (localStorage.getItem(k) || "").trim().toLowerCase().replace(/^["']|["']$/g, "");
            if (val === "dark" || val === "night" || val === "dark-mode" || val === "dark-theme") {
              return true;
            }
          }
        } catch (_) {}

        // 7. Check computed style only after initial HTML/preload parsing completes.
        // Only treat explicit color-scheme: dark as a guaranteed native-dark signal here;
        // background darkness is evaluated holistically by content.js isPageTooBright()
        // so a dark <html> fallback behind a white page never masks a bright site.
        if (document.readyState !== "loading") {
          if (body) {
            try {
              const computed = getComputedStyle(body);
              if (computed.colorScheme === "dark") return true;
            } catch (_) {}
          }
          if (root) {
            try {
              const computed = getComputedStyle(root);
              if (computed.colorScheme === "dark") return true;
            } catch (_) {}
          }
        }
      } catch (_) {}

      return false;
    });
  }

  function injectPreHeadStyle(styleEl) {
    const target = document.documentElement || document.head || document;
    if (target && target.insertBefore) {
      if (!styleEl.isConnected) {
        target.insertBefore(styleEl, target.firstChild);
      }
    } else {
      const observer = new MutationObserver(() => {
        const root = document.documentElement || document.head;
        if (root && root.insertBefore) {
          if (!styleEl.isConnected) root.insertBefore(styleEl, root.firstChild);
          observer.disconnect();
        }
      });
      observer.observe(document, { childList: true, subtree: true });
    }
  }

  // ---------------------------------------------------------------------------
  // Instant Pre-Paint (document_start)
  // ---------------------------------------------------------------------------

  const host = location.hostname;
  let fastCached = null;
  try {
    const rawSession = sessionStorage.getItem(SESSION_KEY);
    if (rawSession) fastCached = JSON.parse(rawSession);
  } catch (_) {}

  if (!fastCached) {
    try {
      const rawLocal = localStorage.getItem(LOCAL_KEY);
      if (rawLocal) fastCached = JSON.parse(rawLocal);
    } catch (_) {}
  }

  let initialEnabled = true;
  let initialMode = "dynamic";

  if (fastCached) {
    if (fastCached.isIgnored || fastCached.enabled === false || fastCached.isNativeDark) {
      initialEnabled = false;
    } else {
      initialEnabled = true;
      initialMode = fastCached.mode && cssByMode[fastCached.mode]
        ? fastCached.mode
        : determineBestProfile(host);
    }
  } else {
    if (isElementAlreadyDark()) {
      initialEnabled = false;
    } else {
      initialMode = determineBestProfile(host);
    }
  }

  // Instant pre-paint to prevent white canvas flash
  if (initialEnabled) {
    const flashStyle = document.createElement("style");
    flashStyle.id = FLASH_BLOCKER_ID;

    const isFilterMode = initialMode === "filter" || initialMode === "filter+";
    const isUserExplicit = fastCached?.userExplicit;
    const modeCss = (isFilterMode && !isUserExplicit)
      ? baselineDarkCss
      : (cssByMode[initialMode] || cssByMode["dynamic"]);

    flashStyle.textContent = `/* xDarkGuard instant dark pre-paint (${initialMode}) */\n${modeCss}`;
    injectPreHeadStyle(flashStyle);
    if (document.documentElement) {
      document.documentElement.dataset.xdarkguardMode = initialMode;
      try {
        document.documentElement.style.colorScheme = isFilterMode ? "light" : "dark";
        document.documentElement.dataset.xdgSetColorScheme = "true";
      } catch (_) {}
    }
  }

  // ---------------------------------------------------------------------------
  // Apply Settings
  // ---------------------------------------------------------------------------

  function apply(settings = {}) {
    let style = document.getElementById(STYLE_ID);

    if (!settings.enabled) {
      stopDynamicEngine();
      style?.remove();
      const flashBlocker = document.getElementById(FLASH_BLOCKER_ID);
      flashBlocker?.remove();
      if (document.documentElement) {
        delete document.documentElement.dataset.xdarkguardMode;
        delete document.documentElement.dataset.xdarkguardAuto;
        delete document.documentElement.dataset.xdgSetColorScheme;
        if (settings.isNativeDark) {
          document.documentElement.dataset.xdarkguardNative = "true";
        } else {
          delete document.documentElement.dataset.xdarkguardNative;
        }
        try {
          document.documentElement.style.colorScheme = "";
        } catch (_) {}
      }
      try {
        const disabledObj = JSON.stringify({
          enabled: false,
          mode: settings.mode,
          isIgnored: !!settings.isIgnored,
          isNativeDark: !!settings.isNativeDark
        });
        sessionStorage.setItem(SESSION_KEY, disabledObj);
        localStorage.setItem(LOCAL_KEY, disabledObj);
      } catch (_) {}
      return;
    }

    const mode = cssByMode[settings.mode] ? settings.mode : "dynamic";
    const isFilterMode = mode === "filter" || mode === "filter+";

    // Cleanly restore any dynamic inline overrides when switching to a non-dynamic mode
    if (mode !== "dynamic") {
      stopDynamicEngine();
    }

    if (!style) {
      style = document.createElement("style");
      style.id = STYLE_ID;
      injectPreHeadStyle(style);
    } else if (!style.isConnected) {
      injectPreHeadStyle(style);
    }

    style.textContent = `/* xDarkGuard mode: ${mode} */\n${cssByMode[mode]}`;

    if (document.documentElement) {
      document.documentElement.dataset.xdarkguardMode = mode;
      delete document.documentElement.dataset.xdarkguardNative;
      try {
        // Filter modes require light color-scheme so native controls invert to dark
        document.documentElement.style.colorScheme = isFilterMode ? "light" : "dark";
        document.documentElement.dataset.xdgSetColorScheme = "true";
      } catch (_) {}
    }

    const flashBlocker = document.getElementById(FLASH_BLOCKER_ID);
    if (flashBlocker && flashBlocker !== style) {
      flashBlocker.remove();
    }

    if (mode === "dynamic") {
      startDynamicEngine();
    }

    try {
      const enabledObj = JSON.stringify({
        enabled: true,
        mode,
        isIgnored: false,
        isNativeDark: false,
        userExplicit: !!settings.userExplicit
      });
      sessionStorage.setItem(SESSION_KEY, enabledObj);
      localStorage.setItem(LOCAL_KEY, enabledObj);
    } catch (_) {}
  }

  globalThis.xDarkGuard = {
    apply,
    cssByMode,
    determineBestProfile,
    isElementAlreadyDark,
    withoutOwnStyles,
    parseColorString,
    isGradientBright,
    // Exposed for automated testing
    _internal: {
      parseColorString,
      rgbToHsl,
      hslToRgb,
      transformBackgroundColor,
      transformTextColor,
      transformBorderColor,
      isGradientBright
    }
  };
})();
