# ATLAS Tax Intelligence — Phase 1 Existing Application Audit

**Audit Date:** 2026-12-19  
**Repository:** `lamtk0215/atlas-tax-intelligence` (`main`)  
**Scope:** Existing repository structure, UI views, data files, validation engine, and CI/CD workflows.

| Module | Existing Information | Research Status | Missing Information | Required Action |
| :--- | :--- | :--- | :--- | :--- |
| **Jurisdiction Explorer** | Lists 4 pilot jurisdictions (`AE`, `HK`, `AU`, `GB`) + isolated `DEMO` fixtures (`Demo-Land`, `Demo State Alpha`). | Partially Verified | Focus shift required to make **Hong Kong (Profits Tax + CR + Audit)** the deep reference implementation while preserving the global framework. | Preserve global explorer; add Hong Kong unified compliance dashboard as the primary interactive view. |
| **UAE Corporate Tax Rules** | `ae-ct-filing-deadline-v1` (9 months, EmaraTax) and `ae-ct-record-keeping-v1` (7 years) marked `VERIFIED` from FTA Bulletin V5. | Partially Verified | Needs cross-check against primary statute (Federal Decree-Law No. 47 of 2022) Arts. 53 & 56. | Retain in `data/verified/` as existing work; do not delete. |
| **UK Corporation Tax Rules** | `gb-ct-terminal-loss-claim-v1` (2 years) marked `VERIFIED` from HMRC guidance. | Partially Verified | Needs statutory cross-check against CTA 2010. | Retain in `data/verified/`. |
| **Australia Corporate Tax Rules** | `au-ct-sap-lodgment-v1` (15th of 7th month / 1st of 6th month) marked `VERIFIED`. | Partially Verified | Standard June-balancer rules and payment schedules not yet populated. | Retain in `data/verified/`. |
| **Hong Kong Profits Tax** | Only `hk-pt-tax-period` & `hk-pt-filing-deadline` as `NOT_RESEARCHED` placeholders + 1 staged IP concession proposal (`hk-pt-ip-concession-v1-proposal`). | Unverified / Missing | Missing BIR51 filing lifecycle, Block Extension Scheme, e-filing eligibility & limitations, tax computation, supporting documents distinction, provisional/final tax payments, holdover, and penalties. | Complete structured HK Profits Tax BAU module and mark unverified citations explicitly. |
| **Company Registry (CR)** | Only 1 placeholder (`hk-claw-nar1-scr`). | Missing | Missing NAR1 filing deadline/fees/penalties, Company Secretary, Registered Office, directors/shareholders registers, Accounting Reference Period (ARP), and statutory record retention. | Add dedicated **Core Module B — Company Registry Compliance** data & UI. |
| **Audit & Financial Statements** | Only 1 placeholder (`hk-ifrs-hkfrs-statutory-fs`). | Missing | Missing statutory audit exemptions, dormant company conditions, auditor appointment, reporting period chain (Accounting Period → FS → Audit → Tax Computation → BIR51), and CR vs. IRD attachment distinction. | Add dedicated **Core Module C — Audit & Financial Statements** data & UI. |
| **Cross-Functional Corporate Events** | Not implemented in UI or data model. | Missing | All 12 priority events (especially **Change of Financial Year End** and **Change of Company Name**) and cross-domain impact matrices (Tax / CR / Audit). | Build **Core Module D — Cross-Functional Corporate Event Intelligence** with 12 events & deep impact assessments for Events #1 & #2. |
| **Master Compliance Dashboard** | Basic sidebar + `CoverageDashboard` + rule list. | Placeholder | Missing unified Company Summary bar, Unified Compliance Table with domain/frequency/status filters, Corporate Event Impact View, and Unified Timeline. | Upgrade `frontend/src/App.tsx` with the consolidated Master Compliance Dashboard. |
| **Agent Architecture** | Documented in `ATLAS_AGENT_OPERATING_MODEL.md` (external upload). | Partially Verified | Not surfaced in the web app UI. | Add Master Orchestrator + 5 Specialist Agents (`Tax`, `Company Registry`, `Audit`, `Regulatory Research`, `Compliance Integration`) model & view. |
| **Engine & CI Gates** | `deadline-calculator.ts`, `status-evaluator.ts`, `validation/gates.ts`, Vitest (12/12 passing), GitHub Actions CI + Pages deploy. | Verified | Add tests for event impact & task dependency structures as Phase 3 expands. | Preserve all existing engine code, tests, and CI workflows. |

## Summary
- **No useful existing data or features are deleted.**
- **All placeholder or incomplete items are explicitly labelled** as `Partially Verified`, `Unverified`, or `Not Researched` / `Pending Verification`.
