### Slide 1:

Medical Concept Architecture • CIEL & OpenMRS

CIEL and why OpenMRS uses it
CIEL (Columbia International eHealth Laboratory) is a free, ready-made dictionary of about 58,900 medical terms, built for OpenMRS.

1. Defines How to Record Terms
   CIEL gives every term a datatype (number, pick-list, text), answer choices and normal ranges. SNOMED only tells us what a term means, so with SNOMED alone we would have to define all of this ourselves. CIEL has already done it.

2. Built on OpenMRS Data Model
   It was built on the OpenMRS data model, so it fits straight into OpenMRS forms.

3. Maps to Standard Global Codes
   It maps to SNOMED CT, ICD-10, LOINC, RxNorm and more, so data stays interoperable. Clinicians use simple terms, and reports can use the global codes.

OpenMRS and CIEL have the same structure — Architectural comparison of concept storage and definitions
What it stores
OpenMRS table → main columns
CIEL field
Connection
The concept
concept → concept_id, uuid, class_id, datatype_id, is_set, retired
id, external_id (holds the UUID), concept_class, datatype, retired
Same
Names
concept_name → concept_id, name, locale, locale_preferred, concept_name_type
names: name, locale, locale_preferred, name_type
Same
Descriptions
concept_description → concept_id, description, locale
descriptions (each carries an OpenMRS UUID)
Same idea
Pick-list answers
concept_answer → concept_id, answer_concept, sort_weight
Mappings of type Q-AND-A
Same idea, stored as links
Groups (sets)
concept_set → concept_id, concept_set, sort_weight
Mappings of type CONCEPT-SET
Same idea, stored as links
Numbers (units, ranges)
concept_numeric → hi/low normal, critical, absolute, units, allow_decimal
extras: hi_absolute, low_absolute, units (others likely)
Same idea
External codes
concept_reference_source, concept_reference_term, concept_reference_map → source, code, map type
mappings: to_source_name, to_concept_code, map_type
Same idea, one list

CIEL is the OpenMRS concept model packaged for sharing. The only real difference is that CIEL stores answers, sets and codes together in one “mappings” list.

### Slide 2:

Medical Concept Architecture • Terminology Comparison

CIEL and SNOMED CT are built differently
Question
CIEL (main fields)
SNOMED CT (main columns)
The concept
id, concept_class, datatype, retired
Concepts file: id, effectiveTime, active, moduleId, definitionStatusId
Names
names: name, locale, preferred, name_type
Descriptions file: conceptId, languageCode, typeId, term, caseSignificanceId (+ id, active, module)
Links between ideas
A few types, plus answers and sets
Relationships file: sourceId, destinationId, typeId, relationshipGroup, characteristicTypeId, modifierId
Links to other dictionaries
Core feature, about 18 major ones
Separate reference-set files (map targets)
Custom lists
Sets and answer lists
Reference sets: refsetId, referencedComponentId, plus extra columns
Datatype for data entry
Yes
No
Answer choices
Yes
No
Normal and danger ranges
Yes (numeric concepts)
No
Grouping
Concept class and sets
Deep “is a kind of” family tree
Combining terms
No, ready-made only
Yes (“post-coordination”)
Cost
Free
Free in member countries, fees elsewhere.

### Slide 3:

From Clinical Form to Patient Chart: The AIIMS Lifecycle
A 7-stage workflow for reliable medical data entry in OpenMRS

The 3 Core Parts

1. Database Foundation
   Structured concepts in MariaDB.
   Every question is tied to a standard medical ID. This keeps clinical records clean, accurate, and organized.

2. Smart Form Engine
   AMPATH JSON blueprints power the form.
   (Academic Model Providing Access to Healthcare)
   Builds form fields automatically, checks entered values, and handles skip-logic as doctors type.

3. Modern Web Interface
   Single-SPA React using Carbon UI components.
   Gives clinicians a fast, user-friendly interface that plugs smoothly into OpenMRS 3.x charts.

The 7-Stage Pipeline

Stages 1–3
Define Concepts & Publish

Stages 4–6
Build UI & Add Translations

Stage 7
Quality Checks & Live Deploy

(page_18 skip)

### Slide 3B:

AI-Assisted Form Engineering: Procedural Workflow
From Clinical Spreadsheet (.csv) to Deployed OpenMRS Form

The 3-Step Procedure

1. Step 1: Clinical Specification (.csv Export)
   • The clinical protocol is structured in a Google Sheet.
   • The sheet is exported as a standard .csv file containing field names, data types, and physiological ranges.
   • The .csv file is provided to the AI Agent along with execution requirements.

2. Step 2: Automated Full-Stack Execution
   • Concept Modeling (Stage 1): The AI Agent parses the CSV and generates SQL migrations in MariaDB with numeric bounds (`concept_numeric`) and coded answers.
   • Schema Authoring (Stages 2–3): The AI Agent authors the AMPATH JSON schema with conditional skip logic and publishes it to OpenMRS via REST.
   • Code Scaffolding (Stage 4): The `create-form` CLI is executed to generate 5 React starter files and Single-SPA routes.
   • UI & Localization (Stages 5–6): Patient data hooks and Carbon observation cards are implemented, and translation keys are synchronized.
   • Pipeline Deployment (Stage 7): The automated 9-step pipeline compiles, tests, and hot-deploys the bundle into Nginx.

3. Step 3: Verification & Quality Approval
   • Automated Verification: Unit tests and E2E headless smoke tests validate schema mounting and zero runtime errors.
   • Live Chart Inspection: The form and summary card are loaded in the OpenMRS patient chart to confirm layout, validation, and data persistence.
   • Production Sign-Off: The verified form is marked active.

Key Engineering Outcomes

• Rapid Turnaround: New clinical forms implemented and verified in under 1 hour.
• Deterministic Accuracy: SQL migrations, concept UUIDs, and i18n keys are generated consistently without manual transcription errors.
• Clean Separation: Clinical definitions stay in spreadsheets; full-stack boilerplate code is automated by the AI Agent.

### Slide 4:

Stages 1 & 2 — Data Modeling & Form Blueprint
Core Setup: Medical Concepts and Form Blueprints

Pipeline Deep-Dive

Stage 1: Relational Concept Modeling
MariaDB Engine
Structured Data Only: Every medical field is tied to a unique concept ID.
Number Rules: Sets allowed min/max ranges, decimals, and units (concept_numeric).
Option Lists: Connects questions to approved answer choices (concept_answer).
Automated Setup: Built automatically using scripts/setup_aiims_concepts.py.

Stage 2: AMPATH Form Schema
forms/ Architecture
Form Blueprint: Main configuration file that builds the form (forms/aiims\_<key>.json).
Input Fields: Chooses inputs like numbers, dropdowns, checkboxes, and dates.
Skip Logic: Hides or reveals questions based on answers (hideWhenExpression).
Range Checks: Prevents entering values outside normal medical limits.

Database Table Mapping — How Different Field Types Are Stored
Concept Type
Tables Populated
Example
Numeric
concept + concept_name + concept_numeric
Cycle Length (15–90 days)
Coded (Dropdown/Radio)
concept + concept_name + concept_answer
Cycle Pattern (Regular/Irregular)
Text / Date
concept + concept_name
LMP Date, Remarks

### Slide 5:

Pipeline Deep-Dive • Stage 1 Implementation

Stage 1 Automation: Concept Modeling Script
Pseudocode Logic for setup_aiims_concepts() in MariaDB

setup_aiims_concepts.py — Pseudocode

Relational Automation Overview
scripts/setup_aiims_concepts.py

1. Docker Connection
   Establishes a direct execution pipe into the live OpenMRS MariaDB container via Docker CLI.
2. Idempotent Registration
   Checks if concept UUID exists before insertion. New concepts populate concept and concept_name; numerics get concept_numeric bounds.
3. Smart Data Migration
   If datatype changes from Coded to Text, the script auto-migrates existing clinical observations from value_coded to value_text.
4. Question-Answer Linking
   Links questions to permitted answers in concept_answer for coded dropdowns and radio selections.
5. Transactional Integrity
   Batches all SQL commands inside a single ACID transaction to guarantee zero orphaned medical data.

ALGORITHM: setup_aiims_concepts() — ACID Concept & Dictionary Provisioning
INPUT: MariaDB 10.11.7 (InnoDB) in Docker | 370 Concepts | SNOMED CT Maps
OUTPUT: Synchronized Dictionary (100% applied or 0% rollback) | SQL Script

---

PROCEDURE:

1. INITIALIZE & CONNECT: Verify active MariaDB Docker container connectivity
2. COMPILE STORED PROCEDURE `register_aiims_concepts()` WITH ACID GUARDS:
   DECLARE EXIT HANDLER FOR SQLEXCEPTION: ROLLBACK TRANSACTION ──► [Revert on error], RESIGNAL
   START TRANSACTION ──► [Opens atomic InnoDB boundary]
   // Phase A: Idempotent Concept & Numeric Metadata Provisioning
   FOR EACH concept (UUID, Name, Datatype, Class, NumericBounds, Units):
   IF concept_uuid NOT EXISTS in `concept`: INSERT INTO `concept`, `concept_name`
   IF datatype == NUMERIC: INSERT INTO `concept_numeric` (units, allow_decimal, low/hi)
   ELSE: UPDATE `concept` / `concept_numeric` metadata
   IF datatype transitioned (Coded ──► Text): AUTO-MIGRATE legacy `obs`
   // Phase B: Question-to-Answer Coded Relationships
   FOR EACH link (question_uuid, answer_uuid):
   IF NOT EXISTS in `concept_answer`: INSERT INTO `concept_answer`
   // Phase C: Standard Terminology Mapping
   FOR EACH mapping (concept_uuid, snomed_code, term_name):
   ENSURE `concept_reference_term` for 'SNOMED CT'; INSERT INTO `concept_reference_map`
   COMMIT TRANSACTION ──► [Atomically seals all ~21k SQL lines]
3. EXECUTE & CLEANUP:
   WRITE to `scripts/register_aiims_concepts.sql` ──► CALL procedure ──► DROP procedure

🤖 Procedural AI Workflow for Stage 1:
• Input: The clinical specification is exported as a .csv file and provided to the AI Agent.
• Agent Execution: The Agent analyzes field types, authors idempotent MariaDB SQL migrations, sets numeric bounds in `concept_numeric`, and links coded answers.
• Verification: Generated SQL procedures and concept mappings are validated before execution against MariaDB.

### Slide 6:

Stages 3 & 4: Form publishing & Microfrontend Code Setup
Saving the Form to OpenMRS & Creating the Frontend Code

Pipeline Deep-Dive

Stage 3: Save Form to OpenMRS
Database Storage
Run Script: The publish_aiims_form.py script reads the JSON form file.
Send to Server: Sends the form to OpenMRS via /ws/rest/v1/clrf/clrf-form.
Ready to Use: Saves the form in the database so the patient chart can load it.

Stage 4: Create Frontend Code
One Simple Command
Builds all starting files in seconds:
npm run create-form -- <key> "<Display Name>" --uuid=<uuid> --icon=<Icon>
What Gets Created:
New Directory: Creates src/<key>/ with 5 starter files.
Form Registry: Registers the form in form-uuids.ts & form-registry.ts.
Sidebar Menu: Adds the form link and icon to the patient chart menu.
Page Routes: Automatically sets up src/routes.json.
Safety Check: Undoes all changes automatically if errors are found.

### Slide 7:

Pipeline Deep-Dive • Stage 3 Implementation

Stage 3 Automation: Publishing Clinical Forms
Step-by-step logic for publishing clinical forms to OpenMRS

publish_aiims_form.py — Pseudocode

Form Publishing Overview
scripts/publish_aiims_form.py

1. Read Form Design
   Loads the interactive form layout file (forms/aiims\_\*.json) from disk.
2. Register or Update Form
   Checks if the form exists in OpenMRS. Creates it if new, or updates details like name, version, and visit type.
3. Save Form Layout
   Saves the complete form design into database storage under a unique ID.
4. Link Form to Layout
   Removes old versions and connects the form directly to its new layout design.
5. Verify Form Loads
   Tests the published form to confirm it opens smoothly and loads without errors.

ALGORITHM: publish*aiims_forms() — Publishing Clinical Forms to OpenMRS
INPUT: 35 Form Configs | JSON Layouts (forms/aiims*\*.json) | REST API & MariaDB
OUTPUT: Published Forms active in UI | 100% Verification check passed

---

PROCEDURE:
FUNCTION publish_all_forms(form_list):
FOR EACH form IN form_list:
// Step 1: Read the Form Design File
schema_json = READ_FILE(form.schema_path)
// Step 2: Register or Update the Form Metadata
existing_form = GET_FORM_VIA_API(form.uuid)
IF existing_form DOES NOT EXIST:
CREATE_FORM_VIA_API(name=form.name, uuid=form.uuid, ver="1.0", encounter="Consultation", pub=True)
ELSE: UPDATE_FORM_METADATA(form.uuid, form.name)
// Step 3: Attach the Visual Form Design into Database Storage
storage_id = GENERATE_UNIQUE_ID()
EXECUTE_DATABASE_COMMAND:
INSERT INTO clob_datatype_storage (uuid, value) VALUES (storage_id, schema_json)
DELETE FROM form_resource WHERE form_id = form.id AND name = 'JSON schema'
INSERT INTO form_resource (form_id, name, value_ref, datatype) VALUES (..., 'AmpathJsonSchema')
// Step 4: Verification Check via Web API
response = DOWNLOAD_FORM_VIA_API(form.uuid)
IF response.status == 200 AND response.has_pages:
PRINT "✓ Form Published and Verified Successfully"
ELSE: ALERT "⚠ Form verification failed"
END FUNCTION

🤖 Procedural AI Workflow for Stage 3:
• Input: The target form schema path and form UUID configuration.
• Agent Execution: The Agent validates AMPATH JSON syntax, executes `publish_aiims_form.py`, stores the layout in database CLOB storage, and verifies the HTTP 200 response from OpenMRS.
• Verification: The published form is verified as active and accessible via REST API.

### Slide 8:

Pipeline Deep-Dive • Stage 4 Implementation

Stage 4 Automation: Clinical Form Scaffolding CLI
Automatically build, register, and test OpenMRS 3.x clinical form components

scaffold_clinical_form.ts — Pseudocode

Scaffolding CLI Overview
scripts/scaffold_clinical_form.ts

1. Validate Inputs & Save Backup
   Checks the form name and icon, creates a unique form ID, and saves safety backups of existing setup files.
2. Generate Component Files
   Creates standard starter files: data fetching logic, display card, dashboard view, automated tests, and module exports.
3. Register Form & Add Translations
   Adds the form ID and details to the central list and inserts all English text labels into the language file.
4. Update App Navigation & Routes
   Runs a build step to automatically add navigation paths and connect the form to the application.
5. Run Automatic Quality Checks
   Checks code for errors and runs automated tests to ensure everything works properly (takes under 4 seconds).
6. Revert Cleanly on Any Error
   Immediately undoes all changes and restores original files if any test or check fails.

ALGORITHM: create_form() — Automated Clinical Form Scaffolding CLI for OpenMRS 3.x
INPUT SPECIFICATIONS:
• key: string // Unique form slug in kebab-case (e.g. 'antenatal-triage')
• name: string // Human-readable display label (e.g. 'Antenatal Triage')
• icon: CarbonIcon // Carbon icon identifier [default: 'ReportData']
• uuid: UUID? // Optional existing form UUID [generated if omitted]
OUTPUT SPECIFICATIONS:
• Components: 5 files in src/<key>/ (hook, card, dashboard, vitest suite, barrel index)
• Registry: 3 configs (form UUID constant, registry entry, en.json translations)
• Build & Tests: Compiled routes.json + extension manifests + passing typecheck & unit tests

---

PROCEDURE:
FUNCTION scaffold*clinical_form(key, name, icon="ReportData", uuid=None, keep_on_fail=False):
FUNCTION scaffold_clinical_form(key, name, icon="ReportData", uuid=None, keep_on_fail=False):
// Step 1: Input Validation & Transactional Snapshot
ASSERT IS_KEBAB_CASE(key) AND key NOT IN FORM_REGISTRY AND icon IN CarbonIcons
form_uuid = uuid IF uuid IS_NOT_NULL ELSE GENERATE_UUID_V4()
SNAPSHOT_FILES(form_uuids_file, form_registry_file, en_json_file)
TRY:
// Step 2: Atomic Code Generation (src/<key>/)
CREATE_DIRECTORY("src/" + key)
WRITE_FILE("src/" + key + "/" + key + ".resource.ts", SWR_HOOK_TEMPLATE(key, name, form_uuid))
WRITE_FILE("src/" + key + "/" + key + "-card.component.tsx", CARBON_CARD_TEMPLATE(key, name, icon))
WRITE_FILE("src/" + key + "/" + key + "-dashboard.component.tsx", DASHBOARD_SHELL_TEMPLATE(key, name))
WRITE_FILE("src/" + key + "/" + key + ".test.tsx", VITEST_SUITE_TEMPLATE(key, name))
WRITE_FILE("src/" + key + "/index.ts", BARREL_EXPORT_TEMPLATE(key))
// Step 3: Single-Source Registry & Localization Injection
APPEND_CONSTANT(form_uuids_file, name="AIIMS*" + TO_UPPER_SNAKE(key) + "\_FORM_UUID", value=form_uuid)
APPEND_REGISTRY_ENTRY(form_registry_file, key=key, uuid=form_uuid, name=name, icon=icon, order=1)
APPEND_TRANSLATION_KEYS(en_json_file, 8_LOCALIZED_KEYS(key, name))
// Step 4: Auto-Derive Routes & Single-SPA Lifecycles
EXECUTE_COMMAND("npm run generate-routes") // Compiles: src/routes.json & src/generated-form-extensions.ts
// Step 5: Verification Quality Gates (tsc + vitest)
tsc_status = EXECUTE_COMMAND("tsc --noEmit")
IF tsc_status != SUCCESS: THROW ERROR("TypeScript type check failed")
test_status = EXECUTE_COMMAND("npx vitest run src/" + key + "/")
IF test_status != SUCCESS: THROW ERROR("Scaffolded unit tests failed")
PRINT "✓ Form Scaffolded, Registered, and Verified Successfully (< 4s)"
CATCH error:
// Step 6: Atomic Rollback on Failure
IF NOT keep_on_fail:
DELETE_DIRECTORY("src/" + key)
RESTORE_SNAPSHOTS(form_uuids_file, form_registry_file, en_json_file)
EXECUTE_COMMAND("npm run generate-routes")
ALERT "✕ Scaffolding failed and rolled back cleanly: " + error.message
END FUNCTION

🤖 Procedural AI Workflow for Stage 4:
• Input: Form slug key (e.g., `menstrual-history`), display title, and Carbon icon identifier.
• Agent Execution: The Agent triggers `npm run create-form`, generating 5 React components in `src/<key>/`, updating Single-SPA routes, adding translation keys, and verifying zero compiler errors in < 4 seconds.
• Verification: The generated component directory and route mappings are confirmed before UI development.

### Slide 9:

Stages 5 & 6 — Building the Screen & Language Support
Patient Summary Cards, Data Loading & Full Multi-Language Support

Pipeline Deep-Dive

Stage 5: Patient Data Display & Summary Cards
Connecting Data to the Screen
Data Fetching (<key>.resource.ts): Connects to useFormEncounter to load the patient's recorded visit data cleanly without extra network calls.
Checkbox Lists: Uses getFormObsList to gather and show all selected options without missing or repeating any choices.
Patient Summary Card (<key>-card.component.tsx): Displays clear summary rows (<ObservationCard>) showing numbers, dates, and proper units like kg, %, or days.
Clean 2-Column Layout: Arranges data side-by-side (columns={2}) so clinicians can view key findings quickly without clutter.

Stage 6: Zero-Hardcoding Language Support
translations/en.json Language Dictionary
No Hardcoded Words: Every medical label, button, unit, and empty screen message is loaded from translation files so the app can support any language.
Automated Translation Check: Checked automatically before every release using: npm run audit:i18n
Automatic Safety Stop: The build immediately stops if any word or phrase is missing from the translation file, preventing broken screens.
Ready for Any Hospital: Makes adding regional languages (like Hindi) effortless across all AIIMS hospitals.

### Slide 10:

Pipeline Deep-Dive • Automated Translation Health & Coverage

Stage 6 Automation: npm run audit:i18n CLI
Automatically checks translations, finds missing text, and fixes missing entries

audit_i18n.ts — Pseudocode

Translation Audit Overview
npm run audit:i18n

1. Set Up Work Area
   Creates a temporary folder to safely gather text without touching your project files.
2. Scan Code for Text
   Scans all user interface screens and tools to find every label and phrase shown to users.
3. Compare with Translation List
   Checks the saved English file against the code to spot missing, blank, or unused phrases.
4. Review Results
   Shows a simple summary table counting verified labels, missing text, and warnings.
5. Automatically Add Missing Text (--fix)
   Inserts any missing labels straight into the translation file so nothing gets left out.
6. Pass or Stop the Build
   Stops deployment if translations are missing, or gives a green light when all text is in place.

ALGORITHM: audit*i18n() — Automated i18n Translation Health & Coverage Check
INPUT SPECIFICATIONS:
• React source files: FileGlob[] // src/\**/\_. {component,extension,modal,workspace}.tsx
• translations/en.json: JSONFile // Canonical base English translation dictionary catalog
• CLI Options: Flags // Optional execution flags: --strict, --fix [self-healing mode]
OUTPUT SPECIFICATIONS:
• Summary Report: Comprehensive translation coverage & key tally matrix
• Discrepancy Lists: Enumerated lists of Missing, Empty, and Orphan keys
• Auto-Patched Catalog: Updated translations/en.json with inserted missing keys (if --fix)
• Exit Status Code: Return code (0 = 100% Health / Pass, 1 = Defects Detected / Fail)

---

PROCEDURE:
FUNCTION run*i18n_audit(strict=False, fix=False):
// Step 1: Initialize Isolated Scratchpad
temp_dir = CREATE_ISOLATED_TEMP_DIRECTORY(".tmp-i18n-audit")
TRY:
// Step 2: Static AST Code Extraction (scans t('key') & <Trans i18nKey='...' />)
EXECUTE_COMMAND("npx i18next src/\**/\_.tsx --config tools/i18next-parser.config.js -o " + temp_dir + "/en.json")
extracted_keys = READ_JSON(temp_dir + "/en.json")
FINALLY:
REMOVE_DIRECTORY(temp_dir) // Guaranteed cleanup of temporary parse artifacts
// Step 3: Load Active Catalog & Perform Discrepancy Analysis
existing_translations = READ_JSON("translations/en.json")
missing_keys = [] // Referenced in code, but absent from en.json
empty_keys = [] // Defined in en.json, but value is blank/whitespace
orphan_keys = [] // Defined in en.json, but never used in any source file
FOR EACH key IN extracted_keys:
IF key NOT IN existing_translations: missing_keys.APPEND(key)
FOR EACH (key, value) IN existing_translations:
IF IS_EMPTY_OR_WHITESPACE(value): empty_keys.APPEND(key)
IF key NOT IN extracted_keys: orphan_keys.APPEND(key)
// Step 4: Health Evaluation & Reporting
DISPLAY_SUMMARY_TABLE(Referenced=COUNT(extracted_keys), Defined=COUNT(existing_translations), Missing=COUNT(missing_keys), Empty=COUNT(empty_keys))
has_errors = False
IF COUNT(missing_keys) > 0: PRINT_ERRORS("🚨 Missing keys:", missing_keys); has_errors = True
IF COUNT(empty_keys) > 0: PRINT_ERRORS("⚠️ Empty values:", empty_keys); has_errors = True
IF COUNT(orphan_keys) > 0 AND strict == True: PRINT_ERRORS("⚠️ Orphan keys (Strict):", orphan_keys); has_errors = True
// Step 5: Optional Self-Healing Patching (--fix)
IF fix == True AND COUNT(missing_keys) > 0:
FOR EACH key IN missing_keys: existing_translations[key] = extracted_keys[key] OR ""
WRITE_JSON("translations/en.json", existing_translations, indent=2)
PRINT "✓ Auto-healed: Appended missing keys to translations/en.json"
// Step 6: Pipeline Quality Gate Result
IF has_errors: ABORT_WITH_EXIT_CODE(1, "❌ Translation health check failed")
ELSE: EXIT_WITH_SUCCESS(0, "🎉 100% Translation health verified! Zero missing or empty keys")
END FUNCTION

🤖 Procedural AI Workflow for Stage 6:
• Input: React source files and the base English translation catalog (`translations/en.json`).
• Agent Execution: The Agent runs `npm run audit:i18n`, parses the AST code tree for untranslated strings, and auto-heals missing keys into `en.json` using `--fix`.
• Verification: Translation coverage is checked to ensure 100% key completeness and multi-language readiness (e.g., Hindi).

### Slide 11:

Stage 7 — 9-Step Quality Checks & Live Deploy
Automated Release Pipeline: No Bugs, Zero Downtime

Pipeline Deep-Dive

The 9-Step Verification Pipeline

01
Docker Pre-flight

02
Form Schema Check

03
Concept Integrity Check

04
i18n Translation Audit

05
Strict TypeScript (tsc)

06
Unit Test Suite (vitest)

07
Rspack Production Build

08
Live Docker Deploy

09
Live URL Health Check

How to Deploy
One-Command Automated Release
Run Command:
npm run deploy:local
Fast Run: The full 9-step check finishes in ~120 seconds.
Fully Automated: Runs startup checks, strict code builds, and deployment with no manual work needed.
No Downtime: Updates frontend bundles live in the background without interrupting users.

Required Quality Standards
Testing & Reliability Rules
Accurate Data & Schemas: 35 forms and 370 concepts checked in the database with 0 errors.
Must Pass All Tests: All 40 test suites and 106 unit tests must pass 100% before building the release.
Live Web Check: The new frontend bundle is copied into Nginx and verified live via HTTP 200 on importmap.json.

### Slide 12:

Pipeline Deep-Dive • Stage 9 Automated Deployment

Stage 9 Automation: 9-Stage Microfrontend Deployment Pipeline
Automatically check, build, and publish frontend updates without service interruption

deploy_pipeline.ts — Stage 9 Automated Deployment Pseudocode

Deployment Process Overview
scripts/deploy_pipeline.ts

1. Background Services Check
   Confirms all necessary background services (web interface, server, gateway, database) are running before starting.
2. Quality Checks (Stages 2–6)
   Runs 5 automated checks: 35 clinical forms, 370 medical terms, translation completeness, code rules, and 106 automated tests.
3. Package the Application
   Sets up page navigation links and bundles all code and assets into ready-to-run files.
4. Deliver Live Update
   Copies new files into the active server, updates the version number to ensure users see the latest changes, and refreshes page links.
5. Live Site Verification
   Checks the live website to confirm the new version is responding properly and ready for users.

ALGORITHM: deploy_pipeline() — 9-Stage Automated Microfrontend Deployment Pipeline
INPUT SPECIFICATIONS:
• Docker Stack: ContainerStatus[] // Required containers: frontend, backend, gateway, db
• Source code: TypeScript/React // Microfrontend components, routes, and extensions
• Form Schemas: JSONSchema[] (35) // AIIMS clinical forms verified against DB
• Concept Dict: MariaDB Dictionary // 370 verified clinical concepts with numeric bounds
• Pipeline Flags: BooleanOptions // --skip-tests, --skip-typecheck, --skip-form-validation...
OUTPUT SPECIFICATIONS:
• Production Bundle: dist/ Artifacts // Compiled microfrontend code & sync'd routes.json
• Hot-Deployed App: Nginx Container // Live at /usr/share/nginx/html/openmrs-esm-\*
• Active Endpoint: HTTP Response // Live at http://localhost/openmrs/spa (HTTP 200 OK)

---

PROCEDURE:
FUNCTION run_deploy_pipeline(skip_tests=False, skip_typecheck=False, skip_form_validation=False, skip_concept_validation=False, skip_i18n_audit=False):
// Stage 1: Docker Pre-Flight Health Check
containers = GET_DOCKER_CONTAINER_STATUS()
REQUIRED = ["frontend", "backend", "gateway", "db"]
FOR EACH req IN REQUIRED:
IF req NOT IN containers OR containers[req].status != "Up":
ABORT("Docker container missing or down: " + req + ". Run: .\openmrs.ps1 start")
PRINT "✓ All required containers are active"
// Stage 2: Quality Gate — Form Schema Verification
IF NOT skip_form_validation:
form_status = EXECUTE_COMMAND("npm run validate:forms")
IF form_status != SUCCESS: ABORT("Clinical form schema validation failed against MariaDB")
PRINT "✓ 35/35 Form schemas validated"
// Stage 3: Quality Gate — Concept Dictionary Verification
IF NOT skip_concept_validation:
concept_status = EXECUTE_COMMAND("npm run validate:concepts")
IF concept_status != SUCCESS: ABORT("Concept dictionary verification failed (missing or invalid concept_numeric)")
PRINT "✓ 370/370 Concepts verified active with numeric metadata"
// Stage 4: Quality Gate — i18n Translation Health Check
IF NOT skip_i18n_audit:
i18n_status = EXECUTE_COMMAND("npm run audit:i18n")
IF i18n_status != SUCCESS: ABORT("i18n translation audit failed (missing or empty keys in en.json)")
PRINT "✓ 100% Translation coverage verified"
// Stage 5: Quality Gate — TypeScript Strict Type Checking
IF NOT skip_typecheck:
tsc_status = EXECUTE_COMMAND("npm run typescript")
IF tsc_status != SUCCESS: ABORT("TypeScript compilation failed (noImplicitAny violation)")
PRINT "✓ TypeScript check passed (0 errors)"
// Stage 6: Quality Gate — Unit Test Suite
IF NOT skip_tests:
test_status = EXECUTE_COMMAND("npm run test")
IF test_status != SUCCESS: ABORT("Vitest unit test suite failed")
PRINT "✓ 106/106 Unit tests passed across 40 suites"
// Stage 7: Production Build (Rspack & Route Sync)
// Auto-triggers npm lifecycle prebuild: npm run generate-routes
build_status = EXECUTE_COMMAND("npm run build")
IF build_status != SUCCESS: ABORT("Rspack production bundling failed")
PRINT "✓ Production bundle compiled in dist/"
// Stage 8: Container Hot-Deployment & Cache Invalidation
current_importmap = DOCKER_EXEC(frontend_container, "cat /usr/share/nginx/html/importmap.json")
next_version = INCREMENT_PATCH_VERSION(current_importmap.imports["@aiims/esm-demographics-app"]) // e.g., 1.0.106 -> 1.0.107
STREAM_TAR_INTO_CONTAINER(source="dist/", target="/usr/share/nginx/html/openmrs-esm-aiims-demographics-app-" + next_version)
UPDATE_IMPORTMAP_JSON(frontend_container, module="@aiims/esm-demographics-app", path="/openmrs/spa/openmrs-esm-aiims-demographics-app-" + next_version + "/...")
UPDATE_ROUTES_REGISTRY_JSON(frontend_container, source="src/routes.json")
PRINT "✓ Hot-deployed new bundle version to frontend container"
// Stage 9: Live Probe Verification
probe_response = HTTP_GET("http://localhost/openmrs/spa/importmap.json", retries=3)
IF probe_response.status == 200 AND "@aiims/esm-demographics-app" IN probe_response.body:
PRINT "✓ Live Endpoint Probe Verified: HTTP 200 OK"
PRINT "🎉 Pipeline Completed Successfully! Active at http://localhost/openmrs/spa"
ELSE:
ABORT("Live endpoint verification probe failed")
END FUNCTION

🤖 Procedural AI Workflow for Stage 9:
• Input: Release deployment command (`npm run deploy:local`).
• Agent Execution: The Agent orchestrates the 9-stage pipeline (Docker health, 35 schemas, 370 concepts, i18n audit, strict TypeScript, 106 unit tests, Rspack bundling, and live container hot-reloading).
• Verification: The live HTTP 200 endpoint probe at `/openmrs/spa` confirms successful deployment.

### Slide 13:

Case Study: Implementing Form 4 ("Menstrual History")
Tracing a Clinical Protocol from Medical Concept to Live Patient Chart

Pipeline Case Study

Implementation Workflow: End-to-End Pipeline

SPEC
Clinical Specification (.csv)

01

1. Concepts (MariaDB)

02 2. AMPATH JSON Schema

03 3. Scaffold (create-form)

04 4. Card & i18n (React)

05 5. Deploy (Pipeline)

Clinical Scope
Fertility Assessment Protocol
Pattern of Cycle: Regular vs. Irregular classification.
Last Menstrual Period: Captures exact 1st day (LMP) date.
Flow Duration & Intensity: Categorized into Normal, Scanty, or Heavy.
Cycle Metrics: Length in days & Dysmenorrhea severity.
Progesterone Response: Withdrawal bleeding observation.

Why this Form is a Great Example
Pipeline Capability Showcase
Multiple Data Types: Validates heterogeneous fields including Date pickers, Numeric inputs with physiological ranges, and Coded dropdowns.
Clinical Skip Logic: Demonstrates complex dynamic field visibility using hideWhenExpression.
Conditional Inquiries: Withdrawal Bleeding parameters are automatically requested only if cycle pattern is marked as Irregular.

🤖 Procedural AI Workflow for this Case Study:
• Input: The clinical specification is exported as `menstrual_history.csv` and provided to the AI Agent.
• Agent Execution: The Agent executes the full 7-stage lifecycle — MariaDB concept modeling, schema authoring, frontend scaffolding, observation card development, and automated deployment.
• Result: Fully functional clinical workflow delivered in under 1 hour.

### Slide 14:

Stage 1 — Concept Modeling in MariaDB
Step 1: Registering Menstrual Concepts in the Database Dictionary

Pipeline Deep-Dive

Database Dictionary Setup & Guardrails
Relational Concept Modeling

Execution Script: scripts/setup_aiims_concepts.py executes strict relational modeling in MariaDB.
Quality Guard: Numeric concepts (lengthOfMenstrualCycle) automatically receive verified concept_numeric rows preventing illegal ranges.
Concept Name
Datatype
Concept UUID
Metadata / Coded Answers
Pattern of Menstrual Cycle
Coded (2)
c0010001-...-0025
Answers: Regular (0201), Irregular (0202)
Last Menstrual Period (LMP)
Date (8)
c0010001-...-0026
Date picker format
Flow of Menstrual Cycle
Coded (2)
c0010001-...-0027
Answers: Normal (0203), Scanty (0204), Heavy (0205)
Length of Menstrual Cycle
Numeric (1)
c0010001-...-0028
Units: days, Range: 15 – 90, Decimals: 0
Dysmenorrhea
Coded (2)
c0010001-...-0029
Answers: Absent (0206), Mild (0207), Moderate (0208), Severe (0209)
Withdrawal Bleeding
Coded (2)
c0010001-...-0030
Answers: Spontaneous (0210), Induced (0211)

🤖 Agent Execution in Stage 1:
• The `menstrual_history.csv` file is parsed to extract 6 clinical variables and their medical datatypes.
• Concepts are configured in MariaDB with numeric boundary guardrails (Cycle length: 15–90 days, 0 decimals).
• Coded dropdown options for menstrual flow and dysmenorrhea are linked in `concept_answer`.

### Slide 15:

Stage 2 & 3 — Schema Authoring & Backend Publishing
Steps 2 & 3: Authoring AMPATH JSON Schema & Publishing to OpenMRS

Pipeline Deep-Dive

Step 2: Schema Blueprint
forms/aiims_menstrual_history.json
JSON Question Definition (LMP):
{
"label": "Last menstrual period - 1st day (LMP)",
"type": "obs",
"id": "last_menstrual_period",
"required": "false",
"questionOptions": {
"rendering": "date",
"concept": "c0010001-...-000000000026"
}
}
Reactive Skip Logic:
"hideWhenExpression":
"!pattern || pattern !== 'c0010002-...-0202'"
(Only reveals Withdrawal Bleeding if "Irregular" is selected).

Step 3: Publishing to Backend Database
OpenMRS REST API Registration
Executed via:
python scripts/publish_aiims_form.py \
 --form=aiims_menstrual_history
REST Endpoint: Posts schema directly to /ws/rest/v1/clrf/clrf-form.
Form Registration: Stores and tracks the active form entity.
Form UUID: 80930653-7e80-4bfd-9e29-ec37c334d884

🤖 Agent Execution in Stages 2 & 3:
• The AMPATH JSON schema (`forms/aiims_menstrual_history.json`) is authored with dynamic skip-logic (`hideWhenExpression` for irregular cycles).
• The schema is published to the OpenMRS backend via `scripts/publish_aiims_form.py` with zero schema errors.

### Slide 16:

Stage 4 — Automated Frontend Scaffolding
Step 4: Running create-form CLI for Instant Scaffolding

Pipeline Deep-Dive

CLI Command Invocation
Instant Automated Boilerplate
Execution Command:
npm run create-form -- menstrual-history "AIIMS Visit: Menstrual History" \
--uuid=80930653-7e80-4bfd-9e29-ec37c334d884 --icon=Calendar
Rapid Execution: Generates entire module structure instantly in < 3 Seconds.
Standardized Output: Guarantees strict compliance with OpenMRS 3.x microfrontend conventions.

Zero-Hardcoding i18n Pattern:

// ❌ HARDCODED (Cannot be translated)

<h4>Pattern of Menstrual cycle</h4>

// ✅ LOCALIZED with i18n
const { t } = useTranslation();

<h4>{t('patternOfMenstrualCycle', 'Pattern of Menstrual cycle')}</h4>

Multi-Language Dictionary Mappings:

Instant System Wiring (< 3 Seconds)
Automated Integration Steps

01

Creates Directory: src/menstrual-history/ with 5 starter files.

02

Registers Form UUID: AIIMS_MENSTRUAL_HISTORY_FORM_UUID in form-uuids.ts.

03

Injects Sidebar Link: Adds entry with Carbon Calendar icon in form-registry.ts.

04

Auto-generates Routes: Single-SPA routes created in src/routes.json via AST parser.

05

Injects Translation Keys: 8 starter keys populated into translations/en.json.

06

Verifies Syntax: Runs tsc and vitest immediately to confirm zero errors.

translations/en.json:
{
"patternOfMenstrualCycle": "Pattern of Menstrual cycle",
"regularPeriods": "Regular periods",
}

translations/hi.json (Hindi Localization):
{
"patternOfMenstrualCycle": "मासिक धर्म चक्र का पैटर्न",
"regularPeriods": "नियमित मासिक धर्म",
}

🤖 Agent Execution in Stage 4:
• The command `npm run create-form -- menstrual-history "AIIMS Visit: Menstrual History" --icon=Calendar` is executed.
• 5 starter React files are generated, Single-SPA routes are registered, and 8 translation keys are populated in under 3 seconds.

### Slide 17:

Stage 5 & 6 — Data Binding, Card Design & i18n
Steps 5 & 6: Clinical Data Extraction & ObservationCard UI

Pipeline Case Study

1. Data Extraction Hook
   menstrual-history.resource.ts
   Reactive Data Hook: Connects to useFormEncounter to retrieve patient encounter observations deterministically without redundant network calls.
   TypeScript Observation Extraction:
   // Extract observations via useFormEncounter:

cyclePattern: getOptionalObsValue(latestEncounter, CONCEPTS.patternOfMenstrualCycle),

lmp: getOptionalObsValue(latestEncounter, CONCEPTS.lastMenstrualPeriod),

type: getOptionalObsValue(latestEncounter, CONCEPTS.typeOfIrregular),

flow: getOptionalObsValue(latestEncounter, CONCEPTS.flowOfMenstrualCycle),

amenorrhea: getOptionalObsValue(latestEncounter, CONCEPTS.amenorrhea)
Data Integrity: Maps registered MariaDB concept UUIDs to strongly-typed frontend state, safely handling optional values and fallback states.

2. Clinical Observation Card
   menstrual-history-card.component.tsx
   Carbon Design Integration: Renders Carbon <ObservationCard> with localized rows:
   Cycle Pattern: Irregular
   Type of Irregular: Polymenorrhea
   LMP: 2026-10-14 (via formatDatetime)
   Flow Intensity: Amenorrhea
   Amenorrhea: Primary

Live Patient Chart UI Output

3. Zero-Hardcoding Localization
   translations/en.json
   Registered Keys: cyclePattern, type, lmp, menstrualFlow, amenorrhea.
   Automated Audit Guard: npm run audit:i18n validates 100% string coverage, guaranteeing deployment halts if any key is missing.

🤖 Agent Execution in Stages 5 & 6:
• Data extraction hook `menstrual-history.resource.ts` is implemented to retrieve encounter observations via `useFormEncounter`.
• The Carbon `ObservationCard` is built with a 2-column layout and locale-aware date formatting.
• 100% of UI strings are verified in the translation catalog with zero hardcoded text.

### Slide 18:

Pipeline Case Study

Stage 7 — 9-Stage Deployment & Live Verification
Step 7: Hot-Deployment Pipeline & Live E2E Verification

9 Automated Quality Gates Passed
Deterministic Zero-Regression Verification Pipeline
✓ P1. Docker Check: All 4 containers active & healthy in sandbox environment.
✓ P2. Concept Validation: All Menstrual concepts confirmed active in MariaDB dictionary.
✓ P3. Schema Check: Form 4 JSON schema validated against database definitions.
✓ P4. Translation Check: 0 missing i18n keys verified via automated audit script.
✓ P5. TypeScript Check: tsc --noEmit passed cleanly with 0 syntax or type errors.
✓ P6. Unit Tests: menstrual-history-card.component.test.tsx passed 100%.
✓ P7. Rspack Build: Microfrontend bundle compiled in ~13s with optimized chunks.
✓ P8. Hot-Deploy: Deployed directly to Nginx container in /usr/share/nginx/html/.
✓ P9. Live Probe: Verified HTTP 200 on /openmrs/spa/importmap.json.

Execute Production Pipeline
Automated Local Hot-Deploy Orchestration
Single Command Execution:
npm run deploy:local
Pipeline Guarantees: Executes all 9 quality verification gates in sequence (~120s total run time). Zero downtime hot-reload without container rebuilds.

Live Headless Smoke Test
Automated Browser End-to-End Validation
E2E Test Command:
npm run test:e2e -- --form=aiims-menstrual-history
Automated Workflow Verification:

1. Headless browser automatically authenticates into OpenMRS 3.x session.
2. Navigates to patient chart and clicks Menstrual History sidebar tab.
3. Confirms Carbon ObservationCard renders cleanly with live extracted data.

🤖 Agent Execution in Stage 7:
• The deployment pipeline `npm run deploy:local` is executed across all 9 quality verification gates.
• All containers, schemas, concepts, and unit tests are verified.
• The compiled bundle is hot-deployed directly into Nginx and verified live at HTTP 200.

### Slide 19:

Pipeline Deep-Dive • Automated Headless Browser E2E Testing

Live E2E Smoke Test: npm run test:e2e -- --form=aiims-menstrual-history
Automated single-form headless browser smoke testing, dashboard health checks, and workspace validation

smoke_test_form.ts — Automated E2E Smoke Test Pseudocode

E2E Smoke Test Overview
npm run test:e2e -- --form=aiims-menstrual-history

1. Environment & Target Resolution
   Validates that OpenMRS SPA is reachable and verifies test patient UUID via REST API. Resolves target form from registry by slug, key, or route path.
2. Headless Browser & Login
   Launches Chromium via Playwright, executes automated session login with admin credentials, and handles authentication state transitions.
3. Patient Chart Navigation
   Navigates directly to /patient/:uuid/chart/:path and awaits main content container and clinical extension slots.
4. Dashboard Health Assertions
   Asserts non-empty rendering (>50 chars), confirms absence of fatal React error boundaries, and checks observation cards or CTA presence.
5. Interactive Workspace Entry
   Triggers 'Record' or 'Update' action button, confirms AMPATH JSON schema loads without error, and cleanly dismisses workspace drawer.
6. Diagnostic Screenshot on Failure
   Captures full-page screenshot on test error (e2e-screenshots/<form>-failure.png) and exits with deterministic error code.

ALGORITHM: smoke_test_form() — Automated Headless Browser E2E Smoke Test for Single Clinical Form
INPUT SPECIFICATIONS:
• form_filter: string = "aiims-menstrual-history" // Target form key, path, or slug
• patient_uuid: UUID string // Valid test patient in OpenMRS
• base_url: URL = "http://localhost/openmrs/spa" // OpenMRS SPA root entrypoint
• auth: Credentials = ("admin", "Admin123") // Admin session credentials
OUTPUT SPECIFICATIONS:
• Live Dashboard Mounting Verification // Non-blank DOM, zero error boundaries
• Form Workspace Entry Test // Record/Update action & schema loading
• Failure Diagnostic Screenshot // Captured to e2e-screenshots/\*.png
• Process Exit Code // 0 = Pass, 1 = Fail

---

PROCEDURE:
FUNCTION run_single_form_smoke_test(form_filter="aiims-menstrual-history", patient_uuid, base_url="http://localhost/openmrs/spa"):
// Step 1: Pre-Flight Environment Checks
spa_live = HTTP_CHECK_LIVE(base_url, timeout=4000)
IF NOT spa_live: ABORT("OpenMRS SPA is unreachable. Run: .\openmrs.ps1 start")
patient_valid = HTTP_GET_REST("/ws/rest/v1/patient/" + patient_uuid, auth=("admin", "Admin123"))
IF patient_valid.status != 200: ABORT("Test patient not found in OpenMRS: " + patient_uuid)
// Step 2: Target Form Resolution (matches key, path, or full prefixed slug)
target_form = FIND_IN_REGISTRY(FORM_REGISTRY, MATCHES(form_filter))
IF target_form IS NULL: ABORT("No clinical form found matching filter: " + form_filter)
// Step 3: Launch Headless Browser & Authenticate
browser = PLAYWRIGHT_LAUNCH(chromium, headless=True, fallback_channel="chrome")
page = browser.NEW_PAGE(viewport={width: 1280, height: 800}); NAVIGATE(page, base_url + "/login")
FILL_INPUT(page, selector="#username", value="admin"); CLICK(page, selector="button[type='submit']")
FILL_INPUT(page, selector="#password", value="Admin123"); CLICK(page, selector="button[type='submit']")
WAIT_FOR_URL(page, NOT_CONTAINS("/login"), timeout=20000); PRINT "✓ Authenticated admin session successfully"
TRY:
// Step 4: Navigate to Patient Chart Dashboard Route
target_url = base_url + "/patient/" + patient_uuid + "/chart/" + target_form.path
NAVIGATE(page, target_url, wait_until="domcontentloaded", timeout=30000)
WAIT_FOR_SELECTOR(page, ".omrs-main-content, main, [data-extension-slot], h3", timeout=8000)
// Step 5: Assertions for Dashboard Health & Non-Blank Rendering
body_text = GET_INNER_TEXT(page, "body")
IF LENGTH(body_text) < 50: THROW ERROR("White screen detected! Body text length is < 50 characters.")
IF CONTAINS_ANY(body_text.LOWERCASE(), ["something went wrong", "minified react error", "application error"]):
THROW ERROR("Fatal React error boundary triggered on dashboard.")
has_heading = COUNT(page.LOCATOR("h3, h4")) > 0; has_container = COUNT(page.LOCATOR(".omrs-main-content, main, [data-extension-slot]")) > 0
IF NOT has_heading AND NOT has_container: THROW ERROR("Neither dashboard headings nor main extension container mounted.")
PRINT "✓ Dashboard mounted successfully without white screens or crashes"
// Step 6: Interactive Form Entry Workspace Verification (verifies AMPATH schema loading)
action_btn = page.LOCATOR("button:has-text('Record'), button:has-text('Update')").FIRST()
IF IS_VISIBLE(action_btn): CLICK(action_btn); WAIT(1500)
workspace_text = GET_INNER_TEXT(page, "body")
IF CONTAINS(workspace_text, "There was an error with this form"): THROW ERROR("Workspace failed to load AMPATH schema (HTTP 404/500/Invalid).")
discard_btn = page.LOCATOR("button:has-text('Discard'), button:has-text('Close this panel')").FIRST()
IF IS_VISIBLE(discard_btn): CLICK(discard_btn); WAIT(500)
PRINT "✓ Form Entry Workspace launched and verified schema loading"
PRINT "🎉 E2E Smoke Test PASSED for: " + target_form.name; CLOSE_BROWSER(browser); EXIT_WITH_SUCCESS(0)
CATCH error:
// Step 7: Failure Diagnostics & Screenshot Capture
screenshot_path = "e2e-screenshots/" + target_form.key + "-failure.png"
TAKE_SCREENSHOT(page, path=screenshot_path, full_page=True); CLOSE_BROWSER(browser)
ALERT("❌ E2E Smoke Test FAILED for " + target_form.name + ": " + error.message)
ALERT("Screenshot saved to: " + screenshot_path); ABORT_WITH_EXIT_CODE(1)
END FUNCTION

🤖 Procedural AI Workflow in E2E Testing:
• Input: Test command execution (`npm run test:e2e -- --form=aiims-menstrual-history`).
• Agent Execution: Launches headless Chromium via Playwright, authenticates admin session, navigates to patient chart, verifies DOM mounting, and tests interactive form drawer loading.
• Verification: Zero runtime errors are confirmed, or diagnostic screenshots are captured automatically on failure.
