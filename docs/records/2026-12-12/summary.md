# Daily Engineering Record & Decision Journal: 2026-12-12

## 1. Executive Summary & Daily Mission
- **Mission Goal**: Design, model, publish, scaffold, implement, and verify **Form 36: AIIMS Visit: Monitoring Sheet - Input 1** (`monitoring-sheet-input-1`) with a Carbon Design System frontend display interface.
- **Operational Status**: Live hot-deployed to local OpenMRS SPA (`bundle v1.0.107`, `http://localhost/openmrs/spa`), `36/36` forms published and validated, `375/375` concepts active and verified, `110/110` unit tests passing across `41` suites, E2E smoke test passing (`1/1` in `4.31s`). Git state: uncommitted working tree (`0` commits on `2026-12-12`).

---

## 2. Tasks Completed & Deliverables (The "What")
- **Concept Modeling & MariaDB Registration (`scripts/setup_aiims_concepts.py`, `scripts/register_aiims_concepts.sql`, `aiims-esm-demographics-app/src/config/concepts.ts`, `docs/concept_registry.md`)**:
  - `c0010001-0000-0000-0000-000000000312` — **Monitoring Sheet Date** (`Date`, `datatype_id=6`)
  - `c0010001-0000-0000-0000-000000000313` — **Monitoring Sheet Attempt** (`Text`, `datatype_id=3`)
  - `c0010001-0000-0000-0000-000000000314` — **Monitoring Sheet Factor** (`Text`, `datatype_id=3`)
  - `c0010001-0000-0000-0000-000000000315` — **Monitoring Sheet IVF/ICSI** (`Coded`, `datatype_id=2`), linked to `c0010002-...-1007` (*In vitro Fertilisation (IVF)*), `c0010002-...-1009` (*IntraCytoplasmic Sperm Injection (ICSI)*), and new answer `c0010002-0000-0000-0000-000000001167` (*IVF + ICSI*).
- **AMPATH Form Schema & Backend Publishing (`forms/aiims_monitoring_sheet_input_1.json`, `scripts/publish_aiims_form.py`)**:
  - Authored single-page, single-section AMPATH JSON schema for **AIIMS Visit: Monitoring Sheet - Input 1** (`37e59734-e4ff-4fc9-b69c-5d9c79239096`).
  - Published to OpenMRS CLOB storage and verified via `/ws/rest/v1/o3/forms/37e59734-e4ff-4fc9-b69c-5d9c79239096`.
- **Frontend Microfrontend Module (`aiims-esm-demographics-app/src/monitoring-sheet-input-1/`)**:
  - Scaffolded via `npm run create-form`, registering `AIIMS_MONITORING_SHEET_INPUT_1_FORM_UUID` in `src/config/form-uuids.ts`, `order: 1` entry in `src/config/form-registry.ts`, and regenerating `src/routes.json` (`75` extensions) and `src/generated-form-extensions.ts`.
  - Implemented `monitoring-sheet-input-1.resource.ts`, `monitoring-sheet-input-1-card.component.tsx` (2-column Carbon `ObservationCard` with `ReportData` icon and `formatDate`), `monitoring-sheet-input-1-dashboard.component.tsx`, and `monitoring-sheet-input-1.test.tsx` (`4` unit tests).
  - Updated `src/shared/types.ts` (`PatientIdentifier`) and `src/shared/utils/patient-attributes.ts` (`getPatientIvfNumber` for `IVF Number` / `b5b8c9d0-0002-4000-8000-000000000002`, plus `birthDate` fallback in `getPatientAge`).
  - Updated `translations/en.json` (`646` referenced keys, `0` missing via `npm run audit:i18n`).
- **Documentation & Memory Sync**:
  - Updated `PROJECT_MEMORY.md`, `docs/concept_registry.md`, `docs/records/2026-12-12/summary.md`, `docs/records/2026-12-12/presentation_notes.md`, and `docs/records/README.md`.

---

## 3. Clinical & Technical Analysis (The Investigation)
- **Chart-First Demographics vs. Encounter Observations**:
  - Inspected `patient_identifier_type` in MariaDB and confirmed `IVF Number` (`b5b8c9d0-0002-4000-8000-000000000002`) is already registered as a first-class OpenMRS patient identifier type alongside `AIIMS UHID` (`b5b8c9d0-0001-4000-8000-000000000001`).
  - Audited `src/shared/utils/patient-attributes.ts` and `src/shared/types.ts` and found that FHIR `PatientResource` did not yet type `identifier[]` or extract `IVF Number`, and `getPatientAge` only checked `person.age` without falling back to `birthDate`.
- **Field Modeling Summary**:
  - **Read-only from patient chart**: `Name` (`getPatientDisplayName`), `Age` (`getPatientAge` with `birthDate` fallback), `IVF No.` (`getPatientIvfNumber`).
  - **Encounter observations**: `Date` (Date picker), `Attempt` (Free text), `Factor` (Free text), `IVF/ICSI` (Single-select dropdown: IVF, ICSI, IVF + ICSI).

---

## 4. Architectural Decision Records (ADRs) & Design Rationales (The "Why")
### ADR-018: Read-Only Patient Chart Resolution for Name, Age, and IVF No. on Monitoring Sheet - Input 1
- **Context & Problem**: Monitoring Sheet - Input 1 lists `Name`, `Age`, `IVF No.`, `Date`, `Attempt`, `Factor`, and `IVF/ICSI`. Re-entering patient identity fields on every monitoring encounter creates duplicate observations and risks data drift against the master patient record.
- **Decision**: Omit `Name`, `Age`, and `IVF No.` from the AMPATH JSON input schema, and instead resolve them read-only from the FHIR `Patient` resource in `useMonitoringSheetInput1` via `getPatientDisplayName`, `getPatientAge`, and `getPatientIvfNumber`.
- **Design Rationale**: Preserves single source of truth for patient demographics and department identifiers (`IVF Number`) while still displaying all 7 clinical fields together in the `MonitoringSheetInput1Card` summary view.
- **Alternatives Considered & Rejected**:
  - *Alternative 1*: Add `Name`, `Age`, and `IVF No.` as editable `obs` fields in `forms/aiims_monitoring_sheet_input_1.json`. Rejected per human lead directive to keep them read-only from the patient chart and avoid redundant data entry.
- **Consequences & Trade-offs**:
  - *Positive*: Zero duplicate demographic observations; automatic consistency with patient header and registration edits.
  - *Negative/Maintenance*: Display of `IVF No.` depends on the patient having an `IVF Number` identifier recorded on their chart (gracefully falls back to `—` when absent).

---

## 5. Human-in-the-Loop (HITL) Directives & Gatekeeping
- **Human Strategic Directives**:
  - Directed creation of `"Monitoring Sheet - Input 1"` with a frontend display interface, explicitly requesting an implementation plan before execution (`/new-form`).
  - Clarified exact field behavior before build:
    1. `Name`, `Age`, `IVF No.` -> **Read-only from patient charts**
    2. `Attempt` -> **Free text**
    3. `Factor` -> **Free text**
    4. `IVF/ICSI` -> **Single select**
- **Safety Invariants Enforced**:
  - ASCII-only hyphens in form labels (`AIIMS Visit: Monitoring Sheet - Input 1`).
  - Strict TypeScript (`noImplicitAny: true`), 100% i18n key coverage (`audit:i18n`), and `order: 1` sidebar grouping in `FORM_REGISTRY`.

---

## 6. Daily Reflection & PI Briefing Notes
- **Key Learnings**: Combining read-only FHIR `Patient` attributes (`name`, `birthDate`, `identifier`) with encounter `obs` inside a single `ObservationCard` provides clinicians with full cycle context without redundant form typing.
- **Value Delivered**: Form 36 (`Monitoring Sheet - Input 1`) is live in the AIIMS OpenMRS 3.x patient chart with full test, translation, and E2E smoke coverage.
- **Talking Points for PI / Reviewers**:
  1. Added **Form 36 (Monitoring Sheet - Input 1)** end-to-end from MariaDB concepts to live Nginx hot-deployment (`v1.0.107`).
  2. Integrated read-only patient chart extraction (`Name`, `Age`, and `IVF Number` identifier) directly into the summary card alongside encounter inputs (`Date`, `Attempt`, `Factor`, `IVF/ICSI`), preventing duplicate data entry.
  3. All quality gates passed: `36/36` forms validated, `375/375` concepts verified, `110/110` unit tests passing, `0` i18n gaps, and E2E headless smoke test passed in `4.31s`.
