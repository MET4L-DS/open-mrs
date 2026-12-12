# Presentation Notes — 2026-12-12

## Slide 1: Executive Summary & Milestone Achievement
- **Milestone**: Delivered **Form 36 — Monitoring Sheet - Input 1** (`37e59734-...-9096`) and **Form 37 — Monitoring Sheet - Input 2** (`37e59734-...-9097`).
- **Key Achievement**: Unified read-only patient chart identifiers (`Name`, `Age`, `IVF No.`) with cycle monitoring inputs (`Date`, `Attempt`, `Factor`, `IVF/ICSI`) in Input 1, and baseline clinical readiness (`LMP`, `OCP`, `BMI`, `Medical Illness`, `TB`, `INDN`, `AGONIST/ANTAGONIST`, `Consent`, `PAC`) in Input 2.
- **Deployment**: Hot-deployed to OpenMRS 3.x SPA (`v1.0.108`) with zero downtime.

---

## Slide 2: Clinical Workflow Impact

```mermaid
flowchart LR
    A["Patient Chart (FHIR)"] -->|"Read-only: Name, Age, IVF No."| D["MonitoringSheetInput1Card"]
    B["Clinician Form Entry (AMPATH JSON)"] -->|"Obs: Date, Attempt, Factor, IVF/ICSI"| C["OpenMRS Encounter"]
    C -->|"useFormEncounter"| D
    D -->|"2-Column Carbon Tile"| E["Live Patient Chart View"]
```

- **Zero Redundant Entry**: Clinicians do not re-type patient demographics or IVF numbers.
- **Flexible Cycle Capture**: Free-text `Attempt` and `Factor` paired with standardized single-select `IVF/ICSI` (`IVF`, `ICSI`, `IVF + ICSI`).

---

## Slide 3: Engineering Architecture & Quality Gates
- **Backend Dictionary**: `4` new question concepts (`c0010001-...-0312` to `0315`) + `1` new answer (`c0010002-...-1167`), reusing existing IVF/ICSI answer UUIDs (`1007`, `1009`).
- **Shared Chart Extractors**: Added `getPatientIvfNumber` and `birthDate` age fallback in `src/shared/utils/patient-attributes.ts`.
- **Automated Scaffolding & Sync**: Generated feature module via `npm run create-form` and `75` Single-SPA route extensions via `generate-routes`.

---

## Slide 4: Key Platform & Verification Metrics
- **Published Clinical Forms**: `37 / 37` validated against MariaDB & REST API
- **Verified Concepts**: `384 / 384` active (`0` missing, `0` retired)
- **i18n Coverage**: `662` referenced keys (`0` missing, `0` empty)
- **Unit Test Suite**: `42` files, `114 / 114` tests passing (including `8` new tests across Forms 36 & 37)
- **E2E Smoke Tests**: `aiims-monitoring-sheet-input-1` (`4.31s`) & `aiims-monitoring-sheet-input-2` (`4.11s`) passed

