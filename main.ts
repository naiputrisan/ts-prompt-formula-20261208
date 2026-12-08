// One-Shot TypeScript Prompt Formula
// Assembles a reusable prompt for an AI coding agent from named
// sections and writes the finished formula to the entry output.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

const role =
  "You are a senior TypeScript engineer. Build {{APP_NAME}} on " +
  "{{STACK}}: {{CORE_FEATURES}}. One pass, no placeholders/TODOs.";

const constraints =
  "RULES (non-negotiable): strict:true + noUncheckedIndexedAccess + " +
  "exactOptionalPropertyTypes; ban any, as-casts, " +
  "@ts-ignore/@ts-expect-error, non-null !, empty catch — lint must " +
  "forbid them. Validate all input at boundaries ({{SCHEMA_LIB}}); " +
  "return Result or typed Error subclasses, never throw strings or " +
  "swallow failures; handle every rejection. No hidden globals; " +
  "files <300 lines.";

const tests =
  "TESTS FIRST: for each feature incl. edge/error cases; " +
  "≥90% line coverage on new code.";

const verification =
  "VERIFY LOOP: run, fix, repeat until green: npx tsc --noEmit, " +
  "npm run lint (0 errors, 0 warnings), npm test. Then self-review " +
  "the diff for unchecked indexes, unhandled errors, secrets, " +
  "dead code.";

const proofOfDone =
  "PROOF OF DONE: show (1) file tree + diff summary, (2) tsc/lint/" +
  "test output with pass counts, (3) checklist mapping each " +
  "feature→its passing test. Any gate red = NOT SHIPPED: keep " +
  "fixing, never claim done.";

const sections: readonly string[] = [
  role,
  constraints,
  tests,
  verification,
  proofOfDone,
];

const MAX_FORMULA_CHARS = 1000;

export function buildFormula(): string {
  const formula = sections.join("\n");
  // The formula is pasted as-is, so it must stay short enough to
  // scan in one read; fail loudly here rather than ship a bloated
  // prompt nobody on the team will actually follow.
  if (formula.length > MAX_FORMULA_CHARS) {
    throw new Error(
      `formula is ${formula.length} chars, over the ${MAX_FORMULA_CHARS} limit`,
    );
  }
  if (formula.trim().length === 0) {
    throw new Error("formula must not be empty");
  }
  return formula;
}

function outputPath(): string {
  const primary = "/output/entry.txt";
  try {
    mkdirSync(dirname(primary), { recursive: true });
    return primary;
  } catch {
    const fallback = join(process.cwd(), "output", "entry.txt");
    mkdirSync(dirname(fallback), { recursive: true });
    return fallback;
  }
}

function main(): void {
  const formula = buildFormula();
  const target = outputPath();
  writeFileSync(target, formula, "utf8");
  console.log(`wrote ${target} (${formula.length} chars)`);
}

main();
