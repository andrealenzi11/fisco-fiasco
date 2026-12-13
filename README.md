# fisco-fiasco

Fisco Fiasco is a web application for performing fiscal calculations in Italy.   
Currently, it supports the fiscal year 2026.   
Fisco Fiasco permits users to analyze:
- gross and net salaries,
- INPS contributions, 
- IRPEF taxes, 
- detractions, 
- bonuses, 
- regional/municipal surcharges, 
- pension fund contributions, 
- performance bonuses.

------------------------------

## Overview

- Fisco Fiasco is a **fully static website**: every fiscal calculation runs **in the browser of the client**.
- There is **no backend**, **no database** and **no data leaves the user's device**.
- All calculations are performed locally (client-side) in the browser with **TypeScript**.
- The site is built with **Next.js** in static-export mode and published on **GitHub Pages** by **GitHub Actions**. 

------------------------------

## Versioning

- The project follows **semantic versioning** with a single version number `<major>.<minor>.<patch>`, taken from `fe/package.json` file.

------------------------------

## Technology Stack

- **Next.js 16** in static-export mode (`output: "export"`): every page is pre-rendered to HTML at build time.
- **TypeScript** with strict configuration; the fiscal engine is plain TypeScript with no framework dependency.
- **React 19** and **Material-UI 9** for the UI (dark mode included).
- **Zustand** keeps the last results in memory (nothing is persisted).
- **React Hook Form** with **Yup** for form handling and field-level validation.
- **GitHub Pages** is used for hosting the static site and is deployed by `.github/workflows/deploy-pages.yml`.

------------------------------

## Project Structure

- `.github/workflows/deploy-pages.yml`: CI (lint, typecheck, tests, build) and deployment to GitHub Pages.
- `fe/`: the web application.
  * `eslint.config.mjs`: lint configuration.
  * `next.config.ts`: Next.js static-export configuration (`output: "export"`, base path).
  * `package.json`: dependencies, npm scripts and app version.
  * `package-lock.json`: exact versions of dependencies.
  * `tsconfig.json`: TypeScript (strict) configuration.
  * `fe/public/`: static assets (images, fonts, etc.).
  * `fe/scripts/`: build and development scripts.
  * `fe/src/`: global source directory for the application code (fiscal engine, services, app, components).
  * `fe/tests/`: unit tests, including parity tests against the former Python engine.
- `.gitignore`: specifies files and directories to be ignored by Git.
- `changelog.md`: release notes and version history.
- `LICENSE`: license file.
- `README.md`: this file, containing project overview, stack, architecture, and development instructions.

------------------------------

## Architecture

### Layers

```
UI (app/, components/)  ──►  services/ (use case, DI)  ──►  domain/fiscal (pure engine)
                                    │                              ▲
                                    └── logging (console/memory)   └── rules/taxYear2026.ts (data)
```

- **UI** (`app/`, `components/`): pages and React components; no fiscal logic.
- **Services**: application layer that maps the form to the engine and wires dependencies.
- **Domain**: pure and deterministic fiscal engine, with no React or browser dependency.

### Source layout (fe/src/)

#### `domain/` - business logic (pure TypeScript).
* `fiscal/`: contains the core fiscal engine logic.
  - `models.ts`: input/output models (field names identical to the former REST contract).
  - `validation.ts`: boundary validation, raising typed `ValidationError`s.
  - `rules/`: `TaxRules` interface (`types.ts`) and one data object per tax year (`taxYear2026.ts`).
    A new year or a changed bracket is a data change, not a code change.
  - `calculators/`: one pure function per fiscal concept (IRPEF in `irpef.ts`, income, rates, …), parameterized by the rules.
  - `engines/`: `fiscalReportEngine.ts` and `performanceBonusEngine.ts` compose the calculators;
    results are rounded like Python's `round()` (half-even) for parity with the old backend.
  - `region.ts`: regional/municipal surcharge data helpers.
  - `index.ts`: public entry point of the domain.
* `shared/`: rounding, domain errors and invariant guards.
  
#### `services/` - application layer.
* `fiscalCalculationService.ts`: use case (form → engines → typed `CalculationResult`).
* `formMapping.ts`: maps form values to domain input.
* `logging.ts`: console + in-memory logger (replaces the old DB error log).
* `container.ts`: composition root (dependency wiring).
* `AppServicesProvider.tsx`: React context used for dependency injection.
    
#### `app/` - Next.js App Router (routing, layout, pages).
* `layout.tsx`, `page.tsx`: root layout and home page with the form.
* `results/`, `explanation/`, `about/`, `privacy/`: other pages.
* `error.tsx`, `not-found.tsx`: error pages.
* `robots.ts`, `sitemap.ts`: generated SEO files.

#### `components/` - React UI components.
* `form/`: input form sections (income, pension, bonus, benefits, …).
* `output/`: result tables and summaries (`fiscal-report/` holds the report views).
* `views/`: page-level content components (including the form island and results panels).
* `layout/`: header, footer and client layout shell.
* `common/`: reusable widgets (tooltips, cards, copy/share buttons, route guard).

#### `content/` - static copy of the pages

#### `store/` - Zustand store (`useAppStore.ts`) keeping the last results in memory only.

#### `config/` - application configuration.
* `site.ts`: site URL and base path (the only place to change if the repository is renamed)
* `csp.ts`: Content-Security-Policy.

#### `seo/` - SEO configuration.

#### `lib/` - Next.js/MUI glue (theme registry, metadata, structured data).

#### `theme/` - Material-UI theme (light/dark).

#### `types/` - shared UI types.

#### `utils/` - formatters, HTML sanitizer and form-level validation.


------------------------------

## Local development

```bash
cd fe
npm install           # install dependencies from package.json
npm outdated          # check for outdated dependencies
npm ci                # install exact dependencies from package-lock.json
npm run dev           # run the development server at http://localhost:3000/ and create the 'fe/.next/' directory
npm test              # run unit and parity tests
npm run lint          # run the linter
npm run typecheck     # run TypeScript type checks
npm run format:check  # check code formatting with Prettier (`npm run format` to fix)
npm run build         # build the static export in 'fe/out/'
npm run preview       # serve fe/out/ like GitHub Pages: http://localhost:4173/fisco-fiasco/
```

- There is no environment configuration: the site is always published at **https://andrealenzi11.github.io/fisco-fiasco/**, so pages are served under the `/fisco-fiasco` base path, also in development.
- Site URL and base path are constants in `fe/src/config/site.ts`.
- The app version is the `version` field of `fe/package.json`.
- `fe/tests/fixtures/pythonReference.json` contains outputs of the former Python backend on 90 seeded inputs; 
- `fe/tests/fiscalEngine.golden.test.ts` requires the TypeScript engine to match them exactly.
- When a fiscal rule is changed on purpose, update the affected expectations together with the rule.

------------------------------

## Deployment on GitHub Pages

1. **Settings → Pages → Build and deployment → Source: GitHub Actions** (one-time).
2. Push to `master` (or run the workflow manually from the *Actions* tab): the workflow checks formatting, lints, type-checks,
   tests, builds `fe/out/` and deploys it to https://andrealenzi11.github.io/fisco-fiasco/.
   Pull requests to `master` run the same checks without deploying.

If the repository is renamed (or moved to another account), update `fe/src/config/site.ts`.

------------------------------

## Notes

### Content-Security-Policy

- **Problem**: GitHub Pages cannot set HTTP response headers, so the policy previously set by Nginx is emitted as a `<meta http-equiv>` tag.
- **Policy**: defined in `fe/src/config/csp.ts`.
- **Injection**:
  * a meta policy only governs what follows it in the document;
  * `npm run build` runs `fe/scripts/postbuild.mjs` (npm `postbuild` hook), which injects the tag at the top of the `<head>` of every exported page, before any script;
  * it is **not** applied by `npm run dev`.
- **Limits**:
  * headers not settable via `<meta>` (e.g. `X-Frame-Options`, `frame-ancestors`) are unavailable;
  * HTTPS is already provided by GitHub Pages.

### SEO

- `robots.txt` and `sitemap.xml` are generated at build time.
- Search engines only read `robots.txt` at the root of a host (`https://andrealenzi11.github.io/robots.txt`), so on a project page it has **no effect**.
- The sitemap can be submitted manually in Google Search Console.
