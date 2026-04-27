import { describe, expect, it } from 'vitest';
import { generateDemoAnalysis } from '../lib/generateDemoAnalysis';

describe('generateDemoAnalysis', () => {
  it('returns five candidates whose probability sum is exactly 100', () => {
    const result = generateDemoAnalysis(0);
    const total = result.candidates.reduce(
      (sum, candidate) => sum + candidate.probability,
      0,
    );

    expect(result.topCandidate.label).toBe('四川省成都市双流区');
    expect(result.candidates).toHaveLength(5);
    expect(total).toBe(100);
  });

  it('keeps probabilities in a realistic demo range', () => {
    const result = generateDemoAnalysis(1);

    for (const candidate of result.candidates) {
      expect(candidate.probability).toBeGreaterThanOrEqual(8);
      expect(candidate.probability).toBeLessThanOrEqual(28);
    }
  });
});
