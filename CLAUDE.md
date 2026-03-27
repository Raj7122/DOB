# CLAUDE.md - AI Assistant Guide for DOB ECB Violations App

## Project Overview

**DOB ECB Violations App** is a high-fidelity interactive prototype of a specialized tracker for NYC Department of Buildings Environmental Control Board violations. Built for **Madison** by Rajiv / Pursuit.

**This is a PROTOTYPE**: All data is mocked locally. No real backend, no real API calls, no real authentication. The app loads directly into the authenticated state as the "Madison" user for seamless demonstration.

**Reference Project**: This prototype follows the layout patterns, filtering system, and UX conventions established in the **OATH Summons Tracker** application (`../OATH Summons Tracker/`). When unsure about UI patterns, consult that codebase — particularly:
- `src/theme.ts` — premium MUI theme to clone and adapt
- `src/pages/CalendarDashboard.tsx` — split-view layout pattern
- `src/components/SummonsDetailModal.tsx` — detail modal pattern
- `src/components/SummonsTable.tsx` — DataGrid configuration

**Companion Document**: Always read `TRD.md` for complete functional requirements, mock data schemas, and acceptance criteria. When there is a conflict between CLAUDE.md and TRD.md, **TRD.md takes precedence**.

---

## Tech Stack (MANDATORY)

### Frontend
- **Framework**: React 18+ with Vite (TypeScript)
- **UI Library**: Material UI (MUI) v5+
  - `@mui/material`
  - `@mui/x-data-grid` (main violation table)
  - `@mui/x-date-pickers` (calendar component)
  - `@mui/icons-material`
- **Styling**: `@emotion/react`, `@emotion/styled` (MUI default)
- **Routing**: `react-router-dom` v6+
- **State Management**: React Context API + `useState` only
- **Mock Data**: `@faker-js/faker`
- **Dates**: `dayjs`
- **Build Tool**: Vite
- **Type Checking**: TypeScript strict mode
- **Linting**: ESLint with TypeScript rules
- **Testing**: Vitest (if applicable)

### FORBIDDEN
- Redux, Zustand, MobX, Jotai, Recoil (state management)
- Tailwind CSS, CSS Modules, styled-components (styling)
- Any backend framework (Express, Next.js API routes, etc.)
- AWS Amplify, Supabase, Firebase (no cloud services)
- Any real database

---

## Project Structure

```
/
├── src/
│   ├── main.tsx                        # Entry point
│   ├── App.tsx                         # Router, ThemeProvider, Context providers
│   ├── theme.ts                        # MUI theme (adapt from OATH Summons Tracker)
│   ├── pages/
│   │   ├── Dashboard.tsx               # /dashboard - Main entry, split-view
│   │   ├── CalendarDashboard.tsx        # /calendar - 35% calendar | 65% DataGrid
│   │   ├── InvoiceBuilder.tsx           # /invoices - Invoice editor
│   │   └── Templates.tsx               # /templates - Answer generator templates
│   ├── components/
│   │   ├── Layout.tsx                  # App shell: header + sidebar + content
│   │   ├── Header.tsx                  # Top bar with "Madison" user display
│   │   ├── CalendarCommandCenter.tsx   # Left panel: DateCalendar + horizon dots
│   │   ├── ViolationDataGrid.tsx       # Right panel: MUI DataGrid, 5 columns
│   │   ├── ViolationDetailModal.tsx    # Row click -> maxWidth="lg" Dialog
│   │   ├── InvoicePreview.tsx          # Invoice line-item builder
│   │   ├── ChangeHistoryTimeline.tsx   # Vertical timeline of ChangeLog entries
│   │   ├── AnswerGeneratorWidget.tsx   # TextField with template pre-fill
│   │   └── SkipTraceButton.tsx         # 1.5s loading spinner -> fake contact info
│   ├── contexts/
│   │   ├── ViolationContext.tsx        # Global violation data + CRUD operations
│   │   ├── MockUserContext.tsx         # Hardcoded "Madison" user
│   │   └── CalendarFilterContext.tsx   # Selected date / filter state
│   ├── types/
│   │   ├── violation.ts               # Violation, Respondent, ChangeLog interfaces
│   │   ├── invoice.ts                 # Invoice, LineItem interfaces
│   │   └── common.ts                  # HorizonLevel, ViolationStatus, etc.
│   ├── mock/
│   │   ├── mockDataSeeder.ts          # Generates 50-100 violations on mount
│   │   ├── mockAddresses.ts           # 3 hardcoded fictional NYC addresses
│   │   ├── mockChangeLogs.ts          # Pre-seeded ChangeLog entries
│   │   ├── mockTemplates.ts           # Answer generator template strings
│   │   ├── simulateEcbSweep.ts        # Alters 3 records, adds ChangeLogs
│   │   ├── simulateSkipTrace.ts       # 1.5s delay -> fake contact info
│   │   └── simulateAnswerGenerator.ts # Interpolates violation data into template
│   ├── utils/
│   │   ├── horizonSystem.ts           # Red/Orange/Green deadline calculation
│   │   ├── localStorageKeys.ts        # All LocalStorage key constants
│   │   ├── dateHelpers.ts             # dayjs utility functions
│   │   └── formatters.ts             # Currency, date, violation number formatting
│   └── hooks/
│       ├── useViolations.ts           # Wraps ViolationContext consumption
│       ├── useCalendarFilter.ts       # Calendar date selection state
│       └── useLocalStorage.ts         # Generic LocalStorage read/write hook
├── public/
│   └── favicon.ico
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── TRD.md                              # Technical Requirements Document
└── CLAUDE.md                           # This file
```

Key points:
- `mock/` is separate from `utils/` — all fake data and simulation functions live there
- `types/` mirrors the mock database schema from TRD.md Section 2
- Pages are thin orchestrators; components contain the real logic
- Each simulated backend function (TRD Section 3) gets its own file in `mock/`

---

## Development Commands

```bash
npm run dev          # Start Vite dev server (http://localhost:5173)
npm run build        # TypeScript check + Vite production build
npm run lint         # ESLint check
npm run preview      # Preview production build locally
```

---

## Coding Conventions

- **TypeScript strict mode**: `"strict": true` in tsconfig.json. No `any` types unless absolutely necessary
- **Functional components only**: No class components. All components use typed props interfaces
- **Props interfaces**: Define `ComponentNameProps` interface above each component
- **Hooks pattern**: `useState` for local state, Context for shared state. Custom hooks in `src/hooks/` prefixed with `use`
- **File naming**: PascalCase for components (`ViolationDetailModal.tsx`), camelCase for utils and hooks (`horizonSystem.ts`, `useViolations.ts`)
- **One component per file**: Helper sub-components can live in the same file if small and only used by parent
- **Import order**: React first, then third-party (MUI, dayjs), then local (contexts, types, utils, components). Blank line between groups
- **Exports**: Named exports for `types/`, `utils/`, `mock/`, `hooks/`. Default exports for pages and components
- **Conventional commits**: `feat(calendar): add horizon dot rendering`, `fix(grid): correct badge tooltip`, `chore(deps): upgrade MUI`
- **Comments**: Required on all mock simulation functions and horizon system calculations

---

## MUI / Styling Guidelines

### Theme
- `src/theme.ts` is the single source of truth for all colors, typography, shadows, and component overrides
- Clone and adapt from OATH Summons Tracker's `theme.ts`

### Horizon System Colors
- **Red / Critical** (`error.main`): Hearing date within 0-3 days or past due
- **Orange / Approaching** (`warning.main`): Hearing date within 4-14 days
- **Green / Future** (`success.main`): Hearing date 15+ days away

### Styling Approach
- Use MUI `sx` prop for one-off styles on MUI components
- Use `styled()` from `@mui/material/styles` for reusable styled components
- Use `alpha()` from `@mui/material/styles` for transparent color variants
- **Never** use inline `style={}`, raw CSS files, Tailwind, or CSS Modules

### Component Styling Standards
- Cards: `borderRadius: 16`, soft diffuse shadows
- Buttons: `borderRadius: 10`
- Dialogs: `borderRadius: 16`
- DataGrid: No vertical borders, soft row hover, 58px row height, 600-weight column headers
- Typography: `h3` page titles, `h4` section titles, `subtitle2` card headers, `body2` content
- Chips: `"error"` for IN VIOLATION/DEFAULT, `"success"` for DISMISSED, `"info"` for ACTIVE

### Split-View Layout
- Left panel: `width: 35%` (Calendar Command Center)
- Right panel: `width: 65%` (DataGrid)
- Mobile (below `md`): Stack vertically, calendar in collapsible `Drawer`

---

## Mock Data Conventions

### Seeding
- `mockDataSeeder.ts` runs in `App.tsx` via `useEffect` on first render
- Checks LocalStorage for existing data; if none, generates and stores the full dataset
- Generates **50-100 violations** across exactly **3 fictional NYC building addresses**

### Building Addresses (hardcoded in `mockAddresses.ts`)
- e.g., "142-15 Rockaway Blvd, Jamaica, NY 11436"
- e.g., "1847 Flatbush Ave, Brooklyn, NY 11210"
- e.g., "503 W 139th St, New York, NY 10031"

### Data Distribution
- **Violation number format**: `"39012345X"` (8 digits + letter suffix)
- **Hearing dates**: ~30% past, ~20% within 14 days (urgency demo), ~50% 15+ days out
- **Status weights**: 60% `"ACTIVE"`, 20% `"IN VIOLATION"`, 20% `"DISMISSED"`
- **Silent changes**: `hasSilentChange: true` on exactly 15% of records, with corresponding ChangeLog entries
- **Respondent contacts**: `email` and `phone` start as `null`, populated only via `simulateSkipTrace()`

### LocalStorage Keys (defined in `localStorageKeys.ts`)
- `"dob_ecb_violations"` — serialized violation array
- `"dob_ecb_respondents"` — serialized respondent array
- `"dob_ecb_changelogs"` — serialized changelog map
- `"dob_ecb_invoices"` — saved invoice drafts
- `"dob_ecb_notes"` — internal notes per violation
- `"dob_ecb_seeded"` — boolean flag indicating initial seed has run

### UUIDs
- Use `crypto.randomUUID()` (native browser API). No `uuid` npm package needed.

### Data Shape
- Must match TRD.md Section 2 exactly (same field names, types, structure)

---

## State Management Patterns

### Contexts
- **ViolationContext** (global): Holds violation array, provides `getViolations()`, `updateViolation(id, partial)`, `getViolationById(id)`. Reads/writes LocalStorage on every mutation.
- **CalendarFilterContext** (global): Holds `selectedDate: Dayjs | null`, `activeFilters: ViolationStatus[]`. Consumed by CalendarCommandCenter and ViolationDataGrid.
- **MockUserContext** (global): Provides `{ name: "Madison", role: "admin" }`. Exists so components reference `user.name` without hardcoding.

### Rules
- `useState` for component-internal state only (modal open/close, loading, form fields)
- `useMemo` for derived state (filtered/sorted arrays). Never store derived state in Context
- No prop drilling beyond 2 levels — move to Context instead
- Each context file exports: Context object, Provider component, custom hook (e.g., `useViolations()`)

---

## Simulated Backend Functions

### `simulateEcbSweep()`
- **Trigger**: "Run Mock Sweep" button in hidden dev menu
- **Action**: 2-second loading state → randomly alters `status` or `penaltyAmount` on 3 records → appends ChangeLog entries → sets `hasSilentChange = true` → updates LocalStorage

### `simulateSkipTrace(respondentId: string)`
- **Trigger**: "Run Skip Trace" button in ViolationDetailModal
- **Action**: Loading state → `setTimeout` 1500ms → updates respondent with faker email/phone → MUI Snackbar success toast

### `simulateAnswerGenerator(violation: Violation)`
- **Trigger**: "Generate Answer" button in modal
- **Action**: Takes violation number + address → interpolates into hardcoded template → returns instantly → populates TextField

All functions should:
- Return a `Promise` for consistent async patterns
- Update ViolationContext state AND LocalStorage
- Trigger appropriate UI feedback (spinners, toasts)

---

## Routes & Navigation

| Route | Component | Description |
|-------|-----------|-------------|
| `/` | — | Redirects to `/dashboard` |
| `/dashboard` | Dashboard | Main entry point, split-view layout |
| `/calendar` | CalendarDashboard | Calendar-focused view |
| `/invoices` | InvoiceBuilder | Invoice creation from violation data |
| `/templates` | Templates | Answer generator template management |

- No authentication guards — all routes accessible immediately
- No 404 page — unknown routes redirect to `/dashboard`

---

## Domain Terminology

- **DOB**: Department of Buildings (NYC agency issuing violations)
- **ECB**: Environmental Control Board (adjudicatory body for DOB violations, now part of OATH)
- **OATH**: Office of Administrative Trials and Hearings (parent agency of ECB)
- **Violation**: Citation for a building code infraction with number, address, hearing date, penalty, status
- **Respondent**: Property owner/entity responsible for the violation
- **Hearing Date**: When the case is heard before ECB/OATH. Drives Horizon System colors
- **Decision Mail Date**: When the hearing decision was mailed. Triggers 30-day late fee window
- **Penalty Amount**: Dollar amount assessed ($500-$2,500 in mock data)
- **Silent Change**: When status/penalty changes without notification. Flagged with `hasSilentChange: true` and red badge
- **Horizon System**: Red/Orange/Green urgency colors for calendar dots and deadline cards
- **ChangeLog**: Timestamped record of field changes, displayed as vertical timeline
- **Skip Trace**: Finding contact info for a respondent (simulated with 1.5s delay + fake data)
- **ECB Sweep**: Checking for new/updated violations (simulated by `simulateEcbSweep()`)
- **Answer Generator**: Generates legal response text from violation data using templates
- **Building Batch Group**: Violations grouped by building address (3 fictional addresses)
- **Late Fee Deadline**: 30 calendar days from Decision Mail Date

---

## Constraints (DO NOT DO)

- NO real API calls — no fetch to NYC Open Data, no network requests
- NO real authentication — app loads as "Madison", no login page
- NO real database — all data in React state + LocalStorage
- NO Redux, Zustand, MobX, or any external state library
- NO Tailwind CSS, CSS Modules, or styled-components
- NO backend framework (Express, Next.js API routes)
- NO environment variables or `.env` files
- NO deployment configuration (no CI/CD, no Docker)
- NO real PDF generation — render invoice layout in-browser with MUI
- NO over-engineering error handling for mock data

---

## AI Assistant Guidelines

### Before Starting Any Task
1. **Read TRD.md first** for functional requirements
2. **Check constraints** above before adding libraries or features
3. **Reference OATH Summons Tracker** when unsure about patterns

### When Writing Code
- Use functional components with hooks exclusively
- Use MUI components for all UI — no custom CSS frameworks
- Add a JSDoc comment at the top of every component explaining what it renders and which TRD section it implements
- Prototype mindset: prefer speed and visual fidelity over production-grade code
- Hardcoded values are acceptable where they serve the demo

### Testing (Low Priority)
- Focus is on UI fidelity and demo readiness, not test coverage
- If tests are written: use Vitest, test mock data seeder and horizon calculations
- Design `horizonSystem.ts` to accept a reference date parameter for testability

---

*This document is a companion to TRD.md. When there is a conflict, TRD.md takes precedence.*
