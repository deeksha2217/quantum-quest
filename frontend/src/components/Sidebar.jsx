
import { NavLink } from 'react-router-dom'
import {
  ShieldCheck,
  House,
  LayoutDashboard,
  Link,
  MessageSquareText,
  Wallet,
  CreditCard,
  Activity,
  QrCode,
  History,
} from 'lucide-react'

const sections = [
  {
    title: 'WORKSPACE',
    items: [
      { name: 'Home', path: '/', icon: House },
      { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    ],
  },
  {
    title: 'DETECTION',
    items: [
      { name: 'URL Checker', path: '/url', icon: Link },
      { name: 'Message Checker', path: '/message', icon: MessageSquareText },
      { name: 'UPI Checker', path: '/upi', icon: Wallet },
      { name: 'QR Payment Scanner', path: '/qr', icon: QrCode },
      { name: 'Payment Fraud', path: '/payment', icon: CreditCard },
    ],
  },
  {
    title: 'INTELLIGENCE',
    items: [
      { name: 'Model Metrics', path: '/metrics', icon: Activity },
      { name: 'Scan History', path: '/history', icon: History },
    ],
  },
]

export default function Sidebar() {
  return (
    <aside className="w-full lg:w-64 lg:min-h-screen bg-[#0d1322] border-b lg:border-b-0 lg:border-r border-white/10 flex flex-col shrink-0">

      <div className="px-5 py-6 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-indigo-500/15">
            <ShieldCheck size={25} className="text-indigo-400" />
          </div>

          <div>
            <h1 className="text-lg font-extrabold tracking-tight text-white">
              CYBERSHIELD<span className="text-indigo-400">-X</span>
            </h1>
            <p className="text-[9px] tracking-[2px] text-slate-500">
              DIGITAL SECURITY
            </p>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-4 py-5 space-y-7">
        {sections.map((section) => (
          <div key={section.title}>
            <p className="text-[10px] font-bold tracking-[2px] text-slate-500 mb-3 px-3">
              {section.title}
            </p>

            <div className="space-y-1">
              {section.items.map((item) => {
                const Icon = item.icon

                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    end={item.path === '/'}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-3 py-3 rounded-xl text-sm transition-all ${
                        isActive
                          ? 'bg-indigo-500/15 text-indigo-300 border border-indigo-500/20'
                          : 'text-slate-400 hover:bg-white/5 hover:text-white'
                      }`
                    }
                  >
                    <Icon size={18} />
                    {item.name}
                  </NavLink>
                )
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="p-4 border-t border-white/10">
        <div className="bg-indigo-500/10 border border-indigo-500/20 rounded-xl p-3">
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            <p className="text-xs font-semibold text-white">
              Demo environment
            </p>
          </div>
          <p className="text-[11px] text-slate-400">
            AI security workspace
          </p>
        </div>
      </div>

    </aside>
  )
}
