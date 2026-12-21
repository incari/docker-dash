# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.4.1] - 2026-12-21

### Added

- **Product shell.** A desktop sidebar (brand, Panel/Accesos/Ajustes navigation,
  system snapshot, notifications bell and add action), an overview strip on the
  Panel, and a command palette (Ctrl/⌘+K) that searches shortcuts, containers,
  hosts and actions from anywhere.
- **Container drawer.** Opening a container from Accesos or the palette shows
  sampled CPU/memory stats and a log tail, refreshed on demand, alongside
  start/stop/restart. On mobile the drawer is full-screen and collapses with
  swipe, Escape or the close button.
- **Notifications.** Container start/stop transitions raise local notifications
  (persisted in the browser, capped, with an unread badge) in a notifications
  panel reachable from the sidebar — and, on small screens, from the header bell.
- **Host-network web UI ports.** Containers sharing the host network publish no
  ports in the Docker API; well-known ones now surface their default web UI
  port (Home Assistant 8123, docker-dash 3000), other host-network containers
  are labelled as such, and internal services list their exposed-but-unpublished
  ports instead of pretending to have none.
- **Collapsible sidebar.** The desktop sidebar collapses to an icon rail
  (72px, tooltips on every action); the choice is remembered.
- **Domain documentation.** `GLOSSARY.md` canonical terms and architecture
  decision records under `docs/adr/`.

### Changed

- **Rack-signal theme.** New default palette (ink background, signal cyan)
  derived from the existing theme variables, self-hosted Inter Variable and
  JetBrains Mono, translucent blurred header, unified card shell. Existing
  theme presets keep working.
- Sentence-case UI copy throughout, and settings consolidated into one view
  (appearance, language, data, icon migration).
- The Reorder button is always available: from Accesos or Ajustes it enters
  edit mode and goes to the Panel, where cards can be dragged and grouped.
- Overview stats are no longer duplicated on desktop now that the sidebar
  carries the same snapshot.
- pnpm-only lockfiles (npm/yarn locks removed), Node 22 minimum, and CI now
  type-checks and lints both the backend and the frontend.

### Fixed

- Port selection prefers the web UI port over peer/data ports that Docker
  lists first, for both display and shortcut creation.
- Stale tabs after a redeploy: a lazy chunk that no longer exists now reloads
  the page once to pick up the new asset hashes instead of ending on an error
  card.
- Touch targets raised to 40px across cards, drawer, header, settings and host
  management; mobile card overflow and long image digests in the drawer fixed.

## [0.3.0] - 2026-11-30

### Security

A review of the whole surface - API, uploads, fleet, container image - and the
fixes that came out of it. None of these change how the dashboard is used.

- **No more CORS.** The API used to answer any origin, so a web page open in
  another tab on the same network could stop containers or replace the
  database through the import endpoint. The frontend is same-origin and never
  needed it.
- **Security headers** via helmet: a content-security-policy that allows no
  inline scripts (the feedback widget's origin is named explicitly),
  `frame-ancestors 'none'` against clickjacking, `nosniff`. The service worker
  is registered from the bundle instead of an inline script so the policy can
  be strict. HSTS is deliberately left off: the usual install is plain HTTP on
  a LAN.
- **Uploads are checked three times**: extension and declared type must agree
  and be on the allow-list, the stored name is generated, and the file's own
  bytes are sniffed after the write. SVG is no longer accepted, in the UI or
  through the MCP `upload_icon` tool. `/uploads` is served with `nosniff` and a
  sandboxing policy, so a file from before these checks cannot run as code on
  this origin either.
- **Import files are validated** field by field before anything is deleted: a
  `javascript:` URL or a field of the wrong type is refused with a message
  naming the field.
- **Server addresses** may not point at link-local or wildcard addresses
  (`169.254.x.x`, `0.0.0.0`, `::`).
- **Rate limits** on `/api/upload`, `/api/hosts/test`, `/api/import` and
  `/mcp`. `TRUST_PROXY` makes them see the real client behind a proxy.
- **The frontend build lives in its own folder** (`/app/public`); it used to
  share `dist/` with the backend, which `express.static` then served too.
- **Compose files** run the container read-only with all capabilities dropped
  and `no-new-privileges`. `DOCKER_HOST` lets the dashboard reach its own
  daemon through a socket proxy instead of holding the socket.
- **Dependencies**: `multer` 2.4, `express` 4.22.3, `axios` 1.20; `cors`
  removed.

### Removed

- The experimental in-browser AI chat (`@xenova/transformers`). It accounted for
  most of the frontend's known-vulnerable dependencies and downloaded models
  from HuggingFace at runtime; it was never wired to anything the dashboard
  does.

### Added

#### Agents can run the dashboard (MCP)

- **MCP endpoint** at `/mcp`, so Claude, Cursor or any MCP client can manage
  shortcuts, set the port that is really a container's web UI, group tiles into
  sections and order them, find and fix missing or broken icons (including
  uploading an image), add servers and start, stop or restart containers.
  Creating or removing containers is deliberately not offered.
- Off unless `MCP_TOKEN` is set; every request must carry it as a bearer token.

#### Several servers, one dashboard

- **Multi-server support**: one dashboard reads the Docker daemon of every
  machine you add and shows the whole fleet on one page. Nothing of docker-dash
  is installed on the other machines.
  - Servers are added as `ssh://user@machine` (through the system ssh client,
    so `known_hosts` and `~/.ssh/config` work as in a terminal) or
    `tcp://machine:2375` (a socket proxy on a trusted network).
    [docker-compose.socket-proxy.yml](docker-compose.socket-proxy.yml) is a
    starting point for the latter.
  - **Servers** panel in the Shortcuts view: add, edit, remove and test a
    server, with its reachability, Docker version and container count. ssh's
    own complaints - key not accepted, unknown host key, no `docker` on the
    PATH, no access to the socket - are shown on the card in the dashboard's
    language.
  - Containers in the Shortcuts list are grouped by server, with compose
    projects nested inside each server; favourites stay ungrouped and name their
    server on the card.
  - Search covers every server at once, and a server's name works as a filter.
  - A port-based shortcut opens the machine the container runs on, not the
    machine serving the dashboard.
  - A server that cannot be reached costs only its own containers: the rest of
    the fleet stays on screen, a read answers within about two seconds, and a
    failing server is backed off with a **Try again now** button.
  - Every shortcut records its server, so the same container name on two
    machines gets a tile each and dismissing one does not dismiss the other.
  - Export/import carries the servers, by address, and each shortcut's server
    (export version 2; version 1 files still import, filed under the local
    server).
  - The offline cache keys containers by server as well as by ID, and a failed
    cache write no longer counts as a failed fetch - it used to make the
    dashboard quietly fall back to stale data even though the server had just
    answered.
  - New env vars: `HOST_NAME`, `HOST_TIMEOUT_MS`, `HOST_CACHE_MS`,
    `HOST_DEADLINE_MS`. Migration `013_add_hosts` files every existing shortcut
    under the local server, so an upgrade looks exactly as it did before.
  - The image now ships `openssh-client`.

#### Toast Notifications (2026-02-13)

- **Toast Notifications**: Success and error messages now appear as non-blocking toast notifications in the bottom-right corner
  - Toasts auto-dismiss after a few seconds
  - Can be manually dismissed by clicking the X button
  - Different colors for success (green), error (red), info (blue), and warning (yellow)
- **Confirmation Modals**: Modals are now reserved for important actions that require user approval (delete, stop containers, etc.)

#### Icon Migration Improvements (2026-02-13)

- **Side-by-Side Icon Preview**: Migration modal now shows both current and new icons
  - See exactly what will change before applying
  - Arrow indicator between current and new icons for clarity
- **Per-Row Loading**: Each icon loads independently with its own spinner
  - No more waiting for all icons to load before seeing the list
  - Faster modal opening experience
- **Editable URLs**: All icon URLs are now editable, even for shortcuts that already have icons set
- **Smart Selection**: Only shortcuts that need updating are pre-selected
  - Shortcuts already using the correct icon show "Already set" but remain unchecked
  - You can still select them if you want to update anyway

### Removed

- **The agent.** Development builds read other servers through another
  docker-dash installation's `/api/agent` endpoints and an API key. Migration
  `015_retire_agents` keeps those servers and their shortcuts but switches them
  off until they are given an `ssh://` or `tcp://` address, and deletes the
  keys. `API_KEY` and `docker-compose.agent.yml` are gone.

### Fixed

#### Stability

- **`docker stop` now actually stops the app**: a `SIGTERM` listener on the
  database removed Node's default exit, so the process stayed up for the whole
  of Docker's ten-second timeout with a closed database - answering every
  request with an error while `/health` still reported 200 - and was then
  killed. It now stops accepting requests, finishes the ones in flight, closes
  the database and exits. Covered by a test that spawns the real server and
  fails after nine seconds against the old behaviour.
- **`/health` can fail**: it returns 503 when the database is unreachable or the
  process is draining, so the Dockerfile's `HEALTHCHECK` and any restart policy
  can finally see a wedged container.
- **Crashes say why**: an unhandled promise rejection is logged instead of
  silently terminating the process, and an uncaught exception is logged before
  the process exits for the restart policy to pick up.
- **One unreachable server no longer sets the pace**: a server that is asleep or
  behind a firewall that drops packets does not answer at all, and every read
  waited the full request timeout for it - measured at 6.0s, on a list the
  browser refreshes every 5s. Failing servers are now skipped for a growing
  interval (5s to 60s), and the whole fan-out answers within 2s with whatever
  has arrived. Measured on the same setup: 6.0s on every read, before; 2.0s
  twice and then ~0.04s, after. Offline cards carry a **Try again now** button,
  because a backoff is the wrong answer the moment a machine comes back.
- **A broken render no longer blanks the page**: error boundaries around the app
  and around the views show the error with a way back, and keep the header and
  navigation usable.
- **Auto-sync is not repeated once per browser tab**: it runs on every dashboard
  load and now reads every server, bypassing the container cache and looking up
  an icon per new container, so five tabs opening meant five full sweeps queued
  behind each other. A sweep from the last minute is reused instead - unless a
  server was added, removed or re-pointed, which clears it. Adding a server also
  triggers a sweep, so its containers get their shortcuts straight away rather
  than on the next reload.
- **SQLite runs in WAL mode with a busy timeout**, so two docker-dash processes
  on the same data volume - which is what an update is, briefly - take turns
  instead of one failing outright.

#### Tailscale links and adding from the dashboard (2026-11-30)

- **"Use Tailscale IP" works again**: since the offline cache arrived, saving
  the Tailscale address never finished, so the dashboard always believed
  Tailscale was unavailable - every such shortcut opened its plain address and
  the toggle disappeared from the form. It also applies only to shortcuts on
  the local server now: the detected IP is the dashboard's own machine, and a
  container on another server was being opened there.
- **Add a shortcut without leaving the dashboard**: an **Add** button in the
  header and on the empty dashboard, and a **Show on dashboard** switch in the
  form, on by default. A shortcut made with the form used to stay off the
  dashboard until it was starred on the Shortcuts page.
- **Phones get the card menu**: the default card has one layout at every width,
  with the icon in the flow and start, stop, edit and delete reachable by tap.
- **Feedback for container actions**: start, stop and restart report success
  or failure, and stopping names the container and its server.
- **Servers that do not answer are named** in a banner, and their containers'
  tiles show an "unknown" mark instead of looking like plain links.
- **Status is not colour alone**: each container state has its own shape and a
  label; the Shortcuts page lists containers first; Edit on a container without
  a shortcut opens a pre-filled form instead of silently creating one.

#### Icon Migration Fixes (2026-02-13)

- **Cached Image Spinner**: Fixed issue where spinners would persist when reopening the migration modal with cached images
- **Custom Links Visibility**: Fixed issue where custom links (non-container shortcuts) were incorrectly hidden from the dashboard

#### Correct container ports (2026-09-29)

- **Quick-add and launch buttons opened the wrong port**: Docker reports a
  container's `Ports` in arbitrary order, so Transmission showed its 51413
  peer port instead of its 9091 web UI, and Jellyfin could list 8920 or a
  discovery port before its 8096 UI. The API now sends `ports` ordered
  best-first (TCP, then a conventional web-UI private port, then the lowest
  private port - the same preference auto-sync already used), and the
  quick-add, launch, preview and modal-preselect paths pick that best port
  instead of the first entry. Covered by backend and frontend tests with
  Transmission- and Jellyfin-shaped fixtures.

## [0.2.0] - 2026-02-11

### Added

#### Homarr Dashboard Icons Integration

- **Homarr Dashboard Icons Library**: Migrated from docker-icon-vault to [Homarr Dashboard Icons](https://github.com/homarr-labs/dashboard-icons) for broader icon coverage
- **Custom Icon Mappings**: Added support for custom container icons with priority over default library
  - Custom icons defined in shared `customIconMappings.json` file (single source of truth)
  - Both backend and frontend import from the same JSON file
  - Currently supports: `docker-controller-bot`, `dropbot`, `wakebot`, `homeassistant`
  - See [CUSTOM_DOCKER_ICONS.md](CUSTOM_DOCKER_ICONS.md) for documentation
- **Enhanced Container Name Normalization**: Improved normalization to handle vendor prefixes, version tags, and instance numbers
  - Strips vendor prefixes (e.g., `linuxserver/`, `lscr.io/`)
  - Removes version tags (e.g., `:latest`, `:14.2`)
  - Handles Docker Compose instance numbers (e.g., `-1`, `-2`)
  - Extracts base names from underscored containers (e.g., `immich_postgres` → `immich`)
- **Icon Migration Modal Improvements**: Updated migration modal to reference Homarr Dashboard Icons
  - Added internationalization support for migration modal
  - English and Spanish translations for all migration UI elements
  - Clear messaging about icon source and upgrade benefits

#### Docker Icon Vault Integration (2026-02-08)

- **Automatic Icon Selection**: Integrated [docker-icon-vault](https://incari.github.io/docker-icon-vault/) with 131+ high-quality icons for official Docker images
- **Smart Icon Matching**: Automatically selects appropriate icons based on container names (nginx, postgres, redis, mysql, etc.)
- **Container Name Normalization**: Removes version tags and normalizes names for better matching
- **Fallback Support**: Unknown containers still get default icons
- **Icon Migration Tool**: New migration modal to update existing shortcuts with docker-icon-vault icons
- **Selective Migration**: Choose which shortcuts to update icons and/or descriptions
- **Docker Icon Vault Data**: Fetch icon descriptions from docker-icon-vault for better context

#### Auto-Sync Functionality (2026-02-08)

- **Automatic Container Sync**: New `/api/shortcuts/auto-sync` endpoint to create shortcuts for containers without them
- **Smart Sync**: Only creates shortcuts for containers that don't already have them

#### Enhanced Error Handling (2026-02-08)

- **Docker Connection Errors**: Better handling when Docker daemon is not running
- **Empty State Management**: Returns empty arrays instead of errors when Docker is unavailable
- **User-Friendly Messages**: Improved error messages and user feedback

### Added

#### Image Upload and Management (2026-02-07)

- **Image Upload Functionality**: Upload custom images for shortcuts directly from your device
- **Image Management**: Delete uploaded images with confirmation dialog to prevent accidental removal
- **Image Selector**: Images uploaded are now available from the icon selector when editing or creating shortcuts.
- **Gifs and SVG Support**: Added support for GIF and SVG image formats.

- **Image Storage**: Images are now stored in a dedicated `uploads` directory within the Docker container.

#### Dashboard Organization and UX (2026-02-07)

- **Edit Mode Banner**: Clear visual indicator when in edit mode with quick section creation
- **Empty Dashboard State**: Helpful onboarding experience for new users with guidance
- **Section Block Component**: Improved section management with better visual hierarchy
- **Shortcut Page** Items in shortcuts are now using the same view mode that is set in the dashboard page.
- **Drag-and-Drop Enhancements**:
  - Fixed several issues with drag-and-drop behavior, including:
  - Shortcuts within sections not being draggable on initial load
  - Empty "No Section" drop zone not accepting items
  - Props sync overwriting local state during edit mode
  - Fixed bug where reordering items where not saved
  - Improve some visual feedback on reordering items
  - **NEW** Adding reordering sections

#### View Modes and Internationalization (2026-02-07)

- **Multiple View Modes**: Switch between different layout styles in Management View
  - **Compact View**: Dense layout for viewing many shortcuts at once
  - **Icon View**: Visual grid layout emphasizing icons
  - **List View**: Detailed list with full information
  - **Table View**: Spreadsheet-style layout for power users
- **Internationalization Support**:
  - Full English and Spanish translations
  - Localized error messages and UI elements
  - Easy to extend with additional languages (PRs welcome!)
- **Conditional Star Icons**: Smart display of favorite indicators based on context
- **Enhanced Error Handling**: Better user feedback when saving shortcuts fails

#### Performance Optimizations (2026-02-07)

- **React Performance**:
  - Memoized form submission handlers with `useCallback`
  - Optimized computed values with `useMemo`
  - Reduced unnecessary re-renders in modal components
- **Validation Improvements**: Enhanced validation logic in ShortcutModal
- **Code Quality**: Improved code formatting and readability across components

#### Component Architecture (2026-02-07)

- **Modular Dashboard Components**:
  - `EditModeBanner` for edit mode status
  - `EmptyDashboardState` for onboarding
  - `SectionBlock` for section management

### Changed

#### (2026-02-11)

- **Unified Icon Mappings**: Refactored `CUSTOM_ICON_MAPPINGS` to use a single source of truth
  - Created `customIconMappings.json` as shared configuration file
  - Backend imports via `fs.readFileSync()` with ES modules support
  - Frontend imports via TypeScript JSON module resolution
  - Eliminates duplication and ensures consistency between backend and frontend

- **Icon Resolution Logic**: Updated to check custom icon mappings first before falling back to Homarr Dashboard Icons
- **Migration Modal Text**: Updated to accurately reflect Homarr Dashboard Icons as the icon source
- **Translation System**: Added complete i18n support for migration modal in English and Spanish
- **Documentation**: Created comprehensive CUSTOM_DOCKER_ICONS.md guide for adding custom icons
- **README Updates**: Enhanced README with new features section highlighting Homarr integration and custom icons

#### (2026-02-08)

- **Footer Component**: Refactored to include migration button and improved layout
- **Modal Management**: Enhanced modal system with migration modal support
- **API Service**: Added new endpoints for auto-sync and migration operations
- **Shortcut Actions**: Updated to use docker-icon-vault for automatic icon selection
- **Dashboard Data Hook**: Improved data fetching and state management
- **Confirm/Error Modals**: Enhanced styling and z-index management for better UX
- **Default Favorite Status**: Changed default `is_favorite` value from 1 to 0 for new shortcuts

#### (2026-02-07)

- Refactored DashboardView component for better maintainability
- Improved section rendering logic with enhanced type definitions
- Updated ShortcutCard components to support multiple view modes
- Enhanced responsive design for better mobile and desktop experience

### Fixed

#### (2026-02-11)

- **Icon Mapping Key Consistency**: Fixed `wakebot` key casing inconsistency between backend (`"WakeBot"`) and frontend (`wakebot`)
  - All custom icon mapping keys now use lowercase to match container name normalization
  - Ensures reliable icon matching regardless of original container name casing
- **Docker Build**: Fixed Docker build failure by copying `customIconMappings.json` to both frontend-builder and final production stages
  - Frontend build now has access to shared icon mappings during Vite build
  - Backend runtime has access to icon mappings in production container
- **Migration Icon Verification**: Fixed migration tool to verify icons exist before replacing
  - **Priority 1**: Uses custom icon mappings from `customIconMappings.json` (guaranteed to exist)
  - **Priority 2**: Verifies Homarr Dashboard Icons exist via HTTP HEAD request before using them
  - **Preservation**: Only preserves existing icons when no match is found in either custom mappings or Homarr
  - **Replaces ALL icons** (including custom URLs) if a verified Homarr icon exists for the container
  - Prevents broken image links by verifying icon URLs before replacement
  - Provides detailed logging showing which icons were verified, updated, or preserved
  - Migration may be slower due to HTTP verification, but runs only once

- **TypeScript Errors**: Fixed translation function type errors in ShortcutModal by using manual string interpolation
- **Icon Mapping Consistency**: Ensured custom icon mappings are synchronized between backend and frontend
- **Container Name Normalization**: Improved handling of complex container naming patterns (vendor prefixes, underscores, hyphens)
- **Translation Interpolation**: Fixed count parameter handling in translation strings using `.replace()` method

#### (2026-02-08)

- **Docker Connection Handling**: Fixed error when Docker daemon is not running (returns empty array instead of 500 error)
- **Container List Errors**: Gracefully handles ECONNREFUSED errors when Docker is unavailable
- **Auto-Sync Resilience**: Auto-sync now handles Docker unavailability without crashing
- **Modal Z-Index**: Fixed z-index conflicts between modals and dropdowns
- **Shortcut Card Display**: Improved icon and description rendering in all view modes

#### (2026-02-07)

- Improved drag-and-drop reliability and visual feedback
- Better error handling in image upload and shortcut saving
- Enhanced validation to prevent invalid shortcut configurations
- Fixed several issues with drag-and-drop behavior

---

[Unreleased]: https://github.com/incari/docker-dash/compare/v0.4.1...HEAD
[0.4.1]: https://github.com/incari/docker-dash/compare/v0.3.0...v0.4.1
[0.3.0]: https://github.com/incari/docker-dash/compare/v0.2.0...v0.3.0
[0.2.0]: https://github.com/incari/docker-dash/releases/tag/v0.2.0
