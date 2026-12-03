
import { useEffect, useState } from 'react'
import {
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  ScanSearch,
  Activity,
  Clock,
  ArrowUpRight,
  Blocks,
  Link2,
} from 'lucide-react'

import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts'

import {
  getStats,
  getHistory,
  getMetrics,
  getBlockchainStatus,
  getBlockchainScan,
} from '../api'

const verdictColors = [
  '#34d399',
  '#fbbf24',
  '#f87171',
  '#94a3b8',
]

function StatCard({ item }) {
  const Icon = item.icon

  return (
    <div className="rounded-2xl border border-white/10 bg-[#111827] p-5">
      <div className="flex items-center justify-between">
        <div className={`rounded-xl p-3 ${item.bg}`}>
          <Icon size={22} className={item.color} />
        </div>
        <ArrowUpRight size={17} className="text-slate-600" />
      </div>

      <p className="mt-5 text-3xl font-bold text-white">
        {Number(item.value || 0).toLocaleString()}
      </p>

      <p className="mt-1 text-sm text-slate-400">
        {item.title}
      </p>
    </div>
  )
}

function VerdictBadge({ verdict }) {
  const styles = {
    Fraud: 'bg-red-500/10 text-red-400 border-red-500/20',
    Suspicious: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    Warning: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    Genuine: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    Safe: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  }

  return (
    <span className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${styles[verdict] || 'bg-slate-500/10 text-slate-300 border-slate-500/20'}`}>
      {verdict}
    </span>
  )
}

function formatVerdict(value) {
  const normalized = String(value || '').toLowerCase()

  if (normalized === 'safe' || normalized === 'genuine') return 'Genuine'
  if (normalized === 'warning') return 'Warning'
  if (normalized === 'suspicious') return 'Suspicious'
  if (normalized === 'fraud' || normalized === 'high_risk') return 'Fraud'

  return value || 'Unknown'
}

function formatTime(value) {
  if (!value) return 'N/A'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return String(value)

  return date.toLocaleString()
}

function formatBlockchainTime(timestamp) {
  if (!timestamp) return 'N/A'

  return new Date(Number(timestamp) * 1000).toLocaleString()
}

function BlockchainPanel({ status, scan, error }) {
  if (error) {
    return (
      <section className="rounded-2xl border border-red-500/20 bg-[#111827] p-5">
        <div className="flex items-center gap-3">
          <Blocks className="text-red-400" size={24} />
          <div>
            <h2 className="font-bold text-white">
              Blockchain Intelligence
            </h2>
            <p className="mt-1 text-xs text-red-400">
              Unable to retrieve blockchain information
            </p>
          </div>
        </div>
        <p className="mt-3 text-sm text-slate-400">{error}</p>
      </section>
    )
  }

  if (!status) {
    return (
      <section className="rounded-2xl border border-white/10 bg-[#111827] p-5">
        <p className="text-sm text-slate-400">
          Loading blockchain information...
        </p>
      </section>
    )
  }

  return (
    <section className="overflow-hidden rounded-2xl border border-indigo-500/20 bg-[#111827]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 p-5">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-indigo-500/10 p-3">
            <Blocks className="text-indigo-400" size={25} />
          </div>

          <div>
            <h2 className="font-bold text-white">
              Blockchain Intelligence
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Ethereum smart contract monitoring
            </p>
          </div>
        </div>

        <div className={`flex items-center gap-2 rounded-lg border px-3 py-2 ${
          status.connected
            ? 'border-emerald-500/20 bg-emerald-500/5'
            : 'border-red-500/20 bg-red-500/5'
        }`}>
          <span className={`h-2 w-2 rounded-full ${
            status.connected ? 'bg-emerald-400' : 'bg-red-400'
          }`} />

          <span className={`text-xs font-semibold ${
            status.connected ? 'text-emerald-400' : 'text-red-400'
          }`}>
            {status.connected ? 'Ethereum Connected' : 'Disconnected'}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-3">
        <div className="rounded-xl border border-white/5 bg-[#0c1224] p-4">
          <p className="text-xs text-slate-400">
            Total Blockchain Records
          </p>
          <p className="mt-2 text-3xl font-bold text-indigo-400">
            {status.total_scans}
          </p>
        </div>

        <div className="rounded-xl border border-white/5 bg-[#0c1224] p-4">
          <p className="text-xs text-slate-400">
            Latest Block
          </p>
          <p className="mt-2 text-3xl font-bold text-white">
            {status.latest_block}
          </p>
        </div>

        <div className="rounded-xl border border-white/5 bg-[#0c1224] p-4">
          <p className="text-xs text-slate-400">
            Network
          </p>
          <p className="mt-2 text-lg font-bold text-emerald-400">
            Hardhat Ethereum
          </p>
        </div>
      </div>

      <div className="border-t border-white/10 p-5">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
          Smart Contract Address
        </p>

        <div className="flex items-center gap-2 break-all rounded-lg bg-[#0c1224] p-3">
          <Link2 size={16} className="shrink-0 text-indigo-400" />
          <span className="text-xs text-slate-300">
            {status.contract_address}
          </span>
        </div>
      </div>

      <div className="border-t border-white/10 p-5">
        <h3 className="mb-4 font-bold text-white">
          Latest Blockchain Record
        </h3>

        {scan ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs text-slate-500">Scan ID</p>
                <p className="mt-1 font-semibold text-white">
                  #{scan.scan_id}
                </p>
              </div>

              <VerdictBadge verdict={formatVerdict(scan.verdict)} />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-slate-500">Scan Type</p>
                <p className="mt-1 text-sm text-white">
                  {scan.scan_type}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-500">Risk Score</p>
                <p className="mt-1 text-sm font-semibold text-white">
                  {scan.risk_score}/100
                </p>
              </div>
            </div>

            <div>
              <p className="mb-2 text-xs text-slate-500">
                Blockchain Input Hash
              </p>
              <div className="break-all rounded-lg bg-[#0c1224] p-3 font-mono text-xs text-indigo-300">
                {scan.input_hash}
              </div>
            </div>

            <div>
              <p className="text-xs text-slate-500">
                Blockchain Timestamp
              </p>
              <p className="mt-1 text-sm text-slate-300">
                {formatBlockchainTime(scan.timestamp)}
              </p>
            </div>
          </div>
        ) : (
          <p className="text-sm text-slate-500">
            No blockchain records have been created yet.
          </p>
        )}
      </div>

      <div className="border-t border-white/10 bg-indigo-500/5 px-5 py-3">
        <p className="text-xs text-indigo-300">
          Scan evidence is recorded on the local Ethereum-compatible Hardhat network.
        </p>
      </div>
    </section>
  )
}

export default function Dashboard() {
  const [stats, setStats] = useState(null)
  const [history, setHistory] = useState([])
  const [metrics, setMetrics] = useState(null)

  const [blockchainStatus, setBlockchainStatus] = useState(null)
  const [blockchainScan, setBlockchainScan] = useState(null)
  const [blockchainError, setBlockchainError] = useState('')

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    async function loadDashboard() {
      try {
        setLoading(true)
        setError('')

        const [statsData, historyData, metricsData] = await Promise.all([
          getStats(),
          getHistory(),
          getMetrics(),
        ])

        if (!active) return

        setStats(statsData)
        setHistory(Array.isArray(historyData) ? historyData : [])
        setMetrics(metricsData)
      } catch (err) {
        if (active) {
          setError(err.message || 'Unable to load dashboard data.')
        }
      } finally {
        if (active) setLoading(false)
      }

      try {
        const statusData = await getBlockchainStatus()

        if (!active) return

        setBlockchainStatus(statusData)

        if (statusData.connected && statusData.total_scans > 0) {
          const scanData = await getBlockchainScan(statusData.total_scans)

          if (active) {
            setBlockchainScan(scanData)
          }
        } else if (active) {
          setBlockchainScan(null)
        }
      } catch (err) {
        if (active) {
          setBlockchainError(
            err.message || 'Unable to connect to the blockchain.'
          )
        }
      }
    }

    loadDashboard()

    return () => {
      active = false
    }
  }, [])

  const statistics = [
    {
      title: 'Total Scans',
      value: stats?.total_scans,
      icon: ScanSearch,
      color: 'text-indigo-400',
      bg: 'bg-indigo-500/10',
    },
    {
      title: 'High Risk Scans',
      value: stats?.high_risk_scans,
      icon: ShieldAlert,
      color: 'text-red-400',
      bg: 'bg-red-500/10',
    },
    {
      title: 'Suspicious',
      value: stats?.suspicious_scans,
      icon: AlertTriangle,
      color: 'text-amber-400',
      bg: 'bg-amber-500/10',
    },
    {
      title: 'Genuine / Safe',
      value: stats?.safe_scans,
      icon: ShieldCheck,
      color: 'text-emerald-400',
      bg: 'bg-emerald-500/10',
    },
  ]

  const verdictData = [
    { name: 'Genuine', value: Number(stats?.safe_scans || 0) },
    { name: 'Suspicious', value: Number(stats?.suspicious_scans || 0) },
    { name: 'High Risk', value: Number(stats?.high_risk_scans || 0) },
    { name: 'Other', value: Number(stats?.other_scans || 0) },
  ]

  const typeData = (metrics?.scans_by_type || []).map((item) => ({
    type: item.scan_type,
    scans: Number(item.count || 0),
  }))

  if (loading) {
    return (
      <div className="flex min-h-64 items-center justify-center text-indigo-300">
        <Activity className="mr-3 animate-pulse" />
        Loading live dashboard data...
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <header>
        <div className="mb-3 flex items-center gap-2 text-indigo-400">
          <ShieldCheck size={18} />
          <span className="text-xs font-bold tracking-widest">
            CYBERSHIELD-X / INTELLIGENCE
          </span>
        </div>

        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-3xl font-bold text-white">
              Security Dashboard
            </h1>
            <p className="mt-2 text-sm text-slate-400">
              Monitor live detection activity and digital security trends.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-lg border border-emerald-500/20 bg-emerald-500/5 px-3 py-2">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            <span className="text-xs text-emerald-400">
              Backend connected
            </span>
          </div>
        </div>
      </header>

      {error && (
        <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-4">
          <p className="text-sm font-semibold text-red-400">
            Dashboard connection error
          </p>
          <p className="mt-1 text-xs text-slate-400">{error}</p>
        </div>
      )}

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statistics.map((item) => (
          <StatCard key={item.title} item={item} />
        ))}
      </section>

      <BlockchainPanel
        status={blockchainStatus}
        scan={blockchainScan}
        error={blockchainError}
      />

      <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <div className="rounded-2xl border border-white/10 bg-[#111827] p-5">
          <div className="mb-5">
            <h2 className="font-bold text-white">
              Threat Distribution
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Breakdown of actual scan verdict statistics
            </p>
          </div>

          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={verdictData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="45%"
                  innerRadius={65}
                  outerRadius={100}
                  paddingAngle={4}
                >
                  {verdictData.map((entry, index) => (
                    <Cell
                      key={entry.name}
                      fill={verdictColors[index]}
                    />
                  ))}
                </Pie>

                <Tooltip
                  contentStyle={{
                    background: '#0c1224',
                    border: '1px solid #334155',
                    borderRadius: '10px',
                    color: '#fff',
                  }}
                />

                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#111827] p-5">
          <div className="mb-5">
            <h2 className="font-bold text-white">
              Scanning Activity
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Actual scans grouped by detection type
            </p>
          </div>

          <div className="h-72">
            {typeData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={typeData}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#263244"
                    vertical={false}
                  />

                  <XAxis
                    dataKey="type"
                    stroke="#94a3b8"
                    tickLine={false}
                    axisLine={false}
                  />

                  <YAxis
                    stroke="#94a3b8"
                    tickLine={false}
                    axisLine={false}
                  />

                  <Tooltip
                    contentStyle={{
                      background: '#0c1224',
                      border: '1px solid #334155',
                      borderRadius: '10px',
                      color: '#fff',
                    }}
                  />

                  <Bar
                    dataKey="scans"
                    fill="#818cf8"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-slate-500">
                No scan-type data available yet.
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#111827]">
        <div className="flex items-center justify-between border-b border-white/10 p-5">
          <div>
            <h2 className="font-bold text-white">
              Recent Security Scans
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Latest records retrieved from the database
            </p>
          </div>

          <Activity className="text-indigo-400" size={21} />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[650px] text-left">
            <thead>
              <tr className="border-b border-white/10 text-xs text-slate-500">
                <th className="px-5 py-4 font-medium">Input</th>
                <th className="px-5 py-4 font-medium">Type</th>
                <th className="px-5 py-4 font-medium">Verdict</th>
                <th className="px-5 py-4 font-medium">Risk</th>
                <th className="px-5 py-4 font-medium">Time</th>
              </tr>
            </thead>

            <tbody>
              {history.length > 0 ? (
                history.slice(0, 10).map((scan) => (
                  <tr
                    key={scan.id}
                    className="border-b border-white/5 last:border-0 hover:bg-white/[0.03]"
                  >
                    <td className="max-w-[240px] truncate px-5 py-4 text-sm text-slate-300">
                      {scan.scanned_input}
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-400">
                      {scan.scan_type}
                    </td>

                    <td className="px-5 py-4">
                      <VerdictBadge verdict={formatVerdict(scan.verdict)} />
                    </td>

                    <td className="px-5 py-4 text-sm font-semibold text-white">
                      {scan.risk_score}/100
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-500">
                      <span className="flex items-center gap-2">
                        <Clock size={14} />
                        {formatTime(scan.created_at)}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan="5"
                    className="px-5 py-8 text-center text-sm text-slate-500"
                  >
                    No scan records found yet. Run your first scan!
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {metrics && (
        <div className="rounded-xl border border-white/10 bg-[#111827] p-5">
          <h3 className="font-semibold text-white">
            Average Risk Score
          </h3>

          <p className="mt-2 text-3xl font-bold text-indigo-400">
            {Number(metrics.average_risk_score || 0).toFixed(2)}
            <span className="ml-1 text-sm text-slate-500">
              / 100
            </span>
          </p>

          <p className="mt-1 text-xs text-slate-400">
            Calculated from recorded scan results
          </p>
        </div>
      )}
    </div>
  )
}
