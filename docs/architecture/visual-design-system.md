# Studio Visual — approved visual direction
Status: user-approved prototype direction; implementation and acceptance pending. Preserve the existing editor and renderer. No production deployment or cloud provisioning.

## Tokens
Obsidian #111315; Graphite #1C2024; Slate #30363C; Mint #77DCC7; Pearl #E9ECEE; secondary #8D969F. Inter/system sans for UI; Georgia/editorial serif for expressive page previews. Spacing 4/8/12/16/24/32px; radii 6/8/10/12px. Visible focus, keyboard access, reduced motion, accessible contrast; do not use color alone for status. Light theme is a future deliverable requiring contrast validation.

## Workspace shell
Persistent grouped sidebar, project context, top toolbar, main content, contextual Copilot. Responsive collapsed sidebar with accessible labels. Preserve editor state when navigating; distinguish unsaved, saved and published versions.
- Workspace: overview, projects.
- Creation: Visual Studio, Content Studio, asset library.
- Intelligence: SEO & GEO, Tracking & UTM, Analytics, Copilot.
- Conversion: Forms, Leads & CRM.
- Infrastructure: Publishing, Domains, Integrations, Team, Settings.

## Editor
Left component library and layers, central device canvas, right inspector for content/style/data/tracking. Undo/redo, responsive preview, keyboard navigation, explicit publishing gate. Reuse schema and renderer rather than fork. Keep project documents separate. Never present demo metrics or mock integrations as live.

## Delivery sequence
1. Shared tokens and accessible shell, isolated prototype route.
2. Integrate current editor without regressions.
3. Project dashboard and content persistence through tenant-scoped API.
4. SEO/GEO and tracking contracts (see tracking-utm.md).
5. Forms, leads, analytics, domains and publishing.
6. Supervised Copilot with explicit approval for mutations.
7. Integrated acceptance: CI, Chromium, independent ZIP, parity, editor/export accessibility, reopen <=1000ms and edit/undo P95 <=100ms at 500 components, review, documentation and recorded human homologation.
No merge or Google Cloud provisioning before joint P3 approval.
