# Creative Digital Lab | Studio Visual UI modernization

## Context
- Base branch: `preview/vercel-studio` (commit `9ba0d514dd79c8f9828627b0fc3ae58b6a576bb8`).
- Implementation branch: `feat/showcase-cdl-dashboard`.
- Public showcase preview: https://studio-visual-preview.vercel.app/
- Studio editor route: `/studio-v2.html`; additional editorial tool: `/dashboard.html`.
- Main, stable editor packages and backend integrations are unchanged.

## Changes
- Sidebar groups by workspace, creation/intelligence, operation/results and system. Clear active item and scrollable mobile nav.
- Dashboard header with breadcrumb, demo-only environment label and theme selector.
- Clear action to open the existing editor and content module.
- Replaced invented statistics such as `12 pages / 24 articles / 86 SEO / 148 leads` with grounded facts: three code-defined demo models, availability of linked local tools, no production metrics connection.
- Project tiles explicitly describe illustrative mockups and demo status; actions route to modules and available editors rather than implying persisted production projects.
- Theme colors: `#080B19`, `#121930`, `#A276FF`, `#49E3E5`, `#F5F7FF`. Inter for UI; JetBrains Mono reserved for technical metadata.
- The existing modules, UTM generator, lightweight content/SEO navigation, device chooser and demo theme switch remain intact.
- No new API, backend, authentication, persistence or external data sources were created.

## Validation
- Native CI runs typecheck, lint, unit tests and Vite build for all existing application entrypoints.
- Additional browser QA verifies showcase in 320, 390, 768, 1024, 1280, 1440, 1920 pixels with full-page screenshots and checks module navigation and UTM output at mobile and desktop widths.
- Existing editor browser acceptance remains independent and is not considered passing simply because showcase tests pass. In an earlier run, the 500-component performance budget exceeded its thresholds; maintain visibility of this known item.
- Screenshots are available in the `browser-evidence` artifact of a successful (or partially executed) browser workflow, under `showcase/`.

## Limitations
- The three project thumbnails are **illustrations**, not real persisted user projects. Do not represent them as screenshots from a connected backend.
- System analytics, publishing and Copilot modules remain described as planned.
- Responsive/browser checks are not a substitute for a complete manual UX review or assistive technology audit.
- Do not merge into the branch used for publication or into `main` before visual and functional approval.
