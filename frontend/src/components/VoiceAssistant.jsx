
import { useEffect, useRef, useState } from 'react'
import {
  Volume2,
  Play,
  Square,
  AudioLines,
  Settings2,
} from 'lucide-react'

export default function VoiceAssistant({
  result,
  error,
  moduleName = 'Security',
}) {
  const [voices, setVoices] = useState([])
  const [selectedVoice, setSelectedVoice] = useState('')
  const [rate, setRate] = useState(1)
  const [speaking, setSpeaking] = useState(false)
  const [autoVoice, setAutoVoice] = useState(true)

  const lastAnnouncement = useRef('')

  useEffect(() => {
    if (!('speechSynthesis' in window)) return

    function loadVoices() {
      const available = window.speechSynthesis.getVoices()
      setVoices(available)

      setSelectedVoice(current => {
        if (current) return current

        const preferred =
          available.find(v => v.lang === 'en-IN') ||
          available.find(v => v.lang.startsWith('en')) ||
          available[0]

        return preferred?.name || ''
      })
    }

    loadVoices()
    window.speechSynthesis.addEventListener('voiceschanged', loadVoices)

    return () => {
      window.speechSynthesis.removeEventListener(
        'voiceschanged',
        loadVoices
      )
      window.speechSynthesis.cancel()
    }
  }, [])

  function getSpeechText() {
    if (error) {
      return `Unable to complete the ${moduleName} analysis. Please check your input and try again.`
    }

    if (result) {
      const score = Number(result.risk_score) || 0
      const verdict = String(result.verdict || '').toLowerCase()

      if (['warning', 'suspicious', 'fraud'].includes(verdict)) {
        return `Warning! Your ${moduleName} analysis is complete. The result is ${verdict}. The risk score is ${score} out of 100. Please proceed with caution.`
      }

      return `Your ${moduleName} analysis is complete. The result is ${verdict || 'available'}. The risk score is ${score} out of 100.`
    }

    return `Welcome to CYBERSHIELD X. Enter your details to begin ${moduleName} analysis.`
  }

  function speak(text = getSpeechText(), useSelectedVoice = true) {
    if (!('speechSynthesis' in window)) return

    window.speechSynthesis.cancel()

    const utterance = new SpeechSynthesisUtterance(text)

    const voice = useSelectedVoice
      ? voices.find(v => v.name === selectedVoice)
      : null

    if (voice) {
      utterance.voice = voice
      utterance.lang = voice.lang
    } else {
      utterance.lang = 'en-IN'
    }

    utterance.rate = rate
    utterance.pitch = 1

    utterance.onstart = () => setSpeaking(true)
    utterance.onend = () => setSpeaking(false)
    utterance.onerror = () => setSpeaking(false)

    window.speechSynthesis.speak(utterance)
  }

  // Automatically announce each new scan result or error once.
  useEffect(() => {
    if (!autoVoice || (!result && !error)) return

    const announcementKey = error
      ? `error:${error}`
      : `result:${JSON.stringify(result)}`

    if (lastAnnouncement.current === announcementKey) return

    lastAnnouncement.current = announcementKey

    const timer = setTimeout(() => {
      speak(getSpeechText(), false)
    }, 300)

    return () => clearTimeout(timer)
  }, [result, error, autoVoice])

  function stop() {
    window.speechSynthesis.cancel()
    setSpeaking(false)
  }

  return (
    <section className="rounded-2xl border border-cyan-500/20 bg-[#0c1224] p-5 md:p-6 space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-cyan-500/15 p-3">
            <AudioLines className="text-cyan-400" size={24} />
          </div>

          <div>
            <h3 className="font-bold text-white">
              CYBERSHIELD-X Voice Assistant
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Automatic security announcements
            </p>
          </div>
        </div>

        <Volume2 className="text-cyan-400" size={22} />
      </div>

      <div className="rounded-xl border border-white/5 bg-[#080d1b] p-4">
        <p className="text-sm leading-6 text-slate-300">
          {getSpeechText()}
        </p>
      </div>

      <label className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] p-3 cursor-pointer">
        <span className="text-sm text-slate-300">
          Automatic voice announcements
        </span>
        <input
          type="checkbox"
          checked={autoVoice}
          onChange={e => setAutoVoice(e.target.checked)}
          className="h-4 w-4 accent-cyan-400"
        />
      </label>

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-2 flex items-center gap-2 text-xs text-slate-400">
            <Settings2 size={14} />
            Voice selection
          </label>

          <select
            value={selectedVoice}
            onChange={e => setSelectedVoice(e.target.value)}
            className="w-full rounded-lg border border-white/10 bg-[#080d1b] p-3 text-sm text-white"
          >
            {voices.map(voice => (
              <option key={voice.name} value={voice.name}>
                {voice.name} ({voice.lang})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-2 block text-xs text-slate-400">
            Speaking speed: {rate.toFixed(1)}x
          </label>

          <input
            type="range"
            min="0.7"
            max="1.3"
            step="0.1"
            value={rate}
            onChange={e => setRate(Number(e.target.value))}
            className="w-full accent-cyan-400 mt-2"
          />
        </div>
      </div>

      <div className="flex gap-3">
        <button
          onClick={() => speak()}
          className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-cyan-500 px-4 py-3 font-semibold text-slate-950 transition hover:bg-cyan-400"
        >
          <Play size={17} />
          Replay Voice
        </button>

        <button
          onClick={stop}
          className="flex items-center justify-center gap-2 rounded-xl border border-white/10 px-5 py-3 text-white transition hover:bg-white/5"
        >
          <Square size={16} />
          Stop
        </button>
      </div>

      <p className="text-xs text-slate-500">
        Uses your browser's built-in speech engine. Automatic playback may require an initial user interaction with the page.
      </p>
    </section>
  )
}
