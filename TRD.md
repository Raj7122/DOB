Technical Requirements Document (TRD) - Prototype & Mockup Phase

Project: DOB ECB Violations App for Madison (Interactive Prototype)
Owner: Rajiv / Pursuit
Date: March 19, 2026
Reference: PRD - DOB ECB Violations App

1. System Overview & Architecture

This application is a high-fidelity interactive prototype of the specialized tracker for DOB ECB violations. The primary goal of this build is to demonstrate the UI/UX, workflow, and feature set to stakeholders without relying on live external APIs or production databases.

All data—including NYC Open Data records, skip-tracing results, and generated documents—will be heavily mocked using local state, static JSON payloads, and mock data generators.

1.1 Tech Stack

Frontend (High-Fidelity UI):

React 18+ with Vite (TypeScript)

Material UI (MUI) v5+ (DataGrid, custom DateCalendar components, Icons)

Emotion for styling (MUI default)

React Router v6+ for navigation

React Context API + useState for state management

Mock Backend / Data Layer:

faker.js (For generating realistic addresses, names, and violation numbers)

MSW (Mock Service Worker) or Local Context Providers (To intercept API calls and return mock JSON)

LocalStorage (To temporarily persist user actions like edits, status changes, and invoices during the demo session)

1.2 Development & Mock Tooling

Seed Script (mockDataSeeder.ts): A utility script that runs on application load to generate a baseline of 50-100 realistic DOB ECB violations, complete with randomized hearing dates (past and future), varying penalty amounts, and realistic NYC addresses.

Mock Clock: Ability to simulate "time travel" in the UI to demonstrate how the Calendar Horizon System colors change (green → orange → red) as hearing dates or 30-day late fee deadlines approach.

1.3 Prototype Scope

Mock Features for Demonstration:

Dashboard: Pre-populated with 100 mock violations grouped by 3 fictional distressed building addresses.

Calendar Command Center: Fully interactive calendar showing mock hearing dates that filter the DataGrid.

Violation Detail Modal: A fully populated modal with simulated "Silent Status Changes" (e.g., showing a fake history of penalty increases).

Mock Skip Tracing (Simulated Post-MVP): A button that triggers a 1.5-second loading spinner before revealing fake contact info (John.Doe@example.com) to demonstrate the future workflow.

Answer Generator: Generates realistic narrative text using pre-written mock templates.

Invoice Editor: Allows building an invoice from the mock data and previewing the layout.

2. Mock Database Schema (Local State / JSON)

Data will be structured identically to the production schema but stored in memory or LocalStorage.

2.1 Respondent (Mocked)

id: uuid

name: Generated via Faker (e.g., "Acme Property Management LLC")

email: Populated with fake data upon clicking "Simulate Skip Trace"

phone: Populated with fake data upon clicking "Simulate Skip Trace"

2.2 Violation (Mocked)

id: uuid

violationNumber: String (e.g., "39012345X")

address: Generated NYC Address (e.g., "123 Flatbush Ave")

hearingDate: Calculated relative to today (e.g., Today + 5 days)

status: Randomly assigned ("ACTIVE", "DISMISSED", "IN VIOLATION")

penaltyAmount: Random Float ($500 - $2500)

hasSilentChange: Hardcoded to true on 15% of mock records to show UI badges

buildingBatchGroup: Hardcoded to 3 distinct addresses to show grouping

2.3 ChangeLog (Mocked)

Pre-seeded timeline events to demonstrate the history tracking in the modal (e.g., [Yesterday] penaltyAmount: $0 → $1500).

3. Simulated Backend Functions

Instead of AWS Lambdas, these will be local JavaScript functions simulating network delays and returning static/generated data.

3.1 simulateEcbSweep()

Trigger: A "Run Mock Sweep" button in a hidden developer menu.

Action: 1. Shows a 2-second loading state.
2. Randomly alters the status or penaltyAmount of 3 existing records in local state.
3. Appends a new ChangeLog entry and sets hasSilentChange = true on those records to instantly trigger the red alert badges on the Dashboard.

3.2 simulateSkipTrace()

Trigger: Clicking "Run Skip Trace" in the UI.

Action:

Sets state to loading.

setTimeout for 1500ms (to simulate API latency).

Updates the selected Respondent with a fake email and phone number.

Triggers a mock success toast notification.

3.3 simulateAnswerGenerator()

Trigger: Clicking "Generate Answer" in the UI.

Action: Takes the mock violationNumber and address and interpolates them into a hardcoded static string, returning the result instantly to the UI text field.

4. Frontend Architecture (React / MUI)

Design Language & Reference
The prototype will strictly follow the layout patterns, filtering system, and UX of the reference OATH Summons Tracker application.

Split-View CalendarDashboard Layout (35% left / 65% right).

MUI DataGrid with 5 visible columns, tinted backgrounds for hasSilentChange records.

Horizon System for Calendar (Red/Orange/Green dots below dates).

4.1 UI Layout & Navigation

/dashboard (Main entry point for prototype)

/calendar

/invoices

/templates

4.2 Core Components (Mock Implementations)

Calendar Command Center (<CalendarDashboard />):

Displays the Horizon System using the mock hearingDate and decisionMailDate data. Clicking a date instantly filters the mock array driving the DataGrid.

Dashboard (<ViolationDataGrid />):

Loads the 100 mock records instantly.

Alerts: Renders a red MUI <Badge> on any row where the mock hasSilentChange is true. Hovering over the badge shows a tooltip with the mock ChangeLog data.

Violation Detail Modal (<ViolationDetailModal />):
The focal point of the prototype, accessed by clicking any row in the mock DataGrid.

Trigger: Click row -> Opens maxWidth="lg" Dialog.

Header: Displays the mock violation number + status chip.

Left Column:

Hearing Information Card: Displays the fake hearingDate and status.

Violation Details Card: Displays the fake violationDate, sectionOfLaw, and penaltyAmount.

Deadline Card: Calculates days remaining based on the mock decisionMailDate. If set to Today + 3 days, it renders the urgency badge in Red.

Right Column:

Respondent Information Card: Shows the fake company name. Includes the "Simulate Skip Trace" button. Clicking it triggers the 1.5s loader, then reveals a fake email/phone.

Financial Information Card: Highlights the mock penalty amount.

Answer Generator Widget: A <TextField> that pre-fills with the mocked template text when opened.

Change History Card: A vertical timeline rendering the pre-seeded mock ChangeLog array (e.g., "March 18: Status changed from ACTIVE to APPEaled").

Internal Notes Card: Multiline <TextField> that saves to local React state (simulating persistence).

Invoice Editor (<InvoiceBuilder />):

Reads the selected mock violation and auto-populates line items (e.g., "Representation for DOB ECB violation 39012345X at 123 Flatbush Ave").

5. Mock Integrations

5.1 NYC Open Data API -> Replaced by mockDataSeeder.ts

No network requests will be made to Socrata. All "ingested" data is generated locally upon application mount.

5.2 Skip Tracing API -> Replaced by setTimeout

No network requests will be made to third-party skip tracers. The delay and response are completely simulated to demonstrate the UX flow and UI loading states.

5.3 Authentication -> Bypassed

The application will load directly into the authenticated state (/dashboard) as the "Madison" user for seamless demonstration purposes.A