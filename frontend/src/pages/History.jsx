import { useEffect, useState } from 'react'
import { getHistory } from '../api'

export default function History() {
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadHistory() {
      try {
        setLoading(true)
        const data = await getHistory()
        setHistory(data)
        setError('')
      } catch (err) {
        setError(err.message || 'Unable to load scan history.')
      } finally {
        setLoading(false)
      }
    }

    loadHistory()
  }, [])

  function getVerdictStyle(verdict) {
    const value = verdict?.toLowerCase()

    if (['safe', 'genuine'].includes(value)) {
      return 'text-green-400'
    }

    if (['warning', 'suspicious'].includes(value)) {
      return 'text-yellow-400'
    }

    return 'text-red-400'
  }

  function formatDate(date) {
    if (!date) return '—'

    return new Date(date).toLocaleString()
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">
          Scan History
        </h1>
        <p className="mt-1 text-gray-400">
          View all previous security scans performed by CYBERSHIELD-X.
        </p>
      </div>

      {loading && (
        <p className="text-gray-400">Loading scan history...</p>
      )}

      {error && (
        <p className="rounded-lg bg-red-500/10 p-4 text-red-400">
          {error}
        </p>
      )}

      {!loading && !error && history.length === 0 && (
        <div className="rounded-xl border border-gray-700 bg-gray-900 p-8 text-center">
          <p className="text-gray-300">No scans found yet.</p>
          <p className="mt-2 text-sm text-gray-500">
            Your completed scans will appear here.
          </p>
        </div>
      )}

      {!loading && !error && history.length > 0 && (
        <div className="overflow-x-auto rounded-xl border border-gray-700 bg-gray-900">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-gray-700 text-gray-400">
              <tr>
                <th className="p-4">Type</th>
                <th className="p-4">Scanned Input</th>
                <th className="p-4">Verdict</th>
                <th className="p-4">Risk Score</th>
                <th className="p-4">Date</th>
              </tr>
            </thead>

            <tbody>
              {history.map((scan) => (
                <tr
                  key={scan.id}
                  className="border-b border-gray-800 text-gray-300 last:border-0"
                >
                  <td className="p-4 capitalize">
                    {scan.scan_type}
                  </td>

                  <td className="max-w-xs break-all p-4">
                    {scan.scanned_input}
                  </td>

                  <td className={`p-4 font-semibold ${getVerdictStyle(scan.verdict)}`}>
                    {scan.verdict}
                  </td>

                  <td className="p-4">
                    {scan.risk_score}/100
                  </td>

                  <td className="whitespace-nowrap p-4 text-gray-400">
                    {formatDate(scan.created_at)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}