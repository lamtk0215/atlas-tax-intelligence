import { z } from 'zod';

export const EvidenceStatusSchema = z.enum([
  'VERIFIED',
  'REVIEWED',
  'PENDING_REVIEW',
  'MISSING',
  'NOT_RESEARCHED',
  'NOT_APPLICABLE',
  'CONFLICT',
  'OUTDATED',
  'UNCONFIRMED',
  'SUPERSEDED',
]);

export const RuleVersionSchema = z
  .object({
    id: z.string().min(1),
    rule_id: z.string().min(1),
    version_number: z.string().min(1),
    legal_summary: z.string().nullable(),
    trigger_event: z.string().nullable(),
    publication_date: z.string().nullable(),
    enactment_date: z.string().nullable(),
    effective_from: z.string().nullable(),
    effective_to: z.string().nullable(),
    transitional_provisions: z.string().nullable(),
    applicable_tax_periods: z.string().nullable(),
    evidence_status: EvidenceStatusSchema,
    review_status: z.enum(['PENDING_REVIEW', 'REVIEWED', 'APPROVED', 'REJECTED']),
    source_citation_ids: z.array(z.string()),
    superseded_by_version_id: z.string().nullable(),
    last_verified_at: z.string().nullable(),
    approved_by: z.string().nullable(),
    is_demo: z.boolean().optional(),
  })
  .superRefine((val, ctx) => {
    if (val.evidence_status === 'VERIFIED') {
      if (val.is_demo) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Demo data cannot be marked as VERIFIED.',
        });
      }
      if (val.source_citation_ids.length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'VERIFIED rule must have at least one source citation.',
        });
      }
      if (val.review_status !== 'APPROVED' || !val.approved_by) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'VERIFIED rule must be human-approved (review_status=APPROVED and approved_by set).',
        });
      }
    }
  });

export const SourceCitationSchema = z.object({
  id: z.string().min(1),
  source_version_id: z.string().min(1),
  article_section: z.string().min(1),
  paragraph: z.string().nullable(),
  supporting_extract: z.string().min(1, 'Supporting extract cannot be empty'),
  is_binding: z.boolean(),
});
