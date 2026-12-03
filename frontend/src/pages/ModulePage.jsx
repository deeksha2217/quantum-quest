
import { useLocation } from 'react-router-dom'
import { ShieldCheck, Construction } from 'lucide-react'

const pages = {
  '/dashboard': {
    title: 'Security Dashboard',
    description: 'Monitor fraud detection activity and security trends.',
  },
  '/url': {
    title: 'URL Phishing Checker',
    description: 'Analyze suspicious URLs, redirects and lookalike domains.',
  },
  '/message': {
    title: 'Scam Message Checker',
    description: 'Identify fraudulent SMS and suspicious messages.',
  },
  '/upi': {
    title: 'UPI ID Checker',
    description: 'Inspect UPI identifiers and suspicious payment handles.',
  },
  '/payment': {
    title: 'Payment Fraud Detection',
    description: 'Evaluate transactions for potentially fraudulent behaviour.',
  },
  '/metrics': {
    title: 'Model Performance',
    description: 'Review detection quality and model evaluation metrics.',
  },
}

export default function ModulePage() {
  const location = useLocation()
  const page = pages[location.pathname]

  return (
    <div className="space-y-8">

      <div>
        <div className="flex items-center gap-2 text-indigo-400 mb-3">
          <ShieldCheck size={18} />
          <span className="text-xs font-bold tracking-widest">
            CYBERSHIELD-X / INTELLIGENCE
          </span>
        </div>

        <h2 className="text-3xl font-bold text-white">
          {page?.title || 'Module'}
        </h2>

        <p className="text-slate-400 mt-2">
          {page?.description}
        </p>
      </div>

      <div className="rounded-2xl border border-white/10 bg-[#111827] p-10 text-center">
        <Construction
          size={35}
          className="text-indigo-400 mx-auto mb-5"
        />

        <h3 className="text-xl font-semibold text-white">
          Workspace initialized
        </h3>

        <p className="text-sm text-slate-400 mt-3 max-w-md mx-auto">
          This module is ready for development.
          Detection functionality and visualizations will be
          implemented in upcoming steps.
        </p>
      </div>

    </div>
  )
}
