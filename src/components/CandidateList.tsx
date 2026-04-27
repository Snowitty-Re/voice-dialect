import type { DialectCandidate } from '../types/dialect';

type CandidateListProps = {
  candidates: DialectCandidate[];
};

export function CandidateList({ candidates }: CandidateListProps) {
  return (
    <section className="panel candidate-panel">
      <div className="panel-heading">
        <p className="section-kicker">细粒度候选</p>
        <h2>可能区域列表</h2>
      </div>
      <ul className="candidate-list">
        {candidates.map((candidate, index) => (
          <li className="candidate-item" key={`${candidate.label}-${index}`}>
            <div className="candidate-title">
              <span
                className="candidate-dot"
                style={{ backgroundColor: candidate.color }}
                aria-hidden="true"
              />
              <strong>{candidate.label}</strong>
            </div>
            <span className="candidate-probability">
              {candidate.probability}%
            </span>
            <p>{candidate.description}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
