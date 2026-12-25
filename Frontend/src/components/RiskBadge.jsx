import { useEffect, useState } from "react";
import { LEVELS } from "../levels";

const R = 52;
const C = 2 * Math.PI * R;

export default function RiskBadge({ score, level }) {
  const [shown, setShown] = useState(0);
  const lv = LEVELS[level];

  useEffect(() => {
    const t = setTimeout(() => setShown(score), 50);
    return () => clearTimeout(t);
  }, [score]);

  return (
    <div
      className="relative h-32 w-32 shrink-0"
      role="img"
      aria-label={`${lv.label}, score ${score} out of 100`}
    >
      <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
        <circle
          cx="60"
          cy="60"
          r={R}
          fill="none"
          strokeWidth="10"
          className="stroke-slate-800"
        />
        <circle
          cx="60"
          cy="60"
          r={R}
          fill="none"
          strokeWidth="10"
          strokeLinecap="round"
          className={lv.stroke}
          style={{
            strokeDasharray: `${(shown / 100) * C} ${C}`,
            transition: "stroke-dasharray 0.7s ease-out",
          }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={`text-3xl font-bold ${lv.text}`}>{score}</span>
        <span className="text-xs text-slate-400">{lv.label}</span>
      </div>
    </div>
  );
}
