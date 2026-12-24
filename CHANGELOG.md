# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.5.0] - 2026-12-24

### Added

- Open the tooltip button in a new tab when this is enabled on the button in the datalayer (requires openkaarten-base 0.5.0). The link then gets `target="_blank"` and `rel="noopener noreferrer"`, and screen reader text that it opens in a new tab.

## [0.4.8] - 2026-12-23

### Fixed

- Keep the layer icon inside the filter panel when a title contains a long word. The title now wraps instead of pushing the icon out of the panel.

## [0.4.7] - 2026-11-26

### Added

- Group markers that share a location. Point features of a dataset on exactly the same coordinates (compared at 6 decimals) used to be drawn on top of each other, so only one of them could be clicked. They now become a single marker with a count badge, and its tooltip card lists every feature at that location in a scrollable list. Single-feature markers, polygons and multipoints are unchanged.

## [0.4.6] - 2026-10-20

### Security

- Prevent Server-Side Request Forgery (SSRF) on the public `proxy-datasets` REST route (CWE-918). The route no longer fetches arbitrary client-supplied URLs: the target is restricted to an http(s) datasets endpoint on a publicly routable host (loopback, private, reserved and link-local ranges are rejected), redirects are disabled by default, all fetch failures return one generic `502` (removing the port-scan oracle and error-message leak), and only well-formed JSON is returned. Same-site requests are unaffected. New filters `openkaarten_frontend_plugin_proxy_url_allowed` and `openkaarten_frontend_plugin_proxy_max_redirects` cover non-public hosts and trusted redirects.

## [0.4.5] - 2026-10-20

### Fixed

- Send the site origin as referrer on map tile requests. OpenStreetMap blocks tiles without a referrer, which sites sending `Referrer-Policy: same-origin` stripped.

## [0.4.4] - 2026-09-14

### Changed

- Regex to remove space when searching for a postal code. PDOK does not handle spaces, without it it will rank a match on woonplaatscode higher than postal code.

## [0.4.3] - 2026-09-14

### Changed

- Switched lookup api to pdok

## [0.4.2] - 2026-07-24

### Added

- Support for custom marker hex colors. Markers can now use a raw hex color (e.g. `#ff8800`) alongside the existing `marker-<name>` presets. Custom colors are applied inline via a `--owc-openkaarten-streetmap--marker-color` CSS variable, which also drives the marker's focus/hover ring, while presets keep using their stylesheet class. Unrecognised values fall back to the primary color.

## [0.4.1] - 2026-07-23

### Added

- Block setting (ToggleControl) to set the datalayer filters open or closed by default.

### Changed

- Primary color is now driven from a single CSS variable as the source of truth, so map, list view and polygon selection styling stay in sync.

## [0.4.0] - 2026-06-22

Large change: the Streetmap block can now be used multiple times on a single page.

### Added

- Support for multiple `owc-openkaarten/streetmap` blocks on one page (`multiple: true`). Each instance renders its own map, datalayer selection, filters, search field and tooltips independently.
- `window.openkaarten.maps` registry containing every map on the page, plus an optional `map` target argument on `window.openkaarten.addMarker()` and `window.openkaarten.clearLayer()` to address a specific map. Backwards compatible: `window.openkaarten.map` keeps pointing at the most recently registered map.
- Filterable proxy timeout `openkaarten_frontend_plugin_proxy_timeout` (default 15s) for external dataset requests.

### Changed

- Proxy datasets endpoint now resolves same-origin requests internally via `rest_do_request()` instead of an HTTP loopback. This prevents PHP worker deadlocks and timeouts (cURL error 28) when several maps load on one page.
- All previously global DOM ids and queries are now scoped per map instance (map container, search input, filter `aria` references, filter checkbox ids, marker highlighting and tooltip focus), so multiple maps no longer interfere with each other.
- Editor: the "Selected datalayers" preview is rendered per block instead of through a shared DOM id, so selecting datalayers in a second block now updates that block.
- Polygon selection/highlight state is scoped per map instance.
