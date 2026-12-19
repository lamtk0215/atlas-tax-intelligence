export type EvidenceStatus =
  | 'VERIFIED'
  | 'REVIEWED'
  | 'PENDING_REVIEW'
  | 'MISSING'
  | 'NOT_RESEARCHED'
  | 'NOT_APPLICABLE'
  | 'CONFLICT'
  | 'OUTDATED'
  | 'UNCONFIRMED'
  | 'SUPERSEDED';

export type SourceClassification =
  | 'LEGISLATION'
  | 'REGULATION'
  | 'GAZETTE_OR_OFFICIAL_NOTICE'
  | 'TAX_AUTHORITY_GUIDANCE'
  | 'REGISTRY_GUIDANCE'
  | 'OFFICIAL_FORM_OR_MANUAL'
  | 'SECONDARY_PROFESSIONAL_COMMENTARY'
  | 'INTERNAL_INTERPRETATION'
  | 'HYPOTHESIS';

export type SourceTier =
  | 'TIER_1_PRIMARY'
  | 'TIER_2_OFFICIAL'
  | 'TIER_3_COMMENTARY'
  | 'TIER_4_DISCOVERY';

export type JurisdictionLevel =
  | 'COUNTRY'
  | 'TERRITORY'
  | 'STATE'
  | 'PROVINCE'
  | 'MUNICIPAL';

export type CoverageStatus =
  | 'VERIFIED'
  | 'PARTIAL'
  | 'MISSING'
  | 'NOT_RESEARCHED';

export type RuleCategory =
  | 'TAX_REGIME'
  | 'TAX_PERIOD'
  | 'FILING'
  | 'FS_AUDIT'
  | 'PAYMENT'
  | 'PENALTY'
  | 'CORPORATE_EVENT'
  | 'ECONOMIC_SUBSTANCE'
  | 'BRANCH_PE'
  | 'UBO'
  | 'SPECIAL_INDUSTRY';

export interface Jurisdiction {
  id: string;
  parent_id: string | null;
  level: JurisdictionLevel;
  iso_code: string;
  name: string;
  coverage_status: CoverageStatus;
  is_demo?: boolean;
}

export interface SourceCitation {
  id: string;
  source_version_id: string;
  article_section: string;
  paragraph: string | null;
  supporting_extract: string;
  is_binding: boolean;
}

export interface RuleVersion {
  id: string;
  rule_id: string;
  version_number: string;
  legal_summary: string | null;
  trigger_event: string | null;
  publication_date: string | null;
  enactment_date: string | null;
  effective_from: string | null;
  effective_to: string | null;
  transitional_provisions: string | null;
  applicable_tax_periods: string | null;
  evidence_status: EvidenceStatus;
  review_status: 'PENDING_REVIEW' | 'REVIEWED' | 'APPROVED' | 'REJECTED';
  source_citation_ids: string[];
  superseded_by_version_id: string | null;
  last_verified_at: string | null;
  approved_by: string | null;
  is_demo?: boolean;
}

export interface RegulatoryRule {
  id: string;
  jurisdiction_id: string;
  authority_id: string;
  tax_regime_id: string;
  category: RuleCategory;
  requirement_name: string;
  current_version_id: string;
  is_demo?: boolean;
}

export type CalculationBasis =
  | 'FIXED_DATE'
  | 'MONTHS_AFTER_PERIOD_END'
  | 'DAYS_AFTER_TRIGGER';

export type WeekendAdjustment = 'NONE' | 'ROLL_FORWARD' | 'ROLL_BACK';

export interface DeadlineRule {
  id: string;
  rule_version_id: string;
  filing_type: string;
  calculation_basis: CalculationBasis;
  offset_value: number; // e.g., 9 for 9 months, 30 for 30 days
  fixed_month?: number; // 1-12 for FIXED_DATE
  fixed_day?: number; // 1-31 for FIXED_DATE
  day_type: 'CALENDAR' | 'BUSINESS';
  month_end_convention: 'EXACT_DAY' | 'END_OF_MONTH';
  weekend_adjustment: WeekendAdjustment;
  holiday_adjustment: boolean;
  public_holidays?: string[]; // ISO dates YYYY-MM-DD, only if legally sourced
  cutoff_timezone: string | null;
  extension_available: boolean;
}

export interface DeadlineCalculationInput {
  jurisdiction_id: string;
  period_end_date?: string; // YYYY-MM-DD
  trigger_date?: string; // YYYY-MM-DD
  reference_date?: string; // YYYY-MM-DD for historical backtesting
  approved_extension_days?: number;
}

export interface DeadlineCalculationResult {
  status: 'CALCULATED' | 'CANNOT_CALCULATE_MISSING_INPUT';
  calculated_date: string | null;
  extended_date: string | null;
  missing_fields: string[];
  filing_type: string;
  rule_version_id: string;
  evidence_status: EvidenceStatus;
  explanation: string;
  assumptions: string[];
}

export interface ConflictCase {
  id: string;
  rule_id: string;
  source_a_citation_id: string;
  source_b_citation_id: string;
  materiality: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  status: 'OPEN' | 'RESOLVED';
  assigned_reviewer: string | null;
  resolution: string | null;
  resolution_rationale: string | null;
  resolved_at: string | null;
}

export type TriStateUnknown = 'YES' | 'NO' | 'CONDITIONAL' | 'UNKNOWN';

export interface GirJurisdictionMatrix {
  id: string;
  jurisdiction_id: string;
  gir_rules_enacted: 'YES' | 'NO' | 'UNCONFIRMED';
  local_gir_filing_obligation: TriStateUnknown;
  local_notification_required: TriStateUnknown;
  designated_filing_jurisdiction_concept: 'OFFICIALLY_RECOGNISED' | 'NOT_IDENTIFIED' | 'UNKNOWN';
  domestic_filing_relief: TriStateUnknown;
  separate_notification_despite_exchange: TriStateUnknown;
  effective_reporting_period: string | null;
  source_citation_ids: string[];
  evidence_status: EvidenceStatus;
  last_verified_at: string | null;
}

export interface GirExchangeRelationship {
  id: string;
  matrix_id: string;
  partner_jurisdiction_id: string;
  exchange_status: 'ACTIVE' | 'NOT_ACTIVE' | 'PENDING' | 'UNKNOWN';
  effective_reporting_period: string;
  citation_id: string | null;
}
