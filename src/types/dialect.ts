export type DialectCandidate = {
  label: string;
  probability: number;
  description: string;
  color: string;
};

export type DialectAnalysisResult = {
  topCandidate: DialectCandidate;
  candidates: DialectCandidate[];
  clusterSummary: string;
  summary: string;
  signals: string[];
  disclaimer: string;
};
