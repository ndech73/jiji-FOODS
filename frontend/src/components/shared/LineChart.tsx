import './line-chart.css';

interface Point {
  date: string;
  cashKes: number;
}

// A line graph of the cash collected on each of the last 7 days
export function LineChart({ days }: { days: Point[] }) {
  const top = Math.max(...days.map((day) => day.cashKes), 1);
  const x = (index: number) => 20 + (index * 300) / Math.max(days.length - 1, 1);
  const y = (cash: number) => 130 - (cash / top) * 100;
  const line = days.map((day, i) => `${i ? 'L' : 'M'}${x(i)} ${y(day.cashKes)}`).join(' ');
  const total = days.reduce((sum, day) => sum + day.cashKes, 0);

  return (
    <section className="line-chart">
      <small>Cash collected, last 7 days</small>
      <strong>KSh {total.toLocaleString()}</strong>
      <svg viewBox="0 0 340 155" role="img" aria-label={`KSh ${total} collected in 7 days`}>
        {total > 0 && <path className="line-chart__area" d={`${line} L${x(days.length - 1)} 130 L20 130Z`} />}
        <path className="line-chart__line" d={line} pathLength={1} />
        {days.map((day, i) => (
          <g key={day.date}>
            <circle cx={x(i)} cy={y(day.cashKes)} r="4">
              <title>{`KSh ${day.cashKes.toLocaleString()}`}</title>
            </circle>
            <text x={x(i)} y="150">
              {new Date(`${day.date}T00:00:00Z`).toLocaleDateString('en-KE', { weekday: 'short', timeZone: 'UTC' })}
            </text>
          </g>
        ))}
        <text x="20" y="18" className="line-chart__top">
          Highest day: KSh {(total ? top : 0).toLocaleString()}
        </text>
      </svg>
    </section>
  );
}
