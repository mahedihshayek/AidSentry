export default function Header() {
  return (
    <header className="relative overflow-hidden px-4 pb-8 pt-14 text-center">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-0 h-64 w-[36rem] max-w-full -translate-x-1/2 rounded-full bg-emerald-500/20 blur-3xl"
      />
      <div className="relative">
        <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-slate-800 bg-slate-900 px-3 py-1 text-xs text-slate-400">
          <span aria-hidden="true">🛡️</span> Crisis message risk check
        </p>
        <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
          Aid
          <span className="bg-gradient-to-r from-emerald-300 to-cyan-300 bg-clip-text text-transparent">
            Sentry
          </span>
        </h1>
        <p className="mx-auto mt-3 max-w-md text-slate-400">
          Check a crisis message or donation request before you share it or send money.
        </p>
        <a
          href="#how"
          className="mt-4 inline-block text-sm text-emerald-300 underline-offset-4 hover:underline"
        >
          How it works
        </a>
      </div>
    </header>
  )
}