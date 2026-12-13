# Changelog

---

## Release 1.1.2 - 13 December 2026
- Add Google Search Console verification meta tag to the root layout.

## Release 1.1.1 - 13 December 2026
- Add the project logo to the README.
- Remove the support and donation section from the About page and related copy/tests.
- Update GitHub Actions dependencies to their latest versions.

## Release 1.1.0 - 13 December 2026
- Update the fiscal rules to tax year 2027.
- Replace the parity tests against the former Python engine with readable scenario tests.
- Simplify the GitHub Pages workflow: remove the Next.js build cache step.

## Release 1.0.0 - 13 December 2026
- Port the fiscal engine from Python to TypeScript (`fe/src/domain/fiscal`): calculations now run in the browser.
- Static export (`output: "export"`) published by GitHub Actions on GitHub Pages: https://andrealenzi11.github.io/fisco-fiasco/ (no custom domain).
- Remove backend (FastAPI), database (PostgreSQL), Nginx, VPS scripts/guides and Docker files.
