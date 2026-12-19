import { describe, expect, it } from 'vitest';
import { calculateDeadline } from '../../engine/deadline-calculator.js';
import type { DeadlineRule, RuleVersion } from '../../engine/types.js';

const v1Rule: RuleVersion = {
  id: 'rv-2023',
  rule_id: 'test-rule',
  version_number: '1.0.0',
  legal_summary: 'Historical rule effective 2023-01-01 to 2024-12-31',
  trigger_event: null,
  publication_date: '2022-12-01',
  enactment_date: '2022-12-15',
  effective_from: '2023-01-01',
  effective_to: '2024-12-31',
  transitional_provisions: null,
  applicable_tax_periods: '2023-2024',
  evidence_status: 'SUPERSEDED',
  review_status: 'APPROVED',
  source_citation_ids: ['cit-2023'],
  superseded_by_version_id: 'rv-2025',
  last_verified_at: '2023-01-05',
  approved_by: 'human-reviewer',
};

const baseDeadlineRule: DeadlineRule = {
  id: 'dl-scenario',
  rule_version_id: 'rv-2023',
  filing_type: 'CORPORATE_TAX_RETURN',
  calculation_basis: 'MONTHS_AFTER_PERIOD_END',
  offset_value: 9,
  day_type: 'CALENDAR',
  month_end_convention: 'END_OF_MONTH',
  weekend_adjustment: 'NONE',
  holiday_adjustment: false,
  cutoff_timezone: 'UTC',
  extension_available: false,
};

describe('Minimum Corporate Tax Scenarios (Section 11.2)', () => {
  it('handles 12-month accounting period', () => {
    const res = calculateDeadline(baseDeadlineRule, v1Rule, {
      jurisdiction_id: 'test',
      period_end_date: '2023-12-31',
    });
    expect(res.calculated_date).toBe('2024-09-30');
  });

  it('handles short (<12-month) accounting period', () => {
    const res = calculateDeadline(baseDeadlineRule, v1Rule, {
      jurisdiction_id: 'test',
      period_end_date: '2023-06-30',
    });
    expect(res.calculated_date).toBe('2024-03-31');
  });

  it('handles long (>12-month: 13-month & 18-month) accounting periods', () => {
    const res13 = calculateDeadline(baseDeadlineRule, v1Rule, {
      jurisdiction_id: 'test',
      period_end_date: '2024-01-31',
    });
    expect(res13.calculated_date).toBe('2024-10-31');

    const res18 = calculateDeadline(baseDeadlineRule, v1Rule, {
      jurisdiction_id: 'test',
      period_end_date: '2024-06-30',
    });
    expect(res18.calculated_date).toBe('2025-03-31');
  });
});
