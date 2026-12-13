# Changelog

## Notes
- **version format:** single version <major>.<minor>.<patch>, taken from `fe/package.json`. 

## Release 1.0.0 - 13 December 2026
- Port the fiscal engine from Python to TypeScript (`fe/src/domain/fiscal`): calculations now run in the browser.
- Static export (`output: "export"`) published by GitHub Actions on GitHub Pages: https://andrealenzi11.github.io/fisco-fiasco/ (no custom domain).
- Remove backend (FastAPI), database (PostgreSQL), Nginx, VPS scripts/guides and Docker files.
