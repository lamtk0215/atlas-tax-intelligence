# ATLAS Tax Intelligence — Master Product Specification (Consolidated)

**Version:** 2.0 (Consolidated HK Reference + Global Framework)  
**Primary Principle:** *No Evidence, No Conclusion.*  
**Initial Tax Scope:** **Hong Kong Profits Tax ONLY** (no Salaries Tax, Property Tax, or VAT/GST modules in Phase 1).

---

## 1. The Four Pillars
1. **Regular Business-as-Usual (BAU) Corporate Compliance Intelligence** — answers *"If nothing unusual happens to my company, what do I need to do every year?"*
2. **Cross-Functional Corporate Event Intelligence** — identifies how a single corporate event affects **Tax (IRD)**, **Company Registry (CR)**, and **Statutory Audit / Financial Reporting**.
3. **Comprehensive Regulatory Research & Validation** — traceable sources, verification status (`Verified`, `Partially Verified`, `Unverified`, `Outdated`, `Not Applicable`), and Research Gap reporting.
4. **One Unified Corporate Compliance Dashboard** — integrates BAU obligations, corporate events, documents, authorities, deadlines, and agent findings in one view.

---

## 2. Core Modules (Hong Kong Reference Implementation)
- **Module A — Profits Tax Compliance (IRD):** BIR51 issuance & deadlines, Block Extension Scheme, e-filing eligibility & limitations, tax computation & schedules, supporting document categories (accompany vs. prepare vs. retain vs. request on enquiry), provisional & final assessment payments, holdover, and penalties.
- **Module B — Company Registry Compliance (CR):** Annual Return (`NAR1`), incorporation anniversary deadline, fees & late penalties, Company Secretary, Registered Office, statutory registers (directors, shareholders, SCR), Accounting Reference Period (`ARP`), and company particulars changes.
- **Module C — Audit & Financial Statements:** Statutory audit requirement, dormant company conditions, auditor appointment, reporting period & comparative figures, and the chain:
  `Accounting Period → Financial Statements → Statutory Audit → Tax Computation → Profits Tax Return (BIR51)`
  *(Explicitly distinguishes CR filing rules from IRD return attachment rules.)*
- **Module D — Cross-Functional Corporate Event Intelligence:** 12 prioritised events:
  1. Change of Financial Year End *(deep cross-functional assessment)*
  2. Change of Company Name *(deep cross-functional assessment)*
  3. Change of Registered Office
  4. Change of Business Address
  5. Change of Business Nature
  6. Change of Directors
  7. Change of Shareholders
  8. Change of Share Capital
  9. Commencement of Business
  10. Cessation of Business
  11. Dormant Company Status
  12. Company Deregistration

---

## 3. Master Agent Architecture
| Agent | Responsibility |
| :--- | :--- |
| **Master Orchestrator** | Coordinates workflow, understands company context, assigns research tasks, integrates final view. |
| **Agent 1 — Tax Specialist** | Hong Kong Profits Tax (IRO Cap. 112, IRD forms, BIR51, Block Extension, payments). |
| **Agent 2 — Company Registry Specialist** | Companies Ordinance (Cap. 622), CR forms (`NAR1`, `NNC2`, `NR1`, `ND2A`, etc.), ARP, statutory registers. |
| **Agent 3 — Audit Specialist** | Statutory audit, HKFRS/SME-FRS financial statements, reporting periods, auditor's report. |
| **Agent 4 — Regulatory Research Specialist** | Source hierarchy (Gov legislation → IRD/CR guidance → Professional bodies → Secondary commentary) and verification status. |
| **Agent 5 — Compliance Integration Specialist** | Cross-department dependency detection, conflict checks, and consolidated master compliance calendar. |

---

## 4. Shared Data Model (Single Source of Truth)
Core entities: `Company_Profile`, `Regulatory_Requirements`, `Regulatory_Sources`, `BAU_Compliance_Rules`, `Corporate_Events`, `Event_Impact_Assessments`, `Compliance_Tasks`, `Task_Dependencies`, `Required_Documents`, `Tax_Return_Requirements`, `Filing_Deadlines`, `Payment_Deadlines`, `Agent_Findings`, `Research_Records`, `Verification_History`.

Every event-generated task links to its originating event, and every compliance task links to its applicable regulatory requirement.

---

## 5. Final Acceptance Tests
1. **Normal Company:** All annual Tax, CR, and Audit requirements visible without any corporate event.
2. **Profits Tax:** BIR51 issuance, filing deadlines, e-filing rules, documents, provisional/final tax, and extensions clearly explained.
3. **Change of Financial Year End:** Consolidated Tax, CR, and Audit implications in one view.
4. **Change of Company Name:** Required notifications, `NNC2`, special resolution, BR update, and audit documentation consistency.
5. **Company Closure:** Sequence of outstanding Tax, CR, and Audit requirements before dissolution.
6. **Research Quality:** Every material claim has a traceable source and honest verification status.
