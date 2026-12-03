# xDarkGuard

**xDarkGuard is a privacy-first Chrome extension that brings smart, customizable dark mode to bright websites using four dedicated rendering engines, automatic bright-page detection, and granular per-site controls.**

Too many websites still blast bright white backgrounds at night, while heavy dark-mode extensions either break images, slow down pages, or collect telemetry. xDarkGuard keeps everything fast and 100% local — letting you pick the exact rendering mode per site, auto-darken blinding pages, and maintain clean Include, Exclude, and Ignore lists.

---

## Why xDarkGuard?

- **Bright white websites strain your eyes** — especially at night or on high-contrast monitors when sites don't support native dark mode.
- **One-size-fits-all inversion breaks media** — naive CSS invert filters ruin photos, videos, charts, and SVG icons.
- **Many dark-mode extensions are bloated or invasive** — bundling analytics, remote scripts, or heavy background overhead.
- **xDarkGuard gives you four tailored engines with zero tracking** — choose Dynamic, Static, Filter, or Filter+ per site, auto-darken bright pages automatically, and keep all settings local.

---

## Key Features

- **Four Rendering Modes** — Switch per site or globally between **Dynamic** (adaptive dark styling for layouts, surfaces, and forms), **Static** (fast, predictable restrained dark stylesheet), **Filter** (color inversion with basic media safeguards), and **Filter+** (enhanced inversion with image, video, SVG, and canvas corrections).
- **Auto-Darken Bright Pages** — Automatically detects when a website is overly bright and applies your default dark mode to protect your eyes without needing manual setup.
- **Include, Exclude & Ignore Lists** — Run in **Include mode** (darken only listed sites) or **Exclude mode** (darken all sites except listed), plus a dedicated **Ignore list** for sites that should never be darkened or auto-darkened in either mode.
- **Instant Popup Controls** — Toggle dark mode for the current site, switch rendering mode chips (`Dynamic`, `Static`, `Filter`, `Filter+`), or add the current domain to your Include/Exclude or Ignore list right from the toolbar.
- **Document-Start & All-Frames Support** — Applies styling early at `document_start` across frames to minimize bright white flashes.
- **JSON Backup & Restore** — Export your full configuration, rendering preferences, and site lists as a `.json` file and restore them anytime.

---

## How It Works

1. **Choose Your Default Strategy** — Pick **Include mode** or **Exclude mode** and your preferred default engine (**Dynamic**, **Static**, **Filter**, or **Filter+**) in the popup or Settings page.
2. **Automatic Bright-Page Protection** — With **Auto-darken bright pages** enabled, xDarkGuard checks page brightness as you browse and darkens glaringly bright sites automatically.
3. **Fine-Tune Any Site in One Click** — Click the xDarkGuard toolbar icon to toggle the active site, switch rendering profiles on the fly, or click **Ignore** to leave a site untouched permanently.
4. **Back Up Locally** — Open **Settings & site list** to manage domains and export or import your configuration as JSON.

---

## Privacy & Security

- **Zero Telemetry & No Analytics** — No tracking beacons, no usage metrics, and no browsing history collection.
- **100% Local Storage** — All preferences, site lists, and ignore rules stay in local Chrome storage.
- **No Remote Code Execution** — Runs entirely from locally bundled Manifest V3 scripts with zero runtime calls to external servers.
- **Open Source** — Licensed under GPL-3.0 for full transparency.

---

## How It Compares

| Capability | Basic CSS Invert / Bloated Dark Extensions | xDarkGuard |
|---|---|---|
| **Rendering Flexibility** | Single fixed filter that breaks images or forms | 4 modes (`Dynamic`, `Static`, `Filter`, `Filter+`) switchable per site |
| **Smart Brightness Detection** | Manual toggle on every new bright site | Built-in **Auto-darken bright pages** with permanent Ignore list |
| **Site List Control** | Basic blacklist only | Full Include mode, Exclude mode & cross-mode Ignore list |
| **Privacy & Portability** | Often cloud-synced or ad/telemetry-backed | 100% local, zero telemetry + JSON export/import |

---

## Installation

1. Clone or download this repository.
2. Open Chrome (or any Chromium-based browser) and navigate to `chrome://extensions/`.
3. Enable **Developer mode**.
4. Click **Load unpacked** and select the root folder of this project.

## Usage

- Click the **xDarkGuard** toolbar icon to toggle dark mode for the current site, switch between `Dynamic`, `Static`, `Filter`, and `Filter+`, or click **+ Include** / **Ignore**.
- Click **Settings & site list** in the popup footer to configure default modes, toggle **Auto-darken bright pages**, edit your site and ignore lists, or export/import a JSON backup.

## Build

Package a release zip with:

```powershell
.\.build.ps1
```

## License

Licensed under the **GNU General Public License v3.0**. See [LICENSE](LICENSE) for details.
