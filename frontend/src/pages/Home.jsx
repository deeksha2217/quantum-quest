
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ShieldCheck,
  ArrowRight,
  ScanSearch,
} from 'lucide-react'

import Shield3D from '../components/Shield3D'
import ScanAnything from '../components/ScanAnything'

const features = [
  ['01', 'URL Detection', 'Identify phishing websites and suspicious redirects.'],
  ['02', 'Message Analysis', 'Detect fraudulent SMS and scam messages.'],
  ['03', 'UPI Verification', 'Inspect suspicious UPI identifiers and handles.'],
  ['04', 'Payment Security', 'Analyze transactions for potential fraud.'],
]

export default function Home() {
  const navigate = useNavigate()

  return (
    <div className="space-y-12">

      {/* Hero Section */}
      <section className="grid md:grid-cols-2 items-center gap-8 py-6">

        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7 }}
        >
          <p className="text-indigo-400 text-xs tracking-[3px] font-bold mb-6">
            NEXT-GENERATION DIGITAL PROTECTION
          </p>

          <h2 className="text-5xl md:text-6xl font-extrabold leading-tight text-white">
            Trust less.
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-400">
              Verify more.
            </span>
          </h2>

          <p className="text-slate-400 leading-8 mt-6 max-w-lg">
            Your intelligent defence against phishing attacks,
            fraudulent messages, suspicious UPI identifiers
            and digital payment threats.
          </p>

          <button
            onClick={() => navigate('/qr')}
            className="inline-flex items-center gap-3 mt-8 px-6 py-4 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white font-semibold transition"
          >
            <ScanSearch size={19} />
            Start scanning
            <ArrowRight size={17} />
          </button>

          <div className="flex items-center gap-2 mt-8 text-xs text-slate-500">
            <ShieldCheck size={16} className="text-emerald-400" />
            Explainable AI-assisted fraud detection
          </div>
        </motion.div>

        {/* 3D Shield */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1 }}
          className="relative"
        >
          <div className="absolute inset-10 bg-indigo-600/20 blur-[90px] rounded-full" />
          <div className="relative">
            <Shield3D />
          </div>
        </motion.div>

      </section>

      {/* Universal Scanner */}
      <section>
        <ScanAnything />
      </section>

      {/* Features */}
      <section>
        <h3 className="text-2xl font-bold text-white">
          Four layers of protection
        </h3>

        <p className="text-sm text-slate-400 mt-2 mb-6">
          A unified approach to digital fraud detection.
        </p>

        <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {features.map(([number, title, description]) => (
            <div
              key={number}
              className="p-5 rounded-2xl bg-[#111827] border border-white/10 hover:border-indigo-500/40 transition"
            >
              <p className="text-indigo-400 text-sm font-bold">
                {number}
              </p>

              <h4 className="text-lg font-bold mt-4 text-white">
                {title}
              </h4>

              <p className="text-sm text-slate-400 leading-6 mt-3">
                {description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 pt-6 text-center">
        <p className="text-xs text-slate-500">
          CYBERSHIELD-X · DETECT · ANALYZE · PROTECT
        </p>
      </footer>

    </div>
  )
}
