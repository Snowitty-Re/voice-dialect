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

  it('normalizes fractional seeds to a valid scenario index', () => {
    const result = generateDemoAnalysis(0.5);

    expect(result.topCandidate.label).toBe('四川省成都市双流区');
    expect(result.candidates).toHaveLength(5);
  });

  it('falls back to a valid scenario when the seed is not finite', () => {
    const result = generateDemoAnalysis(Number.NaN);

    expect(result.candidates).toHaveLength(5);
    expect(result.candidates.some((candidate) => candidate === result.topCandidate)).toBe(
      true,
    );
  });

  it('keeps topCandidate aligned with the highest-probability candidate', () => {
    const result = generateDemoAnalysis(2);
    const highestCandidate = result.candidates.reduce((highest, candidate) =>
      candidate.probability > highest.probability ? candidate : highest,
    );

    expect(result.topCandidate).toEqual(highestCandidate);
  });
});
