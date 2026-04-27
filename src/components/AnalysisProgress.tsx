const STAGES = ['声学特征提取', '口音模式比对', '生成候选分布'] as const;

type AnalysisProgressProps = {
  stageIndex: number;
};

export function AnalysisProgress({ stageIndex }: AnalysisProgressProps) {
  const progress = ((stageIndex + 1) / STAGES.length) * 100;

  return (
    <section className="panel progress-panel">
      <div className="panel-heading">
        <p className="section-kicker">分析进程</p>
        <h2>{STAGES[stageIndex]}</h2>
      </div>
      <div className="progress-track" aria-hidden="true">
        <div className="progress-value" style={{ width: `${progress}%` }} />
      </div>
      <ol className="stage-list">
        {STAGES.map((stage, index) => (
          <li
            key={stage}
            className={index <= stageIndex ? 'stage-item is-active' : 'stage-item'}
          >
            <span>{String(index + 1).padStart(2, '0')}</span>
            <strong>{stage}</strong>
          </li>
        ))}
      </ol>
    </section>
  );
}
