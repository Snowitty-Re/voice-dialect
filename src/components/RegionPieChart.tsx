import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import type { DialectCandidate } from '../types/dialect';

type RegionPieChartProps = {
  candidates: DialectCandidate[];
};

export function RegionPieChart({ candidates }: RegionPieChartProps) {
  const pieChart = (
    <PieChart width={320} height={320}>
      <Pie
        data={candidates}
        dataKey="probability"
        nameKey="label"
        innerRadius={72}
        outerRadius={108}
        paddingAngle={3}
        cx="50%"
        cy="50%"
      >
        {candidates.map((candidate, index) => (
          <Cell
            key={`${candidate.label}-${index}`}
            fill={candidate.color}
          />
        ))}
      </Pie>
      <Tooltip formatter={(value: number) => [`${value}%`, '概率参考']} />
    </PieChart>
  );

  return (
    <section className="panel chart-panel">
      <div className="panel-heading">
        <p className="section-kicker">候选分布</p>
        <h2>Top 5 地点概率饼图</h2>
      </div>
      <div className="chart-shell" data-testid="region-pie-chart">
        {typeof ResizeObserver === 'undefined' ? (
          pieChart
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            {pieChart}
          </ResponsiveContainer>
        )}
      </div>
    </section>
  );
}
