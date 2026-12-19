import { describe, expect, it } from 'vitest';
import { evaluateRulePromotion } from './status-evaluator.js';
import type { ConflictCase, RuleVersion } from './types.js';

const baseRuleVersion: RuleVersion = {
  id: 'rv-1',
  rule_id: 'rule-1',
  version_number: '1.0.0',
  legal_summary: 'Summary',
  trigger_event: null,
  publication_date: '2025-01-01',
  enactment_date: '2025-01-01',
  effective_from: '2025-01-01',
  effective_to: null,
  transitional_provisions: null,
  applicable_tax_periods: '2025+',
  evidence_status: 'REVIEWED',
  review_status: 'APPROVED',
  source_citation_ids: ['cit-1'],
  superseded_by_version_id: null,
  last_verified_at: '2025-01-10',
  approved_by: 'human-1',
};

describe('evaluateRulePromotion', () => {
  it('allows promotion when all evidence, approval, and conflict gates pass', () => {
    const res = evaluateRulePromotion(baseRuleVersion, []);
    expect(res.canPromoteToVerified).toBe(true);
    expect(res.reasons).toHaveLength(0);
  });

  it('blocks promotion if source_citation_ids is empty', () => {
    const res = evaluateRulePromotion({ ...baseRuleVersion, source_citation_ids: [] }, []);
    expect(res.canPromoteToVerified).toBe(false);
    expect(res.reasons.some((r) => r.includes('citation'))).toBe(true);
  });

  it('blocks promotion if human approval is missing', () => {
    const res = evaluateRulePromotion(
      { ...baseRuleVersion, review_status: 'PENDING_REVIEW', approved_by: null },
      []
    );
    expect(res.canPromoteToVerified).toBe(false);
    expect(res.reasons.some((r) => r.includes('Human approval'))).toBe(true);
  });

  it('blocks promotion if an open CRITICAL conflict exists', () => {
    const conflict: ConflictCase = {
      id: 'conf-1',
      rule_id: 'rule-1',
      source_a_citation_id: 'cit-1',
      source_b_citation_id: 'cit-2',
      materiality: 'CRITICAL',
      status: 'OPEN',
      assigned_reviewer: null,
      resolution: null,
      resolution_rationale: null,
      resolved_at: null,
    };
    const res = evaluateRulePromotion(baseRuleVersion, [conflict]);
    expect(res.canPromoteToVerified).toBe(false);
    expect(res.reasons.some((r) => r.includes('CRITICAL conflict'))).toBe(true);
  });

  it('blocks promotion of demo data', () => {
    const res = evaluateRulePromotion({ ...baseRuleVersion, is_demo: true }, []);
    expect(res.canPromoteToVerified).toBe(false);
    expect(res.reasons.some((r) => r.includes('Demo'))).toBe(true);
  });
});
