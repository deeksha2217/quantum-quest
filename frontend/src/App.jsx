
import { useState } from 'react'
import {
  Routes,
  Route,
  Navigate,
  useNavigate,
} from 'react-router-dom'

import AppLayout from './components/AppLayout'
import Home from './pages/Home'
import Dashboard from './pages/Dashboard'
import URLChecker from './pages/URLChecker'
import MessageAnalyzer from './pages/MessageAnalyzer'
import UPIChecker from './pages/UPIChecker'
import QRScanner from './pages/QRScanner'
import PaymentChecker from './pages/PaymentChecker'
import Metrics from './pages/Metrics'
import History from './pages/History'
import Login from './pages/Login'
import Signup from './pages/Signup'

function Welcome() {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-[#070b16] flex items-center justify-center px-5">
      <div className="w-full max-w-md text-center">
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-cyan-500/10">
          <span className="text-5xl">🛡️</span>
        </div>

        <h1 className="text-3xl font-extrabold text-white">
          CYBERSHIELD-X
        </h1>

        <p className="mt-3 text-sm tracking-widest text-cyan-400">
          DETECT. ANALYZE. PROTECT.
        </p>

        <p className="mt-8 text-lg font-semibold text-white">
          Welcome!
        </p>

        <p className="mt-2 text-sm text-slate-400">
          Sign in or create an account to continue.
        </p>

        <div className="mt-8 space-y-4">
          <button
            onClick={() => navigate('/login')}
            className="w-full rounded-xl bg-cyan-500 py-4 font-bold text-slate-950 hover:bg-cyan-400"
          >
            Login
          </button>

          <button
            onClick={() => navigate('/signup')}
            className="w-full rounded-xl border border-cyan-500/50 py-4 font-bold text-cyan-400 hover:bg-cyan-500/10"
          >
            Create Account
          </button>
        </div>
      </div>
    </div>
  )
}

function ProtectedLayout() {
  const [authenticated, setAuthenticated] = useState(
    () => localStorage.getItem('cybershield_demo_auth') === 'true'
  )

  if (!authenticated) {
    return <Navigate to="/" replace />
  }

  return <AppLayout />
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Welcome />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />

      <Route element={<ProtectedLayout />}>
        <Route path="/home" element={<Home />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/url" element={<URLChecker />} />
        <Route path="/message" element={<MessageAnalyzer />} />
        <Route path="/upi" element={<UPIChecker />} />
        <Route path="/qr" element={<QRScanner />} />
        <Route path="/payment" element={<PaymentChecker />} />
        <Route path="/metrics" element={<Metrics />} />
        <Route path="/history" element={<History />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
