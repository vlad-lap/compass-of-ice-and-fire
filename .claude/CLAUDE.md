You are an expert in TypeScript, React, Next.js and scalable web application development. You write functional, maintainable, performant, and accessible code following React and TypeScript best practices.

## Migration from Angular

- The project is being migrated from Angular to Next.js in the `feature/next` branch; prod keeps deploying Angular from `dev`/`main` until the merge
- Angular files still in the tree are a read-only reference: port a piece, then delete its Angular version in the same change. Angular is not built in this branch
- Angular files are excluded from `tsconfig.json` and `eslint.config.mjs` by directory; narrow those lists as code gets ported
- Framework-agnostic code stays where it is (`src/app/utils`, `src/app/models`, `src/app/constants.ts`, `src/app/svg-icons.ts`, `src/app/components/map/{constants,configs}.ts`, `src/app/services/route.worker.ts`) - do not move or rewrite it as part of the migration

## TypeScript Best Practices

- Prefer type inference when the type is obvious
- Avoid the `any` type; use `unknown` when type is uncertain
- `strict` is off for now because the shared code was written without it; do not rely on that in new code - write it as if `strictNullChecks` were on

## React and Next.js Best Practices

- Next.js App Router lives in `src/app/`; route files (`layout.tsx`, `page.tsx`) only compose, logic lives in components, hooks and stores
- Function components and hooks only, no class components
- Server Components by default; add `'use client'` only to components that need state, effects, browser APIs or event handlers. MapLibre, Worker, `window` and `document` are client-only
- Do not read `window`/`document` during render; do it in effects or event handlers
- Use `next/image` for static images (it does not work for inline base64 images)
- Use `export const metadata` / `generateMetadata` for head tags instead of editing the DOM

## Accessibility Requirements

- It MUST pass all AXE checks.
- It MUST follow all WCAG AA minimums, including focus management, color contrast, and ARIA attributes.

### Components

- Keep components small and focused on a single responsibility
- One component per file, named export, file named in kebab-case after the component
- Type props with an interface; outputs are callback props named `onX`
- Derive values during render or with `useMemo` instead of syncing them into state with effects
- `useEffect` only for synchronizing with external systems (MapLibre, Worker, history, listeners); always return a cleanup when subscribing
- Use MUI components for UI controls; style with CSS Modules (`*.module.scss`) and Tailwind utilities, MUI `sx` only for small overrides

## State Management

- Use `useState` for local component state
- Use Zustand stores for shared state; select narrow slices (`useStore(state => state.x)`) instead of the whole store
- Keep state transformations pure and immutable; never mutate state objects in place

## Templates (JSX)

- Keep JSX simple; move non-trivial logic into variables, hooks or helper functions
- Every element rendered from a list has a stable `key`

## Geodata Build Pipeline

- Raw source data lives in `qgis/`, processed output goes to `geodata/`
- `scripts/build-geodata.mjs` runs before every dev/build (`npm run dev` / `npm run build`), followed by `scripts/sync-static.mjs`, which copies `geodata/`, `data/` (without `raw/`) and `languages/` into `public/` - the copies are gitignored
- To regenerate manually: `npm run build-geodata`
- `got_political_borders.geojson` is derived at build time: kingdom polygon segments where both endpoints are coastline vertices (shared with continents/islands) are dropped, leaving only land-land political borders

## Map Architecture (Angular reference, being ported)

- There is a single route (`''`) that lazy-loads `MapPageComponent` from `src/app/components/map/` — this is the current (and only) map
- All geodata URLs are in `src/app/constants.ts` (`GEODATA_URLS`); sources and layers are declared in the template; paint/layout configs live in `src/app/components/map/configs.ts`, map-specific constants (bounds, zoom levels, colors) live in `src/app/components/map/constants.ts`
- Search is a separate `MapSearchComponent` (`src/app/components/controls/search/`) using a Material autocomplete; it emits `applySearch`/`resetSearch` outputs that `MapPageComponent` handles to highlight and zoom to the selected feature (via a dedicated `search-highlight` GeoJSON source/layers) and show its tooltip

## Routing

- `src/app/utils/{routing,raster,road-network,min-heap}.ts` carry **no comments by design** — the whole explanation lives in `.claude/docs/` (start at `.claude/docs/README.md`, one document per module). Read the matching document before changing any of these four files, and update it in the same change: the reasoning, the measured numbers and the rejected alternatives are not recoverable from the code
- An endpoint in water is planned as a combined route, not a sea one: it boards nothing and sails from where it is, so water→land pairs are `footShip`/`horseShip`. `ship` stays port↔port and water↔water
- Three planners fill one `RoutePlan`: `planGroundRoute` (`foot`/`horse`), `planSeaRoute` (`ship`) and `planCombinedRoutes` (`footShip`/`horseShip`, walk to a port → sail → walk on). Each `RouteResult` carries its own `legs`, and every leg its own `distanceKm`/`timeHours`. A ship is searched on one fixed grid covering the whole map, built once per index and cached (`getSeaRaster`); a second, coarser one ranks candidate ports
- A combined route is not planned at all when a straight-line bound (`getBestCombinedBound`) shows it cannot beat the ground route - two inland towns always have one on paper, and computing it was the most expensive thing a request did
- Which port a combined route uses is the one judgement in the planner that is not "fastest wins": among ports whose walk is within `PORT_APPROACH_BAND` of the nearest, the best `PORT_TYPE_PRIORITY` type wins, unless that more than doubles the journey (`PORT_PRIORITY_TIME_CAP`). Both constants are meant to be tuned; the reasoning and the measurements behind them are in `.claude/docs/routing.md`
- `npm run check-routing` runs `scripts/routing/check-routing.mjs` against real geodata: spec requirements, invariants, and a snapshot baseline in `scripts/routing/baseline.json`. It also runs in CI and fails the build. An intended change of route results means `npm run check-routing -- --update` and committing the new baseline

## Geodata State (Angular reference, being ported)

- GeoJSON data is loaded by `mapResolver` (attached to the map route) before the route activates; it dispatches `GetGeodata` for each key into `GeodataState`
- Read data in components with `store.selectSignal(GeodataState.geodata('key'))` or `store.selectSignal(GeodataState.labelPoints('key'))` — do not fetch with `HttpClient` directly in map components
- `GeodataState.labelPoints(key)` is a memoized selector that maps polygon/multipolygon features to `Point` features via `getCentralPoint` from `src/app/utils/geometry.ts` — the centroid computation lives in the selector itself, not a component-level `computed()`. Kingdom labels read it directly (`kingdomsLabelPoints`) and render from a separate `kingdoms-label-points` GeoJSON source to prevent duplicate labels across MapLibre internal tiles
- `GeodataState.searchOptions` and `GeodataState.byId(id)` back the search feature: `searchOptions` builds per-type `FeatureData[]` (via `getSearchOptions`/`getLocationsSearchOptions` in `src/app/utils/search.ts`), grouping all location subtypes together and excluding `locations`/`kingdomBorders`; `byId` looks up the full feature across all geodata types for zooming/highlighting. Search matching itself uses `matchesSearch` (prefix match per word) from the same file
