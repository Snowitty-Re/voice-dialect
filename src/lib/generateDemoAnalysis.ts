import { demoScenarios } from '../data/demoScenarios';
import type { DialectAnalysisResult } from '../types/dialect';

export function generateDemoAnalysis(seed?: number): DialectAnalysisResult {
  const index =
    typeof seed === 'number' && Number.isFinite(seed)
      ? Math.abs(Math.trunc(seed)) % demoScenarios.length
      : Math.floor(Math.random() * demoScenarios.length);

  return structuredClone(demoScenarios[index]);
}
