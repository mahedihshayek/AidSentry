import { useEffect, useState } from 'react'
import Header from './components/Header'
import MessageInput from './components/MessageInput'
import ResultCard from './components/ResultCard'
import HowItWorks from './components/HowItWorks'
import Disclaimer from './components/Disclaimer'
import { checkMessage, wakeServer } from './api'

export default function App() {
  const [text, setText] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    wakeServer()
  }, [])

  async function handleCheck() {
    if (!text.trim() || loading) return
    setLoading(true)
    setResult(null)
    setError('')
    try {
      setResult(await checkMessage(text))
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen">
      <Header />
      <main className="mx-auto w-full max-w-2xl px-4 pb-12">
        <MessageInput
          value={text}
          onChange={setText}
          onSubmit={handleCheck}
          loading={loading}
        />
        {error && (
          <p
            role="alert"
            className="mt-6 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200"
          >
            {error}
          </p>
        )}
        <ResultCard result={result} loading={loading} />
        <HowItWorks />
      </main>
      <Disclaimer />
    </div>
  )
}