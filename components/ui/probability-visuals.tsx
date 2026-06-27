import type { CSSProperties } from "react";
import { formatProbability } from "@/lib/community-probability";

export function ProbabilityBar({ yesProbability }: { yesProbability: number }) {
  return (
    <div className="probability-bar" aria-label={`Yes 社区概率 ${yesProbability}%`}>
      <span style={{ width: `${yesProbability}%` }} />
    </div>
  );
}

export function ProbabilityRing({ yesProbability }: { yesProbability: number }) {
  const ringStyle = {
    "--yes-probability": `${yesProbability * 3.6}deg`
  } as CSSProperties;

  return (
    <div className="probability-ring" style={ringStyle} aria-label={`Yes 社区概率 ${yesProbability}%`}>
      <div>
        <strong>{formatProbability(yesProbability)}%</strong>
        <span>Yes</span>
      </div>
    </div>
  );
}

export function TrendLine({ values }: { values: number[] }) {
  const minimum = Math.min(...values);
  const maximum = Math.max(...values);
  const range = Math.max(maximum - minimum, 1);
  const getY = (value: number) => 54 - ((value - minimum) / range) * 38;
  const points = values
    .map((value, index) => `${(index * 98) / (values.length - 1)},${getY(value)}`)
    .join(" ");
  const lastValue = values[values.length - 1];

  return (
    <svg className="trend-line" viewBox="0 0 98 66" role="img" aria-label="社区概率趋势">
      <path d="M0 57 H98" className="trend-grid" />
      <polyline points={points} fill="none" className="trend-path" />
      <circle cx="98" cy={getY(lastValue)} r="3" className="trend-point" />
    </svg>
  );
}
