
import { useState } from 'react'
import {
  MessageSquareText,
  ScanSearch,
  AlertTriangle,
  ShieldCheck,
  Smartphone,
} from 'lucide-react'

import ResultCard from '../components/ResultCard'
import VoiceAssistant from '../components/VoiceAssistant'
import { checkMessage } from '../api'

const examples = [
  'URGENT! Your bank account will be blocked. Complete your KYC immediately using this link.',
  'Congratulations! You have won ₹5,00,000. Pay a processing fee to claim your prize.',
  'Your OTP is 123456. Do not share it with anyone.',
]

export default function MessageAnalyzer() {
  const [message, setMessage] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleScan() {
    const trimmedMessage = message.trim()
    if (!trimmedMessage) return

    setLoading(true)
    setResult(null)
    setError('')

    try {
      const response = await checkMessage(trimmedMessage)
      setResult(response)
    } catch (err) {
      setError(
        err.message || 'Message analysis failed. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto w-full max-w-5xl space-y-8">
      <div className="flex items-center gap-3">
        <div className="rounded-xl bg-violet-500/15 p-3">
          <MessageSquareText className="text-violet-400" size={26} />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white md:text-3xl">
            Message Analyzer
          </h1>
          <p className="text-sm text-slate-400">
            Detect suspicious SMS messages and social engineering attempts.
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-white/10 bg-[#0c1224] p-6 md:p-8">
        <div className="mb-5 flex items-center gap-2">
          <Smartphone className="text-cyan-400" size={20} />
          <h2 className="font-semibold text-white">Message Inspection</h2>
        </div>

        <label className="mb-2 block text-sm text-slate-300">
          Paste the suspicious message
        </label>

        <textarea
          value={message}
          onChange={(event) => {
            setMessage(event.target.value)
            setResult(null)
            setError('')
          }}
          placeholder="Paste an SMS, WhatsApp message, or suspicious notification..."
          rows={6}
          className="w-full resize-y rounded-xl border border-white/10 bg-[#080d1b] p-4 text-white outline-none placeholder:text-slate-500 focus:border-indigo-500"
        />

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs text-slate-500">
            {message.length} characters
          </span>
          <button
            onClick={() => {
              setMessage('')
              setResult(null)
              setError('')
            }}
            className="text-xs text-slate-400 hover:text-white"
          >
            Clear message
          </button>
        </div>

        <button
          onClick={handleScan}
          disabled={!message.trim() || loading}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
        >
          <ScanSearch size={18} />
          {loading ? 'Analyzing Message...' : 'Analyze Message'}
        </button>
      </div>

      <div className="rounded-xl border border-white/10 bg-[#0c1224] p-5">
        <div className="mb-4 flex items-center gap-2">
          <AlertTriangle className="text-amber-400" size={19} />
          <h3 className="font-semibold text-white">Try Sample Messages</h3>
        </div>

        <div className="space-y-3">
          {examples.map((example, index) => (
            <button
              key={index}
              onClick={() => {
                setMessage(example)
                setResult(null)
                setError('')
              }}
              className="w-full rounded-lg border border-white/10 bg-white/[0.03] p-3 text-left text-sm text-slate-300 transition hover:border-indigo-500/50 hover:bg-indigo-500/5"
            >
              {example}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-white/10 bg-[#0c1224] p-5">
          <ShieldCheck className="mb-3 text-cyan-400" size={22} />
          <h3 className="font-semibold text-white">NLP-Based Detection</h3>
          <p className="mt-2 text-sm text-slate-400">
            Planned: TF-IDF text features and machine-learning classification.
          </p>
        </div>

        <div className="rounded-xl border border-white/10 bg-[#0c1224] p-5">
          <AlertTriangle className="mb-3 text-violet-400" size={22} />
          <h3 className="font-semibold text-white">Scam Pattern Analysis</h3>
          <p className="mt-2 text-sm text-slate-400">
            Planned: identify urgency, impersonation, prize scams and credential requests.
          </p>
        </div>
      </div>

      {loading && (
        <div className="rounded-xl border border-indigo-500/20 bg-indigo-500/5 p-5 text-center text-indigo-300">
          Inspecting message through CYBERSHIELD-X backend...
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-5 text-red-300">
          {error}
        </div>
      )}

      {result && (
        <ResultCard result={result} scannedInput={message.trim()} />
      )}

      <VoiceAssistant
        result={result}
        error={error}
        moduleName="Message security"
      />
    </div>
  )
}
