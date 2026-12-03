
import { Outlet } from 'react-router-dom'
import { Bell, ShieldCheck } from 'lucide-react'
import Sidebar from './Sidebar'

export default function AppLayout() {
  return (
    <div className="min-h-screen bg-[#090d18] text-slate-200 lg:flex">

      <Sidebar />

      <main className="flex-1 min-w-0">

        <header className="h-16 px-5 md:px-8 border-b border-white/10 flex items-center justify-between bg-[#0d1322]/70">
          <div className="flex items-center gap-2 text-sm text-slate-400">
            <ShieldCheck size={17} className="text-indigo-400" />
            Security Intelligence Platform
          </div>

          <div className="flex items-center gap-4">
            <span className="hidden sm:block text-xs text-slate-500">
              QUANTUM QUEST 2.0
            </span>

            <div className="w-9 h-9 rounded-full bg-white/5 flex items-center justify-center border border-white/10">
              <Bell size={17} className="text-slate-400" />
            </div>
          </div>
        </header>

        <div className="p-5 md:p-8 max-w-[1500px] mx-auto">
          <Outlet />
        </div>

      </main>
    </div>
  )
}
