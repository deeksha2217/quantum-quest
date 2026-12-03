
import {
  ShieldCheck,
  AlertTriangle,
  ShieldAlert,
  Activity,
  ArrowDown,
  ExternalLink,
  Info,
  Blocks,
  CheckCircle2,
  XCircle,
} from 'lucide-react'

import FeedbackPanel from './FeedbackPanel'

const verdictStyles = {
  safe: {
    label: 'SAFE',
    color: 'text-emerald-400',
    background: 'bg-emerald-500/10',
    border: 'border-emerald-500/30',
    icon: ShieldCheck,
  },
  genuine: {
    label: 'GENUINE',
    color: 'text-emerald-400',
    background: 'bg-emerald-500/10',
    border: 'border-emerald-500/30',
    icon: ShieldCheck,
  },
  warning: {
    label: 'WARNING',
    color: 'text-orange-400',
    background: 'bg-orange-500/10',
    border: 'border-orange-500/30',
    icon: AlertTriangle,
  },
  suspicious: {
    label: 'SUSPICIOUS',
    color: 'text-amber-400',
    background: 'bg-amber-500/10',
    border: 'border-amber-500/30',
    icon: AlertTriangle,
  },
  fraud: {
    label: 'FRAUD',
    color: 'text-red-400',
    background: 'bg-red-500/10',
    border: 'border-red-500/30',
    icon: ShieldAlert,
  },
}

function RiskGauge({ score, color }) {
  const radius = 48
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (score / 100) * circumference

  return (
    <div className="relative w-36 h-36 mx-auto">
      <svg viewBox="0 0 120 120" className="-rotate-90 w-full h-full">
        <circle
          cx="60"
          cy="60"
          r={radius}
          stroke="currentColor"
          strokeWidth="9"
          fill="none"
          className="text-white/10"
        />

        <circle
          cx="60"
          cy="60"
          r={radius}
          stroke="currentColor"
          strokeWidth="9"
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className={color}
          style={{ transition: 'stroke-dashoffset 1s ease' }}
        />
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-4xl font-extrabold text-white tabular-nums">
          {score}
        </span>
        <span className="text-[10px] tracking-widest text-slate-400">
          RISK / 100
        </span>
      </div>
    </div>
  )
}

function BlockchainPanel({ blockchain }) {
  if (!blockchain) return null

  const recorded = blockchain.recorded === true

  return (
    <div className="mx-5 md:mx-7 mb-7 rounded-2xl border border-indigo-500/30 bg-indigo-500/5 overflow-hidden">
      <div className="flex items-center justify-between gap-3 p-5 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-indigo-500/15 p-3">
            <Blocks size={23} className="text-indigo-400" />
          </div>

          <div>
            <h4 className="font-bold text-white">
              Blockchain Verification
            </h4>
            <p className="text-xs text-slate-400 mt-1">
              Ethereum smart contract record
            </p>
          </div>
        </div>

        {recorded ? (
          <span className="flex items-center gap-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 text-xs font-semibold text-emerald-400">
            <CheckCircle2 size={14} />
            Recorded
          </span>
        ) : (
          <span className="flex items-center gap-1.5 rounded-full bg-red-500/10 border border-red-500/20 px-3 py-1.5 text-xs font-semibold text-red-400">
            <XCircle size={14} />
            Not recorded
          </span>
        )}
      </div>

      <div className="p-5">
        {recorded ? (
          <>
            <div className="grid grid-cols-2 gap-3 mb-4">
              <div className="rounded-xl bg-[#090d18] p-4">
                <p className="text-xs text-slate-500 mb-2">
                  BLOCK NUMBER
                </p>
                <p className="text-xl font-bold text-indigo-300 tabular-nums">
                  {blockchain.block_number ?? 'N/A'}
                </p>
              </div>

              <div className="rounded-xl bg-[#090d18] p-4">
                <p className="text-xs text-slate-500 mb-2">
                  BLOCKCHAIN SCAN ID
                </p>
                <p className="text-xl font-bold text-indigo-300 tabular-nums">
                  {blockchain.blockchain_scan_id ?? 'N/A'}
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <div className="rounded-xl bg-[#090d18] p-4">
                <p className="text-xs text-slate-500 mb-2">
                  TRANSACTION HASH
                </p>
                <p className="text-xs text-slate-300 break-all font-mono">
                  {blockchain.transaction_hash || 'Not available'}
                </p>
              </div>

              <div className="rounded-xl bg-[#090d18] p-4">
                <p className="text-xs text-slate-500 mb-2">
                  INPUT HASH (KECCAK-256)
                </p>
                <p className="text-xs text-slate-300 break-all font-mono">
                  {blockchain.input_hash || 'Not available'}
                </p>
              </div>
            </div>

            <p className="mt-4 text-xs text-emerald-400 flex items-center gap-2">
              <ShieldCheck size={15} />
              Scan metadata successfully recorded on the local Ethereum network.
            </p>
          </>
        ) : (
          <div className="rounded-xl bg-[#090d18] p-4">
            <p className="text-sm text-red-300">
              The scan was analyzed, but its blockchain transaction could not be recorded.
            </p>
            {blockchain.error && (
              <p className="mt-2 text-xs text-slate-400 break-all">
                Error: {blockchain.error}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default function ResultCard({ result, scannedInput }) {
  if (!result) return null

  const verdict = verdictStyles[result.verdict?.toLowerCase()]

  if (!verdict) return null

  const VerdictIcon = verdict.icon
  const score = Math.max(0, Math.min(100, Number(result.risk_score) || 0))
  const details = result.details || {}
  const redirectChain = details.redirect_chain || []

  return (
    <section
      aria-live="polite"
      className="mt-8 rounded-3xl border border-white/10 bg-[#111827] overflow-hidden"
    >
      <div className="p-5 md:p-7 border-b border-white/10 flex flex-wrap justify-between gap-4 items-center">
        <div>
          <p className="text-xs tracking-[2px] text-slate-500 font-bold">
            ANALYSIS REPORT
          </p>
          <h3 className="text-xl font-bold text-white mt-2">
            Scan result
          </h3>
        </div>

        {details.is_mock && (
          <span className="text-[10px] tracking-wider font-bold text-amber-300 bg-amber-500/10 border border-amber-500/20 px-3 py-2 rounded-full">
            SIMULATED DEMO RESULT
          </span>
        )}
      </div>

      <div className="grid md:grid-cols-[220px_1fr] gap-6 p-5 md:p-7">
        <div className="flex flex-col items-center justify-center">
          <RiskGauge score={score} color={verdict.color} />

          <p className="text-xs text-slate-500 mt-3">
            Risk assessment score
          </p>
        </div>

        <div className="space-y-4">
          <div
            className={`flex items-center gap-3 p-4 rounded-2xl border ${verdict.background} ${verdict.border}`}
          >
            <VerdictIcon size={30} className={verdict.color} />

            <div>
              <p className={`text-lg font-extrabold ${verdict.color}`}>
                {verdict.label}
              </p>
              <p className="text-xs text-slate-400">
                {details.summary || 'Analysis completed.'}
              </p>
            </div>
          </div>

          {scannedInput && (
            <div className="rounded-xl bg-[#090d18] p-4 border border-white/5">
              <p className="text-[10px] text-slate-500 tracking-widest mb-2">
                ANALYZED INPUT
              </p>
              <p className="text-sm text-slate-300 break-all">
                {scannedInput}
              </p>
            </div>
          )}

          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Activity size={15} className="text-indigo-400" />
            {result.reasons?.length || 0} analysis reasons identified
          </div>
        </div>
      </div>

      <div className="px-5 md:px-7 pb-7">
        <h4 className="font-bold text-white mb-4">
          Why was this verdict given?
        </h4>

        {result.reasons?.length > 0 ? (
          <div className="space-y-3">
            {result.reasons.map((reason, index) => {
              const impact = Number.parseInt(reason.impact, 10) || 0
              const positive = impact >= 0

              return (
                <div
                  key={`${reason.text}-${index}`}
                  className="flex items-start gap-3 rounded-xl bg-[#090d18] p-4 border border-white/5"
                >
                  <div
                    className={`mt-0.5 text-xs font-bold ${
                      positive ? 'text-red-400' : 'text-emerald-400'
                    }`}
                  >
                    {positive ? '+' : ''}{impact}
                  </div>

                  <p className="text-sm text-slate-300 leading-6 flex-1">
                    {reason.text}
                  </p>
                </div>
              )
            })}
          </div>
        ) : (
          <p className="text-sm text-slate-500">
            No explanation reasons were supplied.
          </p>
        )}
      </div>

      {redirectChain.length > 0 && (
        <div className="px-5 md:px-7 pb-7">
          <h4 className="font-bold text-white mb-4">
            Redirect hop chain
          </h4>

          <div className="space-y-2">
            {redirectChain.map((hop, index) => (
              <div key={`${hop}-${index}`}>
                <div className="flex items-center gap-3 p-3 rounded-xl bg-[#090d18] border border-white/5">
                  <span className="text-xs text-indigo-400 font-bold">
                    {index + 1}
                  </span>

                  <span className="text-xs text-slate-300 break-all flex-1">
                    {hop}
                  </span>

                  <ExternalLink
                    size={14}
                    className="text-slate-500 shrink-0"
                  />
                </div>

                {index !== redirectChain.length - 1 && (
                  <div className="flex justify-center py-1">
                    <ArrowDown size={15} className="text-slate-600" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="mx-5 md:mx-7 mb-6 p-3 rounded-xl bg-white/5 flex items-start gap-2">
        <Info size={16} className="text-indigo-400 shrink-0 mt-0.5" />
        <p className="text-xs text-slate-400 leading-5">
          {details.is_mock
            ? 'This is simulated demonstration data. It is not a real security assessment.'
            : 'Automated assessments can be incorrect. Verify suspicious activity independently.'}
        </p>
      </div>

      <BlockchainPanel blockchain={result.blockchain} />

      <div className="px-5 md:px-7 pb-7">
        <FeedbackPanel
          scannedInput={scannedInput}
          verdict={result.verdict}
        />
      </div>
    </section>
  )
}
