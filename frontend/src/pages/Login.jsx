
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ShieldCheck, Mail, Lock, Eye, EyeOff } from 'lucide-react'

export default function Login() {
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  function handleLogin(e) {
    e.preventDefault()
    setError('')

    if (!email || !password) {
      setError('Please enter your email and password.')
      return
    }

    localStorage.setItem('cybershield_demo_auth', 'true')
navigate('/home')
  }

  return (
    <div className="min-h-screen bg-[#070b16] flex items-center justify-center px-5 py-10">
      <div className="w-full max-w-md">

        <Link to="/" className="mb-8 flex items-center justify-center gap-3">
          <div className="rounded-xl bg-cyan-500/15 p-3">
            <ShieldCheck size={30} className="text-cyan-400" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-white">
              CYBERSHIELD-X
            </h1>
            <p className="text-xs tracking-widest text-cyan-400">
              DETECT. ANALYZE. PROTECT.
            </p>
          </div>
        </Link>

        <div className="rounded-3xl border border-white/10 bg-[#111827] p-7 md:p-9 shadow-2xl">
          <div className="mb-7 text-center">
            <h2 className="text-3xl font-bold text-white">Welcome Back</h2>
            <p className="mt-2 text-sm text-slate-400">
              Sign in to your CYBERSHIELD-X account
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="mb-2 block text-sm text-slate-300">
                Email Address
              </label>
              <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#090d18] px-4">
                <Mail size={18} className="text-cyan-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full bg-transparent py-3.5 text-sm text-white outline-none"
                  required
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm text-slate-300">
                Password
              </label>
              <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#090d18] px-4">
                <Lock size={18} className="text-cyan-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full bg-transparent py-3.5 text-sm text-white outline-none"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-slate-400 hover:text-white"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs">
              <label className="flex items-center gap-2 text-slate-400">
                <input type="checkbox" className="accent-cyan-400" />
                Remember me
              </label>
              <span className="text-slate-500">
                Forgot password?
              </span>
            </div>

            {error && (
              <p className="rounded-lg border border-amber-500/20 bg-amber-500/10 p-3 text-xs text-amber-300">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="w-full rounded-xl bg-cyan-500 py-3.5 font-bold text-slate-950 transition hover:bg-cyan-400"
            >
              Sign In
            </button>
          </form>

          <p className="mt-7 text-center text-sm text-slate-400">
            Don't have an account?{' '}
            <Link to="/signup" className="font-semibold text-cyan-400 hover:text-cyan-300">
              Create Account
            </Link>
          </p>
        </div>

        <button
          onClick={() => navigate('/')}
          className="mt-6 w-full text-center text-xs text-slate-500 hover:text-cyan-400"
        >
          ← Back to Home
        </button>
      </div>
    </div>
  )
}
