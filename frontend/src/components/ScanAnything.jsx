
import { useRef, useState, useEffect } from 'react'
import {
  ScanSearch,
  Link,
  Wallet,
  MessageSquareText,
  Upload,
  X,
  ArrowRight,
  FileImage,
} from 'lucide-react'
import ResultCard from './ResultCard'

function detectInputType(value) {
  const input = value.trim()

  if (/^[\w.-]+@[\w.-]+$/.test(input)) return 'UPI'
  if (/^(https?:\/\/|www\.)/i.test(input)) return 'URL'
  return 'MESSAGE'
}

const mockResults = {
  URL: {
    verdict: 'suspicious',
    risk_score: 72,
    reasons: [
      { text: 'This is a simulated URL analysis result.', impact: '+20' },
      { text: 'Domain reputation needs verification.', impact: '+15' },
      { text: 'No live threat intelligence check was performed.', impact: '+10' },
    ],
    details: {
      summary: 'Demo result only. No real URL analysis has been performed.',
      redirect_chain: [],
      is_mock: true,
    },
  },
  MESSAGE: {
    verdict: 'fraud',
    risk_score: 91,
    reasons: [
      { text: 'Urgent language detected in this simulated example.', impact: '+25' },
      { text: 'Possible request for sensitive information.', impact: '+20' },
      { text: 'This is a simulated message analysis.', impact: '+15' },
    ],
    details: {
      summary: 'Demo result only. No real message classification has been performed.',
      is_mock: true,
    },
  },
  UPI: {
    verdict: 'suspicious',
    risk_score: 64,
    reasons: [
      { text: 'UPI handle format detected.', impact: '+10' },
      { text: 'Payee identity has not been verified.', impact: '+20' },
      { text: 'This is a simulated UPI analysis.', impact: '+10' },
    ],
    details: {
      summary: 'Demo result only. No bank or UPI verification has been performed.',
      is_mock: true,
    },
  },
}

export default function ScanAnything() {
  const [input, setInput] = useState('')
  const [file, setFile] = useState(null)
  const [filePreview, setFilePreview] = useState('')
  const [result, setResult] = useState(null)
  const [scannedInput, setScannedInput] = useState('')
  const [loading, setLoading] = useState(false)
  const fileInputRef = useRef(null)

  useEffect(() => {
    if (!file) {
      setFilePreview('')
      return
    }

    const previewUrl = URL.createObjectURL(file)
    setFilePreview(previewUrl)

    return () => URL.revokeObjectURL(previewUrl)
  }, [file])

  function handleFileChange(event) {
    const selectedFile = event.target.files?.[0]
    if (!selectedFile) return

    if (!selectedFile.type.startsWith('image/')) {
      alert('Please select an image file.')
      event.target.value = ''
      return
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      alert('Please select an image smaller than 5 MB.')
      event.target.value = ''
      return
    }

    setFile(selectedFile)
    setResult(null)
  }

  function handleRemoveFile() {
    setFile(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  function handleScan() {
    if (!input.trim() && !file) return

    setLoading(true)
    setResult(null)

    const value = input.trim() || file.name
    const type = input.trim() ? detectInputType(input) : 'QR'

    setScannedInput(value)

    // Temporary frontend demo response.
    // This will be replaced with the real backend API.
    const demoResult =
      type === 'QR'
        ? {
            verdict: 'suspicious',
            risk_score: 68,
            reasons: [
              { text: 'Image uploaded successfully.', impact: '+10' },
              { text: 'QR decoding is not connected yet.', impact: '+20' },
            ],
            details: {
              summary: 'Demo upload only. The QR code has not been decoded or checked.',
              is_mock: true,
            },
          }
        : mockResults[type]

    setTimeout(() => {
      setResult(demoResult)
      setLoading(false)
    }, 700)
  }

  function handleReset() {
    setInput('')
    setResult(null)
    setScannedInput('')
    handleRemoveFile()
  }

  return (
    <section className="w-full max-w-4xl mx-auto">
      <div className="rounded-2xl border border-white/10 bg-[#0c1224] p-6 md:p-8 shadow-2xl">
        <div className="flex items-center gap-3 mb-2">
          <div className="rounded-xl bg-indigo-500/15 p-3">
            <ScanSearch className="text-indigo-400" size={25} />
          </div>
          <div>
            <h2 className="text-xl md:text-2xl font-bold text-white">
              Scan Anything
            </h2>
            <p className="text-sm text-slate-400">
              Check suspicious links, messages and UPI IDs
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 my-6">
          <span className="flex items-center gap-2 text-xs text-slate-300 bg-white/5 px-3 py-2 rounded-lg">
            <Link size={14} /> URLs
          </span>
          <span className="flex items-center gap-2 text-xs text-slate-300 bg-white/5 px-3 py-2 rounded-lg">
            <MessageSquareText size={14} /> Messages
          </span>
          <span className="flex items-center gap-2 text-xs text-slate-300 bg-white/5 px-3 py-2 rounded-lg">
            <Wallet size={14} /> UPI IDs
          </span>
          <span className="flex items-center gap-2 text-xs text-slate-300 bg-white/5 px-3 py-2 rounded-lg">
            <FileImage size={14} /> QR images
          </span>
        </div>

        <textarea
          value={input}
          onChange={(event) => {
            setInput(event.target.value)
            setResult(null)
          }}
          placeholder="Paste a suspicious URL, message, or UPI ID here..."
          rows={4}
          className="w-full resize-none rounded-xl border border-white/10 bg-[#080d1b] p-4 text-white placeholder:text-slate-500 outline-none focus:border-indigo-500 transition"
        />

        {file && (
          <div className="mt-4 flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-3">
            {filePreview && (
              <img
                src={filePreview}
                alt="Uploaded QR preview"
                className="h-14 w-14 rounded-lg object-cover"
              />
            )}
            <span className="flex-1 truncate text-sm text-slate-300">
              {file.name}
            </span>
            <button
              onClick={handleRemoveFile}
              className="text-slate-400 hover:text-red-400"
              aria-label="Remove uploaded image"
            >
              <X size={18} />
            </button>
          </div>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleFileChange}
        />

        <div className="flex flex-col sm:flex-row gap-3 mt-5">
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center justify-center gap-2 rounded-xl border border-white/10 px-5 py-3 text-sm text-slate-300 hover:bg-white/5 transition"
          >
            <Upload size={17} />
            Upload QR Image
          </button>

          <button
            onClick={handleScan}
            disabled={loading || (!input.trim() && !file)}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition"
          >
            {loading ? 'Analyzing...' : 'Scan Now'}
            {!loading && <ArrowRight size={18} />}
          </button>
        </div>

        <p className="mt-4 text-xs text-slate-500">
          Never enter passwords, OTPs or banking PINs into suspicious links.
        </p>
      </div>

      {loading && (
        <div className="mt-6 rounded-xl border border-indigo-500/20 bg-indigo-500/5 p-5 text-center text-indigo-300">
          Analyzing your input...
        </div>
      )}

      {result && (
        <div className="mt-6 space-y-4">
          <ResultCard result={result} scannedInput={scannedInput} />
          <button
            onClick={handleReset}
            className="rounded-lg border border-white/10 px-4 py-2 text-sm text-slate-300 hover:bg-white/5"
          >
            Scan Another
          </button>
        </div>
      )}
    </section>
  )
}
