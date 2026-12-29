/**
 * Official structure of the maths teachers' qualification test (specification, 2026).
 * Source: https://api-portal.gov.uz/uploads/9/2026/03/10/cc8fef8b-e413-360c-b732-2d9a972e0449_media_.pdf
 *
 * The specification gives no count per question type (Y1/Y2/Y3) and no pass thresholds.
 */
export const SPEC_2026 = {
  id: 'matematika-2026',
  durationMin: 120,
  pointsPerQuestion: 2,
  /** Question counts, in exam order. */
  sections: {
    numbers: 3,
    expressions: 5,
    progressions: 1,
    equations: 5,
    combinatorics: 1,
    probability: 1,
    binomial: 1,
    analysis: 4,
    planimetry: 8,
    stereometry: 6,
    standards: 5,
    pedagogy: 7,
    method: 3,
  },
  levels: { know: 8, apply: 35, reason: 7 },
} as const;

export type SectionId = keyof typeof SPEC_2026.sections;
export type CognitiveLevel = keyof typeof SPEC_2026.levels;

export const SECTION_IDS = Object.keys(SPEC_2026.sections) as SectionId[];
export const LEVEL_IDS = Object.keys(SPEC_2026.levels) as CognitiveLevel[];
