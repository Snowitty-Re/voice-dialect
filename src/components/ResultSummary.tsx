import type { DialectAnalysisResult } from '../types/dialect';

type ResultSummaryProps = {
  analysis: DialectAnalysisResult;
};

export function ResultSummary({ analysis }: ResultSummaryProps) {
  return (
    <section className="panel summary-panel">
      <p className="section-kicker">主判断</p>
      <p className="summary-label">最可能接近</p>
      <h2>{analysis.topCandidate.label}</h2>
      <p className="summary-probability">
        概率参考 {analysis.topCandidate.probability}%
      </p>
      <p className="summary-cluster">{analysis.clusterSummary}</p>
      <p className="summary-copy">{analysis.summary}</p>
    </section>
  );
}
