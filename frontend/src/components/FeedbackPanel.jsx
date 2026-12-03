
import { useState } from 'react'
import { ThumbsUp, ThumbsDown, Send, CheckCircle } from 'lucide-react'

export default function FeedbackPanel({ scannedInput = '', verdict = '' }) {
  const [rating, setRating] = useState('')
  const [comment, setComment] = useState('')
  const [submitted, setSubmitted] = useState(false)

  function handleSubmit(e) {
    e.preventDefault()

    if (!rating) return

    // Demo mode: backend submission will be added during API integration.
    const feedback = {
      scanned_input: scannedInput,
      verdict,
      rating,
      comment,
      submitted_at: new Date().toISOString(),
    }

    console.log('Demo feedback:', feedback)
    setSubmitted(true)
  }

  if (submitted) {
    return (
      <div className="mt-6 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-5">
        <div className="flex items-center gap-2 text-emerald-400">
          <CheckCircle size={20} />
          <h3 className="font-semibold">Feedback received!</h3>
        </div>
        <p className="mt-2 text-sm text-gray-400">
          Thank you for helping improve CYBERSHIELD-X.
        </p>
      </div>
    )
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-6 rounded-xl border border-white/10 bg-slate-900/70 p-5"
    >
      <h3 className="text-lg font-semibold text-white">
        Was this verdict correct?
      </h3>

      <p className="mt-1 text-sm text-gray-400">
        Your feedback can help improve future detection.
      </p>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => setRating('correct')}
          className={`flex items-center justify-center gap-2 rounded-lg border p-3 text-sm transition ${
            rating === 'correct'
              ? 'border-emerald-500 bg-emerald-500/15 text-emerald-400'
              : 'border-white/10 text-gray-300 hover:border-emerald-500/50'
          }`}
        >
          <ThumbsUp size={17} />
          Correct
        </button>

        <button
          type="button"
          onClick={() => setRating('incorrect')}
          className={`flex items-center justify-center gap-2 rounded-lg border p-3 text-sm transition ${
            rating === 'incorrect'
              ? 'border-red-500 bg-red-500/15 text-red-400'
              : 'border-white/10 text-gray-300 hover:border-red-500/50'
          }`}
        >
          <ThumbsDown size={17} />
          Incorrect
        </button>
      </div>

      <label className="mt-4 block text-sm text-gray-300">
        Additional details (optional)
      </label>

      <textarea
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        placeholder="Tell us what went wrong or what we got right..."
        rows={3}
        className="mt-2 w-full resize-none rounded-lg border border-white/10 bg-slate-950 p-3 text-sm text-white outline-none placeholder:text-gray-500 focus:border-cyan-500"
      />

      <button
        type="submit"
        disabled={!rating}
        className="mt-4 flex items-center justify-center gap-2 rounded-lg bg-cyan-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-40"
      >
        <Send size={16} />
        Submit feedback
      </button>

      <p className="mt-3 text-xs text-gray-500">
        Demo mode: feedback is not yet sent to the backend.
      </p>
    </form>
  )
}
