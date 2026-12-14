# Changelog

Changes are verified against the supplied ZIP snapshots. Versions were developed outside GitHub; repository import dates are not original development dates.

## 1.0.4 — Desktop logo balance

- Reduce the wide-container logo rule from min(600px, 100%) to min(480px, 80%).
- Preserve the side-by-side desktop header, smaller-screen logo rule and calculation behavior.
- This is the version identified by the project owner as deployed on UNEO MEDIA.

## 1.0.3 — Header and result hierarchy refinements

- Replace the raster logo reference with the cropped SimpliPhi SVG.
- Position the logo beside the title and instructions in sufficiently wide containers, retaining a stacked header at smaller sizes.
- Move the minimum-battery result to the final card and distinguish it with a light-green background.
- Consolidate the contact introduction into one readable prompt with explicit text color.
- Keep appliance groups expanded; the proposed collapsible groups were not implemented.

## 1.0.2 — More compact desktop layout

- Add WordPress wide alignment and a 1280 px maximum calculator width, subject to the containing theme layout.
- Adjust desktop grid proportions to provide more room for appliance labels.
- Reduce desktop calculator inputs to a 33 px minimum height and tighten row/group spacing.
- Preserve the smaller-screen layout and contact-field heights.

## 1.0.1 — Clearer current readouts

- Display current at 120 V and 240 V to two decimal places, retaining trailing zeros.
- Replace the abbreviated current unit with “Amps.”
- Preserve the underlying calculation logic.

## 1.0.0 — Initial calculator

- Added a WordPress shortcode that renders the electrical-load calculator from a JSON appliance model.
- Implemented per-load energy, total energy, whole-battery sizing, maximum potential watt draw and current calculations at 120 V and 240 V.
- Preserved editable runtime and quantity inputs, custom-load rows and the 3.98 kWh capacity assumption.
- Added responsive styling, input validation, reset behavior and result invalidation when inputs change.
- Included a conditional contact demonstration with support and installer paths. It sends no request.
- Scoped styles to the calculator and conditionally enqueued calculator assets for shortcode use.

