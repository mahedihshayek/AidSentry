const STEPS = [
  { icon: '🔎', title: 'Rule checks', text: 'Looks at links, pressure words and requests for OTPs or payments.' },
  { icon: '📚', title: 'Known scams', text: 'Compares against reported bad domains and scam reports.' },
  { icon: '🤖', title: 'AI review', text: 'Explains the risk in plain language and what to do next.' },
]

export default function HowItWorks() {
  return (
    <section id="how" className="mt-14">
      <h2 className="mb-4 text-center text-lg font-semibold">How it works</h2>
      <div className="grid gap-3 sm:grid-cols-3">
        {STEPS.map((s) => (
          <div key={s.title} className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
            <div aria-hidden="true" className="text-2xl">{s.icon}</div>
            <h3 className="mt-2 font-medium">{s.title}</h3>
            <p className="mt-1 text-sm text-slate-400">{s.text}</p>
          </div>
        ))}
      </div>
    </section>
  )
}