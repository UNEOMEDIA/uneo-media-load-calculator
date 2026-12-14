# UNEO MEDIA Load Calculator

A WordPress electrical-load and battery-sizing calculator built from a SimpliPhi Power engineering model. The project combines a shortcode-rendered PHP template, a JSON appliance catalogue, scoped CSS and dependency-free JavaScript.

**[Live calculator and case study](https://uneomedia.com/simpliphi-power-interactive-battery-sizing-calculator/)** · **[UNEO MEDIA](https://uneomedia.com/)**

## Background and contribution

Milo Clow originally translated SimpliPhi Power engineering spreadsheets into customer-facing WordPress calculators using Gravity Forms, extensions, custom code and collaboration with GravityWiz. The original work included reusable calculator infrastructure and a next-step contact experience.

This repository contains the current UNEO MEDIA portfolio implementation, rebuilt as a small WordPress plugin without a Gravity Forms dependency. Milo defined the requirements, supplied the engineering model, directed visual and interaction refinements, and reviewed the experience on the website. Implementation was developed with OpenAI Codex assistance. This is not the original SimpliPhi production source.

Version **1.0.4** is the owner-reported live version. The changelog documents five supplied version snapshots. Historical releases are being imported from ZIP archives; no earlier Git-based workflow or development dates are implied.

## What it does

- Provides 23 preset appliance loads and two custom-load rows, grouped by application.
- Accepts whole-number quantities and editable runtime hours. Preset wattages are read-only; custom-load wattages are editable.
- Calculates per-row and total kWh, minimum whole-battery quantity, maximum potential watt draw and equivalent current at 120 V and 240 V.
- Invalidates previously calculated results when inputs change and provides reset and validation feedback.
- Reveals a contact demonstration after calculation, with support and installer paths.

### Calculation model

For each row:

`energy (kWh) = watts × quantity × runtime hours ÷ 1000`

`minimum batteries = ceiling(total energy (kWh) ÷ 3.98)`

`maximum potential draw (W) = sum(watts × quantity)`

`current (A) = maximum potential draw ÷ voltage`

The PHI 3.8 product label and intentional **3.98 kWh** divisor are retained from the supplied model. Runtime is entered per appliance for the period being assessed. The maximum-draw figure assumes selected loads operate simultaneously; it is not a motor-starting/surge or inverter-sizing calculation.

The JavaScript uses integer-scaled decimal arithmetic for battery-count rounding to avoid an extra battery caused by binary floating-point noise at a capacity boundary. Energy and current use JavaScript numeric arithmetic; current readouts display two decimal places.

## Implementation

| File | Responsibility |
| --- | --- |
| `uneo-media-load-calculator.php` | Registers the shortcode, loads the JSON model and enqueues assets |
| `view.php` | Renders escaped WordPress markup, input labels, results and demo-contact fields |
| `loads.json` | Appliance defaults, voltage values, capacity and logo URL |
| `assets/calculator.js` | Arithmetic, validation, result state and local contact-demo behavior |
| `assets/calculator.css` | Calculator-scoped styling and responsive container rules |
| `tests/calculator.test.cjs` | Dependency-free calculation regression checks |

### Asset loading and isolation

The plugin registers its shortcode and enqueue hook when active. On singular posts, the enqueue hook checks for the shortcode in post content; the render function also enqueues assets when invoked. Calculator markup and JSON data are produced during rendering. Styles are scoped beneath `.um-load-calc`, and JavaScript initializes matching calculator roots.

This limits calculator-specific front-end assets to shortcode use rather than deliberately loading them site-wide. The PHP registration/check still runs when the plugin is active. Live-site timing and all possible theme/widget rendering routes have not been benchmarked as part of this repository preparation.

No third-party JavaScript package, build step or CDN script is required. The logo is referenced from the UNEO MEDIA media library. CSS requests Lato when available and falls back to system fonts; the plugin does not download a font.

### Contact demonstration

The contact step is a browser-only demonstration. It does not send email, call a CRM, store a lead or submit to SimpliPhi. Use sample information. Submission clears the fields and displays a demo message. This repository does not contain the separate historical InSight Mobile Data–Pardot integration.

## Installation

The plugin header declares WordPress **6.3+** and PHP **7.4+**. Modern browser support for BigInt, CSS container queries and the JavaScript APIs used here is required. These are declared requirements, not a complete compatibility certification.

1. Download the matching `uneo-media-load-calculator-1.0.4.zip` release asset.
2. In WordPress, open **Plugins → Add New Plugin → Upload Plugin**.
3. Upload the ZIP and activate it, or replace the existing plugin when updating.
4. Add a Shortcode block containing `[uneo_media_load_calculator]` to a page or post.
5. Preview it with your theme before publishing. The theme can constrain wide alignment.

Prefer the attached plugin ZIP over GitHub's automatically generated source ZIP, which includes repository documentation and tests.

## Checks

Run `node --test tests/calculator.test.cjs` with a modern Node.js installation supporting BigInt and the built-in test runner. No npm installation is needed.

The tests exercise the exported production calculation function, including empty/default loads, mixed loads, custom loads, current calculations and battery-capacity rounding boundaries. See [verification notes](docs/VERIFICATION.md) for results and limits. The checks are not an Excel-engine recalculation, a browser accessibility audit or a PHP/WordPress integration test.

## Project history

See [CHANGELOG.md](CHANGELOG.md) and [release notes](docs/release-notes/). The source snapshots remain unchanged from the uploaded ZIPs. Documentation and tests were added during repository preparation.

## Branding and scope

SimpliPhi Power names and logo references identify the historical client work; they do not imply current sponsorship. Engineering inputs and branding are not offered under a newly selected open-source license. No repository-wide license has been added in this preparation.

This portfolio calculator is an estimate using historical assumptions, not current equipment-selection or installation guidance.
