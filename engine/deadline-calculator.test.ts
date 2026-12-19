import { describe, expect, it } from 'vitest';
import { calculateDeadline } from './deadline-calculator.js';
import type { DeadlineRule, RuleVersion } from './types.js';

const mockRuleVersion: RuleVersion = {
  id: 'rv-1',
  rule_id: 'rule-1',
  version_number: '1.0.0',
  legal_summary: 'Test rule',
  trigger_event: null,
  publication_date: '2025-01-01',
  enactment_date: '2025-01-01',
  effective_from: '2025-01-01',
  effective_to: null,
  transitional_provisions: null,
  applicable_tax_periods: '2025+',
  evidence_status: 'VERIFIED',
  review_status: 'APPROVED',
  source_citation_ids: ['cit-1'],
  superseded_by_version_id: null,
  last_verified_at: '2025-01-10',
  approved_by: 'human-reviewer-1',
};

describe('calculateDeadline', () => {
  it('calculates 9 months after period end with END_OF_MONTH convention', () => {
    const rule: DeadlineRule = {
      id: 'dl-1',
      rule_version_id: 'rv-1',
      filing_type: 'CORPORATE_TAX_RETURN',
      calculation_basis: 'MONTHS_AFTER_PERIOD_END',
      offset_value: 9,
      day_type: 'CALENDAR',
      month_end_convention: 'END_OF_MONTH',
      weekend_adjustment: 'NONE',
      holiday_adjustment: false,
      cutoff_timezone: 'Asia/Dubai',
      extension_available: false,
    };

    const result = calculateDeadline(rule, mockRuleVersion, {
      jurisdiction_id: 'uae',
      period_end_date: '2024-12-31',
    });

    expect(result.status).toBe('CALCULATED');
    expect(result.calculated_date).toBe('2025-09-30');
  });

  it('handles leap year February 29th with EXACT_DAY convention', () => {
    const rule: DeadlineRule = {
      id: 'dl-2',
      rule_version_id: 'rv-1',
      filing_type: 'CORPORATE_TAX_RETURN',
      calculation_basis: 'MONTHS_AFTER_PERIOD_END',
      offset_value: 12,
      day_type: 'CALENDAR',
      month_end_convention: 'EXACT_DAY',
      weekend_adjustment: 'NONE',
      holiday_adjustment: false,
      cutoff_timezone: 'UTC',
      extension_available: false,
    };

    const result = calculateDeadline(rule, mockRuleVersion, {
      jurisdiction_id: 'test',
      period_end_date: '2024-02-29',
    });

    expect(result.status).toBe('CALCULATED');
    expect(result.calculated_date).toBe('2025-02-28');
  });

  it('rolls forward weekend and public holiday when configured', () => {
    const rule: DeadlineRule = {
      id: 'dl-3',
      rule_version_id: 'rv-1',
      filing_type: 'CORPORATE_TAX_RETURN',
      calculation_basis: 'DAYS_AFTER_TRIGGER',
      offset_value: 10,
      day_type: 'CALENDAR',
      month_end_convention: 'EXACT_DAY',
      weekend_adjustment: 'ROLL_FORWARD',
      holiday_adjustment: true,
      public_holidays: ['2025-05-05'],
      cutoff_timezone: 'UTC',
      extension_available: true,
    };

    // 2025-04-23 + 10 days = 2025-05-03 (Saturday) -> rolls to 2025-05-05 (Holiday) -> 2025-05-06 (Tuesday)
    const result = calculateDeadline(rule, mockRuleVersion, {
      jurisdiction_id: 'test',
      trigger_date: '2025-04-23',
      approved_extension_days: 14,
    });

    expect(result.status).toBe('CALCULATED');
    expect(result.calculated_date).toBe('2025-05-06');
    expect(result.extended_date).toBe('2025-05-20');
  });

  it('returns CANNOT_CALCULATE_MISSING_INPUT when period_end_date is missing', () => {
    const rule: DeadlineRule = {
      id: 'dl-4',
      rule_version_id: 'rv-1',
      filing_type: 'CORPORATE_TAX_RETURN',
      calculation_basis: 'MONTHS_AFTER_PERIOD_END',
      offset_value: 9,
      day_type: 'CALENDAR',
      month_end_convention: 'END_OF_MONTH',
      weekend_adjustment: 'NONE',
      holiday_adjustment: false,
      cutoff_timezone: null,
      extension_available: false,
    };

    const result = calculateDeadline(rule, mockRuleVersion, {
      jurisdiction_id: 'uae',
    });

    expect(result.status).toBe('CANNOT_CALCULATE_MISSING_INPUT');
    expect(result.calculated_date).toBeNull();
    expect(result.missing_fields).toContain('period_end_date');
  });
});
