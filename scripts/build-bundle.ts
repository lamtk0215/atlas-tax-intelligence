import fs from 'node:fs';
import path from 'node:path';

const VERIFIED_RULES_DIR = path.resolve(process.cwd(), 'data/verified/rules');
const OUTPUT_FILE = path.resolve(process.cwd(), 'frontend/public/data/rules-bundle.json');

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

const files = walkJsonFiles(VERIFIED_RULES_DIR);
const allRules: unknown[] = [];

for (const file of files) {
  const raw = JSON.parse(fs.readFileSync(file, 'utf-8'));
  if (Array.isArray(raw)) {
    allRules.push(...raw);
  } else {
    allRules.push(raw);
  }
}

fs.mkdirSync(path.dirname(OUTPUT_FILE), { recursive: true });
fs.writeFileSync(
  OUTPUT_FILE,
  JSON.stringify({ generated_at: new Date().toISOString(), count: allRules.length, rules: allRules }, null, 2)
);

console.log(`Built ${OUTPUT_FILE} with ${allRules.length} rule(s) from ${files.length} file(s).`);
