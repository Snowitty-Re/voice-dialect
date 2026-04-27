import { demoScenarios } from '../data/demoScenarios';
import type { DialectAnalysisResult } from '../types/dialect';

export function generateDemoAnalysis(seed?: number): DialectAnalysisResult {
  const index =
    typeof seed === 'number'
      ? Math.abs(seed) % demoScenarios.length
      : Math.floor(Math.random() * demoScenarios.length);

  return demoScenarios[index];
}
