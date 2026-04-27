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
    expect(result.topCandidate.description).toBe(
      '候选结果在成渝交界语音带中最靠近成都平原一侧。',
    );
    expect(result.candidates).toHaveLength(5);
  });

  it('falls back to a valid scenario when the seed is not finite', () => {
    const result = generateDemoAnalysis(Number.NaN);
    const highestCandidate = result.candidates.reduce((highest, candidate) =>
      candidate.probability > highest.probability ? candidate : highest,
    );

    expect(result.candidates).toHaveLength(5);
    expect(result.topCandidate.label).toBe(highestCandidate.label);
    expect(result.topCandidate.probability).toBe(highestCandidate.probability);
    expect(result.topCandidate.color).toBe(highestCandidate.color);
  });

  it('keeps topCandidate aligned with the highest-probability candidate identity', () => {
    const result = generateDemoAnalysis(2);
    const highestCandidate = result.candidates.reduce((highest, candidate) =>
      candidate.probability > highest.probability ? candidate : highest,
    );

    expect(result.topCandidate.label).toBe(highestCandidate.label);
    expect(result.topCandidate.probability).toBe(highestCandidate.probability);
    expect(result.topCandidate.color).toBe(highestCandidate.color);
    expect(result.topCandidate.description).toBe('候选点集中在长株潭与湘北过渡区域。');
  });

  it('preserves the planned topCandidate summary description for each scenario', () => {
    expect(generateDemoAnalysis(0).topCandidate.description).toBe(
      '候选结果在成渝交界语音带中最靠近成都平原一侧。',
    );
    expect(generateDemoAnalysis(1).topCandidate.description).toBe(
      '候选结果在闽南沿海音色中最接近晋江一带。',
    );
    expect(generateDemoAnalysis(2).topCandidate.description).toBe(
      '候选点集中在长株潭与湘北过渡区域。',
    );
  });

  it('does not expose helper-only scenario fields in the returned result', () => {
    const result = generateDemoAnalysis(0) as Record<string, unknown>;

    expect(result).not.toHaveProperty('topCandidateDescription');
  });

  it('returns an isolated copy so fixture data cannot be mutated globally', () => {
    const firstResult = generateDemoAnalysis(0);
    firstResult.topCandidate.label = 'mutated top candidate';
    firstResult.candidates[0].label = 'mutated candidate';
    firstResult.signals[0] = 'mutated signal';

    const secondResult = generateDemoAnalysis(0);

    expect(secondResult.topCandidate.label).toBe('四川省成都市双流区');
    expect(secondResult.candidates[0].label).toBe('四川省成都市双流区');
    expect(secondResult.signals[0]).toBe('语调上扬明显');
  });
});
