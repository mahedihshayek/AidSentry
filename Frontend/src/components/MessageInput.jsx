import PrivacyWarning from './PrivacyWarning'
import { SAMPLE } from '../sample'

const MAX = 2000

export default function MessageInput({ value, onChange, onSubmit, loading }) {
  function handleKeyDown(e) {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') onSubmit()
  }

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4 sm:p-5">
      <label htmlFor="msg" className="mb-2 block text-sm font-medium text-slate-300">
        Paste a message, post or donation request
      </label>
      <textarea
        id="msg"
        rows={6}
        maxLength={MAX}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Paste the text here..."
        className="w-full resize-y rounded-xl border border-slate-700 bg-slate-950 p-3 text-slate-100 placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-400/30"
      />
      <PrivacyWarning />
      <div className="mt-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 text-sm">
          <button
            type="button"
            onClick={() => onChange(SAMPLE)}
            className="text-slate-400 underline-offset-4 hover:text-emerald-300 hover:underline"
          >
            Try an example
          </button>
          <span className="text-xs text-slate-500">
            {value.length}/{MAX}
          </span>
        </div>
        <button
          type="button"
          onClick={onSubmit}
          disabled={!value.trim() || loading}
          className="rounded-xl bg-emerald-400 px-5 py-2.5 font-semibold text-slate-950 transition hover:bg-emerald-300 focus:outline-none focus:ring-2 focus:ring-emerald-300/50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {loading ? 'Checking...' : 'Check it'}
        </button>
      </div>
    </div>
  )
}