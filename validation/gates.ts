import fs from 'node:fs';
import path from 'node:path';
import { RuleVersionSchema } from './schemas/index.js';

const VERIFIED_RULES_DIR = path.resolve(process.cwd(), 'data/verified/rules');

function walkJsonFiles(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...walkJsonFiles(fullPath));
    } else if (entry.isFile() && entry.name.endsWith('.json')) {
      files.push(fullPath);
    }
  }
  return files;
}

export function runQualityGates(): { passed: boolean; errors: string[]; checkedFiles: number } {
  const files = walkJsonFiles(VERIFIED_RULES_DIR);
  const errors: string[] = [];

  for (const file of files) {
    const raw = JSON.parse(fs.readFileSync(file, 'utf-8'));
    const records = Array.isArray(raw) ? raw : [raw];

    records.forEach((rec, idx) => {
      if (rec.evidence_status === 'VERIFIED') {
        const parsed = RuleVersionSchema.safeParse({
          id: rec.id ?? `${rec.rule_id}-v1`,
          rule_id: rec.rule_id,
          version_number: rec.version_number ?? '1.0.0',
          legal_summary: rec.legal_summary ?? null,
          trigger_event: rec.trigger_event ?? null,
          publication_date: rec.publication_date ?? null,
          enactment_date: rec.enactment_date ?? null,
          effective_from: rec.effective_from ?? null,
          effective_to: rec.effective_to ?? null,
          transitional_provisions: rec.transitional_provisions ?? null,
          applicable_tax_periods: rec.applicable_tax_periods ?? null,
          evidence_status: rec.evidence_status,
          review_status: rec.review_status,
          source_citation_ids: rec.source_citation_ids ?? [],
          superseded_by_version_id: rec.superseded_by_version_id ?? null,
          last_verified_at: rec.last_verified_at ?? null,
          approved_by: rec.approved_by ?? null,
          is_demo: rec.is_demo,
        });

        if (!parsed.success) {
          errors.push(`${file}[${idx}]: ${parsed.error.issues.map((i) => i.message).join('; ')}`);
        }
      }
    });
  }

  return { passed: errors.length === 0, errors, checkedFiles: files.length };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const result = runQualityGates();
  console.log(`ATLAS Quality Gates: checked ${result.checkedFiles} rule file(s).`);
  if (!result.passed) {
    console.error('Quality Gate Failures:\n' + result.errors.join('\n'));
    process.exit(1);
  }
  console.log('All quality gates passed.');
}
