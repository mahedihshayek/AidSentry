import RiskBadge from "./RiskBadge";
import { LEVELS } from "../levels";

function Skeleton() {
  return (
    <div className="mt-6 animate-pulse rounded-2xl border border-slate-800 bg-slate-900 p-6">
      <div className="flex items-center gap-5">
        <div className="h-32 w-32 rounded-full bg-slate-800" />
        <div className="flex-1 space-y-3">
          <div className="h-4 w-1/3 rounded bg-slate-800" />
          <div className="h-3 w-full rounded bg-slate-800" />
          <div className="h-3 w-5/6 rounded bg-slate-800" />
        </div>
      </div>
    </div>
  );
}

function List({ title, icon, items }) {
  return (
    <div>
      <h3 className="mb-2 text-sm font-semibold text-slate-300">
        <span aria-hidden="true">{icon}</span> {title}
      </h3>
      <ul className="space-y-1.5 text-sm text-slate-400">
        {items.map((item) => (
          <li key={item} className="flex gap-2">
            <span aria-hidden="true" className="text-slate-600">
              •
            </span>
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function ResultCard({ result, loading }) {
  if (loading) return <Skeleton />;
  if (!result) return null;

  const lv = LEVELS[result.riskLevel];

  return (
    <section
      aria-live="polite"
      className={`fade-up mt-6 rounded-2xl border border-l-4 border-slate-800 ${lv.border} bg-slate-900 p-5 sm:p-6`}
    >
      <div className="flex flex-col items-center gap-5 sm:flex-row">
        <RiskBadge score={result.score} level={result.riskLevel} />
        <div className="text-center sm:text-left">
          <span
            className={`inline-block rounded-full px-3 py-1 text-xs font-medium ring-1 ${lv.chip}`}
          >
            {result.scamType}
          </span>
          <p className="mt-3 text-slate-300">{result.explanation}</p>
        </div>
      </div>

      <div className="mt-6 grid gap-6 border-t border-slate-800 pt-5 sm:grid-cols-2">
        <List
          title="Red flags"
          icon="🚩"
          items={
            result.redFlags.length
              ? result.redFlags
              : ["No major red flags found"]
          }
        />
        <List title="What to do next" icon="✅" items={result.nextSteps} />
      </div>

      {result.aiUsed === false && (
        <p className="mt-5 rounded-lg bg-slate-800 px-3 py-2 text-xs text-slate-400">
          AI analysis was unavailable, so this result uses rule checks and the
          database only.
        </p>
      )}
    </section>
  );
}
