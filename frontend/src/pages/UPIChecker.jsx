
import { useState } from 'react'
import {
  Wallet,
  ScanSearch,
  ShieldCheck,
  AlertTriangle,
  Info,
} from 'lucide-react'

import ResultCard from '../components/ResultCard'
import VoiceAssistant from '../components/VoiceAssistant'
import { checkUPI } from '../api'

export default function UPIChecker() {
  const [upiId, setUpiId] = useState('')
  const [payeeName, setPayeeName] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleScan() {
    const id = upiId.trim()

    if (!id) {
      setResult(null)
      setError('Please enter a UPI ID.')
      return
    }

    if (!/^[\w.-]+@[\w.-]+$/.test(id)) {
      setResult(null)
      setError('Enter a UPI ID in a format such as name@bank.')
      return
    }

    setError('')
    setResult(null)
    setLoading(true)

    try {
      const response = await checkUPI(id)
      setResult(response)
    } catch (err) {
      setError(
        err.message || 'UPI analysis failed. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto w-full max-w-5xl space-y-8">
      <header className="flex items-center gap-3">
        <div className="rounded-xl bg-indigo-500/15 p-3">
          <Wallet className="text-indigo-400" size={27} />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white md:text-3xl">
            UPI Fraud Checker
          </h1>
          <p className="text-sm text-slate-400">
            Inspect suspicious UPI IDs before making a payment.
          </p>
        </div>
      </header>

      <section className="rounded-2xl border border-white/10 bg-[#0c1224] p-6 md:p-8">
        <div className="mb-5 flex items-center gap-2">
          <ShieldCheck className="text-cyan-400" size={20} />
          <h2 className="font-semibold text-white">
            UPI Identity Inspection
          </h2>
        </div>

        <label className="mb-2 block text-sm text-slate-300">
          Enter UPI ID
        </label>

        <input
          type="text"
          value={upiId}
          onChange={(event) => {
            setUpiId(event.target.value)
            setResult(null)
            setError('')
          }}
          placeholder="example@okaxis"
          className="w-full rounded-xl border border-white/10 bg-[#080d1b] p-4 text-white outline-none placeholder:text-slate-500 focus:border-indigo-500"
        />

        <label className="mb-2 mt-5 block text-sm text-slate-300">
          Payee name (optional)
        </label>

        <input
          type="text"
          value={payeeName}
          onChange={(event) => setPayeeName(event.target.value)}
          placeholder="Enter the displayed merchant or recipient name"
          className="w-full rounded-xl border border-white/10 bg-[#080d1b] p-4 text-white outline-none placeholder:text-slate-500 focus:border-indigo-500"
        />

        <p className="mt-2 text-xs text-slate-500">
          Payee name is displayed for reference; it is not verified by this API.
        </p>

        {error && (
          <p className="mt-3 text-sm text-red-400">{error}</p>
        )}

        <button
          onClick={handleScan}
          disabled={!upiId.trim() || loading}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
        >
          <ScanSearch size={18} />
          {loading ? 'Analyzing UPI ID...' : 'Check UPI ID'}
        </button>

        <div className="mt-5 flex items-start gap-2 rounded-lg border border-cyan-500/20 bg-cyan-500/5 p-3">
          <Info size={17} className="mt-0.5 shrink-0 text-cyan-400" />
          <p className="text-xs leading-5 text-slate-400">
            A correctly formatted UPI ID does not prove that the account
            belongs to the person or merchant you expect.
          </p>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-white/10 bg-[#0c1224] p-5">
          <ShieldCheck className="mb-3 text-cyan-400" size={22} />
          <h3 className="font-semibold text-white">
            Format Validation
          </h3>
          <p className="mt-2 text-sm text-slate-400">
            Check the basic structure of the supplied UPI ID.
          </p>
        </div>

        <div className="rounded-xl border border-white/10 bg-[#0c1224] p-5">
          <AlertTriangle className="mb-3 text-amber-400" size={22} />
          <h3 className="font-semibold text-white">
            Fraud Intelligence
          </h3>
          <p className="mt-2 text-sm text-slate-400">
            Backend-based risk indicators and suspicious recipient analysis.
          </p>
        </div>
      </section>

      {loading && (
        <div className="rounded-xl border border-indigo-500/20 bg-indigo-500/5 p-5 text-center text-indigo-300">
          Inspecting UPI details through CYBERSHIELD-X backend...
        </div>
      )}

      {result && (
        <ResultCard
          result={result}
          scannedInput={`${upiId.trim()}${payeeName.trim() ? ` — ${payeeName.trim()}` : ''}`}
        />
      )}

      <VoiceAssistant
        result={result}
        error={error}
        moduleName="UPI security"
      />
    </div>
  )
}
