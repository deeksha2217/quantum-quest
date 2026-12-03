
import { useState } from 'react'
import {
  CreditCard,
  IndianRupee,
  Clock,
  UserRound,
  ShieldCheck,
  ScanSearch,
  AlertTriangle,
} from 'lucide-react'

import ResultCard from '../components/ResultCard'
import VoiceAssistant from '../components/VoiceAssistant'
import { checkPayment } from '../api'

export default function PaymentChecker() {
  const [payee, setPayee] = useState('')
  const [amount, setAmount] = useState('')

  const [time, setTime] = useState(() => {
    const now = new Date()
    const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000)
    return local.toISOString().slice(0, 16)
  })

  const [isNewPayee, setIsNewPayee] = useState(false)
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleScan() {
    if (!payee.trim() || !amount || !time) {
      setResult(null)
      setError('Please complete all required fields.')
      return
    }

    if (Number(amount) <= 0 || !Number.isFinite(Number(amount))) {
      setResult(null)
      setError('Enter a valid transaction amount greater than zero.')
      return
    }

    setError('')
    setResult(null)
    setLoading(true)

    try {
      const response = await checkPayment({
        payee: payee.trim(),
        amount: Number(amount),
        time: new Date(time).toISOString(),
        is_new_payee: isNewPayee,
      })

      setResult(response)
    } catch (err) {
      setError(
        err.message || 'Transaction analysis failed. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto w-full max-w-5xl space-y-8">
      <header className="flex items-center gap-3">
        <div className="rounded-xl bg-indigo-500/15 p-3">
          <CreditCard className="text-indigo-400" size={27} />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white md:text-3xl">
            Payment Fraud Detection
          </h1>
          <p className="text-sm text-slate-400">
            Analyze transaction details for potential fraud indicators.
          </p>
        </div>
      </header>

      <section className="rounded-2xl border border-white/10 bg-[#0c1224] p-6 md:p-8">
        <h2 className="mb-6 font-semibold text-white">
          Transaction Details
        </h2>

        <div className="space-y-5">
          <div>
            <label className="mb-2 flex items-center gap-2 text-sm text-slate-300">
              <UserRound size={16} /> Payee Name
            </label>
            <input
              value={payee}
              onChange={(e) => {
                setPayee(e.target.value)
                setResult(null)
                setError('')
              }}
              placeholder="Enter recipient or merchant name"
              className="w-full rounded-xl border border-white/10 bg-[#080d1b] p-4 text-white outline-none placeholder:text-slate-500 focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="mb-2 flex items-center gap-2 text-sm text-slate-300">
              <IndianRupee size={16} /> Transaction Amount (INR)
            </label>
            <input
              type="number"
              min="0.01"
              step="0.01"
              value={amount}
              onChange={(e) => {
                setAmount(e.target.value)
                setResult(null)
                setError('')
              }}
              placeholder="Enter amount"
              className="w-full rounded-xl border border-white/10 bg-[#080d1b] p-4 text-white outline-none placeholder:text-slate-500 focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="mb-2 flex items-center gap-2 text-sm text-slate-300">
              <Clock size={16} /> Transaction Date and Time
            </label>
            <input
              type="datetime-local"
              value={time}
              onChange={(e) => {
                setTime(e.target.value)
                setResult(null)
                setError('')
              }}
              className="w-full rounded-xl border border-white/10 bg-[#080d1b] p-4 text-white outline-none focus:border-indigo-500"
            />
          </div>

          <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-4">
            <input
              type="checkbox"
              checked={isNewPayee}
              onChange={(e) => {
                setIsNewPayee(e.target.checked)
                setResult(null)
                setError('')
              }}
              className="h-4 w-4 accent-indigo-500"
            />
            <span className="text-sm text-slate-300">
              This is a new payee / recipient
            </span>
          </label>
        </div>

        {error && (
          <p className="mt-4 text-sm text-red-400">{error}</p>
        )}

        <button
          onClick={handleScan}
          disabled={loading}
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
        >
          <ScanSearch size={18} />
          {loading ? 'Analyzing Transaction...' : 'Analyze Transaction'}
        </button>
      </section>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-white/10 bg-[#0c1224] p-5">
          <ShieldCheck className="mb-3 text-cyan-400" size={22} />
          <h3 className="font-semibold text-white">
            Transaction Behaviour
          </h3>
          <p className="mt-2 text-sm text-slate-400">
            Identify unusual payment amounts and recipient patterns.
          </p>
        </div>

        <div className="rounded-xl border border-white/10 bg-[#0c1224] p-5">
          <AlertTriangle className="mb-3 text-amber-400" size={22} />
          <h3 className="font-semibold text-white">
            Anomaly Detection
          </h3>
          <p className="mt-2 text-sm text-slate-400">
            Evaluate transaction risk using backend detection rules.
          </p>
        </div>
      </div>

      {loading && (
        <div className="rounded-xl border border-indigo-500/20 bg-indigo-500/5 p-5 text-center text-indigo-300">
          Analyzing transaction through CYBERSHIELD-X backend...
        </div>
      )}

      {result && (
        <ResultCard
          result={result}
          scannedInput={`${payee.trim()} | ₹${amount} | ${time}`}
        />
      )}

      <VoiceAssistant
        result={result}
        error={error}
        moduleName="Payment security"
      />
    </div>
  )
}
