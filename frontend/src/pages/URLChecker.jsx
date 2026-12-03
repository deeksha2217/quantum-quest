
import { useState } from 'react'
import {
  Globe,
  ScanSearch,
  Lock,
  ExternalLink,
} from 'lucide-react'

import ResultCard from '../components/ResultCard'
import VoiceAssistant from '../components/VoiceAssistant'
import { checkURL } from '../api'

export default function URLChecker() {
  const [url, setUrl] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleScan() {
    const trimmedUrl = url.trim()
    if (!trimmedUrl) return

    setLoading(true)
    setResult(null)
    setError('')

    try {
      const response = await checkURL(trimmedUrl)
      setResult(response)
    } catch (err) {
      setError(err.message || 'URL analysis failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto w-full max-w-5xl space-y-8">
      <div>
        <div className="mb-3 flex items-center gap-3">
          <div className="rounded-xl bg-indigo-500/15 p-3">
            <Globe className="text-indigo-400" size={26} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white md:text-3xl">
              URL Security Scanner
            </h1>
            <p className="text-sm text-slate-400">
              Analyze suspicious websites and identify potential phishing links.
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-white/10 bg-[#0c1224] p-6 md:p-8">
        <div className="mb-5 flex items-center gap-2">
          <Lock size={18} className="text-cyan-400" />
          <h2 className="font-semibold text-white">Website Analysis</h2>
        </div>

        <label className="mb-2 block text-sm text-slate-300">
          Enter website URL
        </label>

        <input
          type="text"
          value={url}
          onChange={(event) => {
            setUrl(event.target.value)
            setResult(null)
            setError('')
          }}
          onKeyDown={(event) => {
            if (event.key === 'Enter') handleScan()
          }}
          placeholder="https://example.com"
          className="w-full rounded-xl border border-white/10 bg-[#080d1b] p-4 text-white outline-none placeholder:text-slate-500 focus:border-indigo-500"
        />

        <button
          onClick={handleScan}
          disabled={!url.trim() || loading}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
        >
          <ScanSearch size={18} />
          {loading ? 'Analyzing URL...' : 'Analyze Website'}
        </button>

        <p className="mt-4 text-xs text-slate-500">
          Do not open suspicious links just to test them. Paste the URL here instead.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-white/10 bg-[#0c1224] p-5">
          <Globe className="mb-3 text-indigo-400" size={22} />
          <h3 className="font-semibold text-white">Domain Analysis</h3>
          <p className="mt-2 text-sm text-slate-400">
            Planned: domain age, reputation and suspicious domain patterns.
          </p>
        </div>

        <div className="rounded-xl border border-white/10 bg-[#0c1224] p-5">
          <ExternalLink className="mb-3 text-cyan-400" size={22} />
          <h3 className="font-semibold text-white">Redirect Tracking</h3>
          <p className="mt-2 text-sm text-slate-400">
            Planned: inspect website redirects and destination URLs.
          </p>
        </div>

        <div className="rounded-xl border border-white/10 bg-[#0c1224] p-5">
          <Lock className="mb-3 text-violet-400" size={22} />
          <h3 className="font-semibold text-white">Lookalike Detection</h3>
          <p className="mt-2 text-sm text-slate-400">
            Planned: identify domains that imitate trusted brands.
          </p>
        </div>
      </div>

      {loading && (
        <div className="rounded-xl border border-indigo-500/20 bg-indigo-500/5 p-5 text-center text-indigo-300">
          Inspecting URL through CYBERSHIELD-X backend...
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-5 text-red-300">
          {error}
        </div>
      )}

      {result && (
        <ResultCard result={result} scannedInput={url.trim()} />
      )}

      <VoiceAssistant
        result={result}
        error={error}
        moduleName="URL security"
      />
    </div>
  )
}
