type SignalTagsProps = {
  signals: string[];
  disclaimer: string;
};

export function SignalTags({ signals, disclaimer }: SignalTagsProps) {
  return (
    <section className="panel signal-panel">
      <div className="panel-heading">
        <p className="section-kicker">识别依据</p>
        <h2>概率判断说明</h2>
      </div>
      <div className="signal-list">
        {signals.map((signal, index) => (
          <span className="signal-chip" key={`${signal}-${index}`}>
            {signal}
          </span>
        ))}
      </div>
      <p className="disclaimer-copy">{disclaimer}</p>
    </section>
  );
}
