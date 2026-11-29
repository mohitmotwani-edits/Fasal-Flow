# FasalFlow

The Modern Mandi is the FasalFlow public landing page, built with React and Vite. Visitors can follow the farm-to-market journey and explore illustrative produce listings. Account access and onboarding are planned for a future release.

The landing page lives in `src/features/landing/`. Photo credits and instructions for downloading the licensed originals are in `src/assets/photos/CREDITS.md`.

## Requirements

- Node.js 22.x; `.nvmrc` pins the local setup version.
- npm (the lockfile records the resolved dependency versions).

## Run locally

```powershell
Set-Location 'D:\Fasal Flow'
npm.cmd ci
npm.cmd run dev
```

Open the local URL printed by Vite, normally `http://localhost:5173`.
Use Ctrl+C to stop the server. Dependencies are already installed in this workspace;
`npm.cmd ci` is for a fresh checkout or a clean reinstall.

On this Windows environment, use `npm.cmd` because PowerShell blocks `npm.ps1`.
In a shell where `npm` works normally, the same commands can use `npm`.

## Commands

| Command                    | Purpose                                             |
| -------------------------- | --------------------------------------------------- |
| `npm.cmd run dev`          | Start Vite with hot module replacement.             |
| `npm.cmd run build`        | Generate the production bundle in `dist/`.          |
| `npm.cmd run preview`      | Serve the production bundle locally after building. |
| `npm.cmd run lint`         | Run ESLint; warnings fail the check.                |
| `npm.cmd run format`       | Format source and configuration with Prettier.      |
| `npm.cmd run format:check` | Check formatting without modifying files.           |

The preview command is for local verification, not production hosting.

## Project structure

```text
public/                 Static files served unchanged
src/
  app/                  Root application composition
    App.jsx
  assets/               Images, fonts, and assets imported by source code
  components/           Reusable UI shared across features
  features/             Future domain features, grouped by feature
  hooks/                Shared React hooks
  services/             Future API clients and external integrations
  styles/               Global styles
    global.css
  utils/                Shared pure utility functions
  main.jsx              React entry point
.editorconfig           Shared editor conventions
.env.example            Environment variable guidance
.nvmrc                  Node version used for setup
eslint.config.js        JavaScript and React lint rules
.prettierignore         Formatter exclusions
.prettierrc.json         Formatter conventions
index.html              HTML entry point
jsconfig.json           JavaScript editor support and @/ alias
package.json            Dependencies and commands
package-lock.json       Reproducible dependency resolution
vite.config.js          Vite, React plugin, and @/ alias
```

Empty folders contain `.gitkeep` files so they can be tracked by Git. Add modules
only when needed. Keep feature-specific components, hooks, and services inside
their feature; promote code to shared folders when it is reused. Imports starting
with `@/` resolve to `src/` in both Vite and supporting editors.

## Environment configuration

No `.env` file is required to run the initial app. When configuration is needed,
copy `.env.example` to `.env.local` and add public `VITE_` variables. Vite embeds
these variables in browser code; keep credentials on a server. Local environment
files, dependencies, and build output are excluded from Git.

## Tooling

- Runtime: React and React DOM.
- Development: Vite, the official React plugin, ESLint, Prettier, and React type
  definitions for JavaScript editor completion.

Routing, state libraries, UI kits, and backend clients can be added when a feature
requires them.

## Landing page V1

The implementation adds reusable header, hero, journey, marketplace, produce card,
dialog, intelligence, final CTA, footer, and photo components under
`src/features/landing/`. Design tokens and responsive layouts are in
`src/styles/global.css`. Sample listing data and release notices are kept in
`src/features/landing/data.js`. No additional npm dependencies were required.

Lint, production build, and formatting checks passed. Chromium checks covered
1440 ? 1000, 1280 ? 800, 768 ? 1024, 390 ? 844, and 360 ? 800, including
filters, listing dialogs, navigation, menu closing, focus restoration, and overflow.
The built production page was also checked.

The workspace blocks external binary downloads. Licensed photos are configured
with bundled, AI-generated WebP fallbacks. Fraunces and Manrope use pinned CDN
files with system fallbacks and font-display swap. IBM Plex Mono is local.
Authentic photos and exact display typography require those external assets to
be reachable. The photo downloader can vendor the credited originals once
network access is available. Account access, onboarding, and legal documents
display explanatory next-release messages.

## Phase 2 application demo

Open `http://localhost:5173/#/demo` after starting Vite to choose a Farmer Demo or
Buyer Demo account. The public landing page remains at `http://localhost:5173/`.

Farmer routes use `#/farmer/overview`, `#/farmer/harvest`, `#/farmer/new`,
`#/farmer/edit/<listing-id>`, `#/farmer/matches`, `#/farmer/enquiries`,
`#/farmer/insights`, and `#/farmer/profile`. Buyer routes include
`#/buyer/overview` and `#/buyer/profile`. Hash routes work with static hosting.

The shared shell, farmer pages, listing wizard, browser store, and demo fixtures
are organized in `src/features/office/`. `src/app/Root.jsx` chooses the landing
page or lazily loaded application using the URL hash. Existing landing sections
and styles are preserved. No new dependencies are required.

The selected demo role, profiles, and published listings persist under the
localStorage key `fasalflow.office.v1`. This is a client-side demonstration, with
no authentication or backend. Browser storage is scoped to the current origin.
Deleting that key resets the sample data on the next reload. Storage failures are
reported before a change is committed. Changes in other tabs are reflected, and
editing a stale listing asks the user to reopen it. Demo activity and enquiries
are fixed fictional examples. Buyer matching and AI-assisted recommendations are
planned. The insights page provides a simple field-based listing checklist.

The listing wizard accepts up to four JPEG, PNG or WebP photos, each up to 8 MB
before resizing. Uploaded images are resized to at most 1,000 pixels on the
longest edge and saved as WebP data URLs. Browser storage capacity limits the
number of photos/listings. Sample photo references remain stable across builds.
Quantities support kg, quintals and tonnes. The overview converts active lots
to kg and excludes sold lots. The existing font/CDN delivery limitation described
above still applies.

Verification covered lint, production build, browser create/edit/delete/sold
flows, photo uploads, form validation, reload persistence, role switching, profile
updates, and responsive layouts at 1440, 1280, 768, 390 and 360 pixels.

## Phase 3 buyer workspace

Choose Buyer Demo at `http://localhost:5173/#/demo`. The procurement desk is
at `#/buyer/overview`, with `#/buyer/explore`, `#/buyer/produce/<listing-id>`,
`#/buyer/saved`, `#/buyer/requirements`, `#/buyer/enquiries`, and the existing
`#/buyer/profile`. Buyer components, styles, selectors and schema validation
live in `src/features/buyer/`.

The marketplace reads the same `listings` collection used by the Farmer Workspace
in `fasalflow.office.v1`. The schema extension adds buyer saved/recent listing IDs,
requirements and enquiry drafts without replacing Phase 2 listings or profiles.
No separate buyer inventory is created. Deleted lots are removed from bookmarks
and recently viewed IDs. Drafts retain their historical crop name when a lot
is deleted and clearly show its unavailability.

Available listings are shown by default. Search matches crop names and varieties,
and location uses case-insensitive text matching. Category names are inferred from
crop names because the existing harvest wizard has no category field. Unrecognized
crops appear in Other produce. Price filters/sorting normalize to INR per kg and
quantity filters/sorting normalize to kg, including quintals and tonnes. Cards
retain the original lot unit and asking price. New lots record a creation timestamp
and supplier display name. Legacy lots without creation timestamps retain their
stored order when sorted by newest.

Saved lots, recent views and buying requirements persist locally. Required dates
must be today or later. Uploaded farmer photos and bundled sample photos are reused
with no external asset downloads. Enquiries are explicitly local drafts, with
no delivery backend. Send Enquiry opens draft preparation, and saving a draft
does not claim to notify a farmer. There are zero active sent enquiries. Existing
fictional farmer enquiry fixtures are not attributed to this buyer account.

Production-browser acceptance checks created an Acceptance Tomatoes listing in
the Farmer Workspace, confirmed the exact lot in the Buyer marketplace, changed
500 kg at INR 19/kg to 700 kg at INR 21/kg, confirmed the updated buyer details,
marked it sold, and verified its removal from the available view. Deletion
removed it from marketplace and saved results. Checks also covered all filters,
normalized sorting, grid/list views, photo selection, bookmarks, recent views,
requirements validation/persistence/removal, drafts, storage failures, storage
events, keyboard focus, mobile navigation, and six buyer screens at five viewport
sizes. Phase 2 functional checks, ESLint and the production build passed.

## Phase 4 matching and enquiry engine

Farmer Buyer Matches at `#/farmer/matches` and Buyer Listing Matches at
`#/buyer/matches` use the same deterministic scoring service in
`src/services/matching.js`. Crop identity is a hard gate. Normalization handles
case, punctuation, whitespace, the word fresh and a conservative plural map.
Unrelated crops do not match.

Scoring uses crop 40, quantity 25, location 20 and price 15 points. Exact and
fully covered quantities receive 25. Partial supply covering at least half the
requirement receives rounded proportional points capped at 24. Supply below
half receives zero quantity points and is labeled insufficient. Units normalize
to kg and INR/kg. Exact location labels receive 20, a shared comma-delimited
label receives 12, and differing labels receive zero. No distances are inferred.
Asking prices within a supplied budget receive 15. Missing values and
above-budget asks receive zero for that factor with an explanation. A blank
target price is now allowed in Buying Requirements. Scores describe compatibility
and never a sale probability. Required dates exclude expired requirements,
while additional quality notes are displayed for review and are not scored.

All enquiries now live in the root `enquiries` collection inside the existing
`fasalflow.office.v1` store. Previous buyer drafts migrate into this collection
as unsent Draft records. Profiles receive stable demo identity IDs and legacy
listings/requirements receive the corresponding ownership references. Existing
listings, bookmarks, profiles and requirements are retained. Earlier static
farmer enquiry examples are retired in favor of actual submitted local records.

Send Enquiry now submits a persistent New record to the Farmer demo inbox with
a unique ID, buyer/farmer/listing references, requested quantity, optional offer,
message, creation/update timestamps, revision and status history. Saving a draft
remains possible and never puts it in the farmer inbox. Submission converts the
same draft reference to New. Requested quantities must be positive and within
the current lot quantity. Offers may be blank or non-negative. The form uses
the listing unit for both quantity and price. Repeated submission of the same
request ID cannot create duplicate records.

Allowed farmer transitions are New to Accepted, Declined, Negotiating or Closed;
Negotiating to Accepted, Declined or Closed; and Accepted/Declined to Closed.
Closed is terminal. Sold/deleted lots cannot be accepted or moved to Negotiating,
but their history can be declined or closed and remains visible to both parties.
Acceptance checks current available quantity and unit. It does not reserve or
deduct inventory, complete an order or execute payment.

The store rereads current browser data before mutations, rejects stale listing
and enquiry revisions, checks for intervening storage changes before writing,
and propagates storage events across tabs. Corrupt data is reported and not
automatically overwritten. Browser storage capacity and the existing shared
demo-role/session behavior remain frontend limitations. This milestone provides
local demo persistence, not server-side transactions or multi-user authentication.

Run `npm.cmd test` for 14 built-in Node tests of scoring, normalization, missing
values, quantity/unit handling, transitions, migration and malformed records.
Lint, build, formatting and production Chromium checks passed. The complete
500 kg listing, 400 kg requirement, 300 kg enquiry, farmer acceptance and buyer
reload workflow passed. Browser checks also covered draft migration, invalid
quantity/offer values, missing budgets, duplicate submission, storage failure
rollback, sold/deleted lots, cross-tab updates, stale edits and five viewport sizes.

## First Vercel deployment

The repository-root `vercel.json` selects Vite, `npm ci`, `npm run build`, and
`dist` as the deployment output. Use the repository root as the Vercel Root
Directory. Node.js is pinned to 22.x in `package.json` and the root lockfile
metadata to match the tested local major version. No environment variables or
Supabase credentials are required for this demo.

Keep hash routes such as `/#/demo`, `/#/farmer/overview`, and
`/#/buyer/explore`. Fragments are handled by the browser and the server receives
`/`, so no SPA catch-all rewrite is required. Bare paths such as
`/buyer/explore` are not application routes.

The deployment preparation check passed the local production build and found
no secret indicators in the checked source/configuration files or generated
bundle. Only the non-secret `.env.example` exists in this workspace.
`node_modules`, `dist`, private `.env` files, direnv state, and local
`.vercel` files are ignored. Keep credentials out of `VITE_` variables because
Vite embeds those values into browser code.

This workspace currently has no Git repository, so committed files and history
could not be audited. For Git-based deployment, a repository must be created
and pushed separately before it can be imported into Vercel. No repository or
Vercel project was created during preparation. Vercel CLI deployment is also
possible after connecting the intended account. An actual Vercel build and
public URL have not been verified.

Demo data remains local to each browser and origin. Localhost data will not
transfer automatically to the deployed domain, and visitors do not share a
server-side database. Existing external font/photo sources can fail on
restricted networks; the existing system-font and local-image fallbacks remain.
