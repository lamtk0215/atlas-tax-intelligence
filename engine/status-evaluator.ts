import type { ConflictCase, EvidenceStatus, RuleVersion } from './types.js';

const NON_PROMOTABLE_STATUSES: EvidenceStatus[] = [
  'MISSING',
  'NOT_RESEARCHED',
  'CONFLICT',
  'UNCONFIRMED',
];

export interface PromotionCheckResult {
  canPromoteToVerified: boolean;
  reasons: string[];
}

/**
 * Evaluates whether a RuleVersion satisfies all quality gates to be published as VERIFIED.
 * Enforces: No Evidence, No Conclusion; Human Approval; Zero Critical Conflicts; No Demo Data.
 */
export function evaluateRulePromotion(
  ruleVersion: RuleVersion,
  openConflicts: ConflictCase[] = []
): PromotionCheckResult {
  const reasons: string[] = [];

  if (ruleVersion.is_demo) {
    reasons.push('Demo records cannot be promoted to VERIFIED.');
  }

  if (NON_PROMOTABLE_STATUSES.includes(ruleVersion.evidence_status)) {
    reasons.push(
      `Status ${ruleVersion.evidence_status} cannot be automatically converted to VERIFIED.`
    );
  }

  if (ruleVersion.source_citation_ids.length === 0) {
    reasons.push('At least one traceable source citation is required.');
  }

  if (ruleVersion.review_status !== 'APPROVED' || !ruleVersion.approved_by) {
    reasons.push('Human approval (review_status=APPROVED and approved_by) is required.');
  }

  const criticalConflicts = openConflicts.filter(
    (c) =>
      c.rule_id === ruleVersion.rule_id &&
      c.status === 'OPEN' &&
      c.materiality === 'CRITICAL'
  );

  if (criticalConflicts.length > 0) {
    reasons.push(
      `Blocked by ${criticalConflicts.length} open CRITICAL conflict case(s).`
    );
  }

  return {
    canPromoteToVerified: reasons.length === 0,
    reasons,
  };
}
