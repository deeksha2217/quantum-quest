
import { useEffect, useRef, useState } from 'react'
import {
  Html5Qrcode,
  Html5QrcodeSupportedFormats,
} from 'html5-qrcode'

import {
  QrCode,
  Camera,
  ShieldCheck,
  AlertTriangle,
  RefreshCw,
  Copy,
  Upload,
  Image as ImageIcon,
  X,
  CheckCircle,
  Blocks,
  CheckCircle2,
  XCircle,
} from 'lucide-react'

import { checkQR } from '../api'
import VoiceAssistant from '../components/VoiceAssistant'

function parseUPI(data) {
  try {
    const parsed = new URL(data)

    if (
      parsed.protocol !== 'upi:' ||
      parsed.hostname.toLowerCase() !== 'pay'
    ) {
      return null
    }

    const params = parsed.searchParams
    const upiId = params.get('pa')

    if (!upiId || !upiId.includes('@')) return null

    return {
      upiId,
      payeeName: params.get('pn') || 'Not provided',
      amount: params.get('am') || 'Not specified',
      currency: params.get('cu') || 'INR',
      note: params.get('tn') || 'Not provided',
    }
  } catch {
    return null
  }
}

function BlockchainPanel({ blockchain }) {
  if (!blockchain) return null

  const recorded = blockchain.recorded === true

  return (
    <div className="rounded-2xl border border-indigo-500/30 bg-indigo-500/5 overflow-hidden">
      <div className="flex items-center justify-between gap-3 p-5 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-indigo-500/15 p-3">
            <Blocks size={23} className="text-indigo-400" />
          </div>

          <div>
            <h3 className="font-bold text-white">
              Blockchain Verification
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Ethereum smart contract record
            </p>
          </div>
        </div>

        {recorded ? (
          <span className="flex items-center gap-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 text-xs font-semibold text-emerald-400">
            <CheckCircle2 size={14} />
            Recorded
          </span>
        ) : (
          <span className="flex items-center gap-1.5 rounded-full bg-red-500/10 border border-red-500/20 px-3 py-1.5 text-xs font-semibold text-red-400">
            <XCircle size={14} />
            Not recorded
          </span>
        )}
      </div>

      <div className="p-5">
        {recorded ? (
          <>
            <div className="grid grid-cols-2 gap-3 mb-4">
              <div className="rounded-xl bg-[#090d18] p-4">
                <p className="text-xs text-slate-500 mb-2">
                  BLOCK NUMBER
                </p>
                <p className="text-xl font-bold text-indigo-300 tabular-nums">
                  {blockchain.block_number ?? 'N/A'}
                </p>
              </div>

              <div className="rounded-xl bg-[#090d18] p-4">
                <p className="text-xs text-slate-500 mb-2">
                  BLOCKCHAIN SCAN ID
                </p>
                <p className="text-xl font-bold text-indigo-300 tabular-nums">
                  {blockchain.blockchain_scan_id ?? 'N/A'}
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <div className="rounded-xl bg-[#090d18] p-4">
                <p className="text-xs text-slate-500 mb-2">
                  TRANSACTION HASH
                </p>
                <p className="text-xs text-slate-300 break-all font-mono">
                  {blockchain.transaction_hash || 'Not available'}
                </p>
              </div>

              <div className="rounded-xl bg-[#090d18] p-4">
                <p className="text-xs text-slate-500 mb-2">
                  INPUT HASH (KECCAK-256)
                </p>
                <p className="text-xs text-slate-300 break-all font-mono">
                  {blockchain.input_hash || 'Not available'}
                </p>
              </div>
            </div>

            <p className="mt-4 flex items-center gap-2 text-xs text-emerald-400">
              <ShieldCheck size={15} />
              QR scan metadata recorded on the local Ethereum network.
            </p>
          </>
        ) : (
          <div className="rounded-xl bg-[#090d18] p-4">
            <p className="text-sm text-red-300">
              QR scan was analyzed, but its blockchain transaction could not be recorded.
            </p>

            {blockchain.error && (
              <p className="mt-2 text-xs text-slate-400 break-all">
                Error: {blockchain.error}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default function QRScanner() {
  const scannerRef = useRef(null)
  const fileInputRef = useRef(null)
  const submittedQRRef = useRef('')

  const [cameraReady, setCameraReady] = useState(false)
  const [scanning, setScanning] = useState(false)
  const [qrText, setQrText] = useState('')
  const [paymentInfo, setPaymentInfo] = useState(null)
  const [error, setError] = useState('')
  const [cameraError, setCameraError] = useState('')
  const [selectedImage, setSelectedImage] = useState(null)
  const [imagePreview, setImagePreview] = useState('')
  const [uploading, setUploading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [backendResult, setBackendResult] = useState(null)
  const [backendError, setBackendError] = useState('')

  function clearResult() {
    setQrText('')
    setPaymentInfo(null)
    setError('')
    setBackendResult(null)
    setBackendError('')
    setSaving(false)
    submittedQRRef.current = ''
  }

  async function handleDecodedQR(decodedText) {
    const details = parseUPI(decodedText)

    if (!details) {
      setError(
        'This is not a valid UPI payment QR. Please upload or scan a merchant payment QR.'
      )
      return false
    }

    setQrText(decodedText)
    setPaymentInfo(details)
    setError('')

    if (submittedQRRef.current === decodedText) {
      return true
    }

    submittedQRRef.current = decodedText
    setSaving(true)
    setBackendError('')
    setBackendResult(null)

    try {
      const result = await checkQR(decodedText)
      setBackendResult(result)
    } catch (err) {
      setBackendError(
        err.message || 'Could not save QR scan to the backend.'
      )
    } finally {
      setSaving(false)
    }

    return true
  }

  async function startCamera(scanner) {
    setError('')
    setCameraError('')
    clearResult()

    try {
      if (scanner.isScanning) {
        await scanner.stop()
      }

      await scanner.start(
        { facingMode: 'environment' },
        {
          fps: 10,
          aspectRatio: 4 / 3,
          disableFlip: false,
        },
        async (decodedText) => {
          const valid = await handleDecodedQR(decodedText)

          if (valid) {
            setScanning(false)

            try {
              if (scanner.isScanning) {
                await scanner.stop()
              }
            } catch {
              // Result has already been captured.
            }
          }
        },
        () => {
          // Continue scanning when no QR is found.
        }
      )

      setCameraReady(true)
      setScanning(true)
    } catch {
      setCameraReady(false)
      setScanning(false)
      setCameraError(
        'Could not start the camera. Check browser camera permission and close other apps using the camera.'
      )
    }
  }

  useEffect(() => {
    const scanner = new Html5Qrcode('qr-camera', {
      formatsToSupport: [Html5QrcodeSupportedFormats.QR_CODE],
      verbose: false,
    })

    scannerRef.current = scanner
    startCamera(scanner)

    return () => {
      const cleanup = async () => {
        try {
          if (scanner.isScanning) {
            await scanner.stop()
          }
          scanner.clear()
        } catch {
          // Camera may already have stopped.
        }
      }

      cleanup()
      scannerRef.current = null
    }
  }, [])

  useEffect(() => {
    return () => {
      if (imagePreview) {
        URL.revokeObjectURL(imagePreview)
      }
    }
  }, [imagePreview])

  async function restartScanner() {
    if (!scannerRef.current) return

    setCameraReady(false)
    await startCamera(scannerRef.current)
  }

  async function handleImageUpload(event) {
    const file = event.target.files?.[0]

    if (!file) return

    setError('')
    setCameraError('')
    clearResult()

    if (!['image/png', 'image/jpeg'].includes(file.type)) {
      setError('Please upload a PNG, JPG or JPEG image.')
      event.target.value = ''
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('Image size must be less than 5 MB.')
      event.target.value = ''
      return
    }

    if (imagePreview) {
      URL.revokeObjectURL(imagePreview)
    }

    setSelectedImage(file)
    setImagePreview(URL.createObjectURL(file))
    setUploading(true)

    try {
      const cameraScanner = scannerRef.current

      if (cameraScanner?.isScanning) {
        await cameraScanner.stop()
        setScanning(false)
      }

      const fileScanner = new Html5Qrcode('qr-file-reader', {
        formatsToSupport: [Html5QrcodeSupportedFormats.QR_CODE],
        verbose: false,
      })

      try {
        const decodedText = await fileScanner.scanFile(file, false)
        await handleDecodedQR(decodedText)
      } finally {
        fileScanner.clear()
      }
    } catch (err) {
      if (parseUPI(err?.message || '') === null) {
        setError(
          'No readable QR code was found in this image. Try a clearer image with the complete QR code visible.'
        )
      }
    } finally {
      setUploading(false)
      event.target.value = ''
    }
  }

  function removeImage() {
    setSelectedImage(null)

    if (imagePreview) {
      URL.revokeObjectURL(imagePreview)
      setImagePreview('')
    }

    clearResult()
  }

  async function copyUPI() {
    try {
      await navigator.clipboard.writeText(paymentInfo.upiId)
      setError('UPI ID copied.')
    } catch {
      setError('Could not copy the UPI ID.')
    }
  }

  return (
    <div className="mx-auto w-full max-w-5xl space-y-7">
      <header className="flex items-center gap-3">
        <div className="rounded-xl bg-cyan-500/15 p-3">
          <QrCode className="text-cyan-400" size={27} />
        </div>

        <div>
          <h1 className="text-2xl font-bold text-white md:text-3xl">
            QR Payment Safety Scanner
          </h1>
          <p className="text-sm text-slate-400">
            Inspect a merchant payment QR before paying.
          </p>
        </div>
      </header>

      {/* SCANNING OPTIONS */}
      <div className="grid gap-6 md:grid-cols-2">

        {/* CAMERA SCANNER */}
        <section className="rounded-2xl border border-white/10 bg-[#0c1224] p-5 md:p-6">
          <div className="mb-5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Camera className="text-cyan-400" size={20} />
              <h2 className="font-semibold text-white">Live Camera</h2>
            </div>

            <span className="flex items-center gap-2 text-xs text-slate-400">
              <span
                className={`h-2 w-2 rounded-full ${
                  scanning ? 'bg-green-400' : 'bg-slate-500'
                }`}
              />
              {scanning ? 'Scanning' : 'Paused'}
            </span>
          </div>

          <div className="relative mx-auto aspect-[4/3] w-full overflow-hidden rounded-2xl border border-cyan-400/30 bg-black">
            <div
              id="qr-camera"
              className="absolute inset-0 h-full w-full"
            />

            {!qrText && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <div className="relative h-44 w-44 max-h-[75%] max-w-[75%]">
                  <div className="absolute left-0 top-0 h-9 w-9 rounded-tl-xl border-l-4 border-t-4 border-cyan-400" />
                  <div className="absolute right-0 top-0 h-9 w-9 rounded-tr-xl border-r-4 border-t-4 border-cyan-400" />
                  <div className="absolute bottom-0 left-0 h-9 w-9 rounded-bl-xl border-b-4 border-l-4 border-cyan-400" />
                  <div className="absolute bottom-0 right-0 h-9 w-9 rounded-br-xl border-b-4 border-r-4 border-cyan-400" />
                  <div className="absolute left-0 right-0 top-1/2 h-0.5 animate-pulse bg-cyan-400/70" />
                </div>
              </div>
            )}

            {!cameraReady && !cameraError && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/70 text-sm text-white">
                Starting camera...
              </div>
            )}
          </div>

          <p className="mt-3 text-center text-xs text-slate-400">
            Position the entire payment QR inside the square.
          </p>

          {cameraError && (
            <p className="mt-3 rounded-lg bg-red-500/10 p-3 text-sm text-red-300">
              {cameraError}
            </p>
          )}

          <button
            onClick={restartScanner}
            disabled={scanning || uploading || saving}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-sm text-slate-300 hover:bg-white/5 disabled:opacity-50"
          >
            <RefreshCw size={16} />
            Restart Camera
          </button>
        </section>

        {/* IMAGE UPLOAD */}
        <section className="rounded-2xl border border-white/10 bg-[#0c1224] p-5 md:p-6">
          <div className="mb-5 flex items-center gap-2">
            <Upload className="text-cyan-400" size={20} />
            <h2 className="font-semibold text-white">
              Upload QR Image
            </h2>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,.jpg,.jpeg,.png"
            onChange={handleImageUpload}
            className="hidden"
          />

          {imagePreview ? (
            <div className="relative flex min-h-64 items-center justify-center overflow-hidden rounded-2xl border border-cyan-400/30 bg-black p-4">
              <img
                src={imagePreview}
                alt="Uploaded QR code preview"
                className="max-h-64 max-w-full rounded-lg object-contain"
              />

              <button
                onClick={removeImage}
                className="absolute right-3 top-3 rounded-full bg-black/80 p-2 text-white hover:bg-red-500"
                aria-label="Remove uploaded image"
              >
                <X size={17} />
              </button>
            </div>
          ) : (
            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex min-h-64 w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed border-white/15 bg-white/[0.02] p-6 text-center transition hover:border-cyan-400/60 hover:bg-cyan-400/5"
            >
              <div className="mb-4 rounded-2xl bg-cyan-500/10 p-4">
                <ImageIcon size={32} className="text-cyan-400" />
              </div>

              <p className="font-semibold text-white">
                Choose a QR code image
              </p>

              <p className="mt-2 text-sm text-slate-400">
                Click to browse your computer
              </p>

              <p className="mt-4 text-xs text-slate-500">
                PNG, JPG or JPEG · Maximum 5 MB
              </p>
            </button>
          )}

          {selectedImage && (
            <div className="mt-3 flex items-center justify-between gap-2">
              <p className="truncate text-xs text-slate-400">
                {selectedImage.name}
              </p>

              <button
                onClick={() => fileInputRef.current?.click()}
                className="shrink-0 text-xs font-semibold text-cyan-400 hover:text-cyan-300"
              >
                Change image
              </button>
            </div>
          )}

          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading || saving}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-500 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:opacity-50"
          >
            <Upload size={17} />
            {uploading ? 'Analyzing Image...' : 'Select QR Image'}
          </button>

          {uploading && (
            <p className="mt-3 text-center text-xs text-cyan-300">
              Reading QR code from your image...
            </p>
          )}
        </section>
      </div>

      {/* HIDDEN ELEMENT USED BY IMAGE DECODER */}
      <div id="qr-file-reader" className="hidden" />

      {error && (
        <p className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-3 text-sm text-amber-300">
          {error}
        </p>
      )}

      {/* DECODED PAYMENT DETAILS */}
      {paymentInfo && (
        <section className="space-y-5 rounded-2xl border border-white/10 bg-[#0c1224] p-5 md:p-7">
          <div className="flex items-center gap-3">
            <ShieldCheck className="text-cyan-400" size={24} />
            <h2 className="text-lg font-bold text-white">
              QR Payment Details
            </h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl bg-white/5 p-4">
              <p className="text-xs text-slate-400">Payee Name</p>
              <p className="mt-2 break-words font-semibold text-white">
                {paymentInfo.payeeName}
              </p>
            </div>

            <div className="rounded-xl bg-white/5 p-4">
              <p className="text-xs text-slate-400">UPI ID</p>
              <div className="mt-2 flex items-center justify-between gap-2">
                <p className="break-all font-semibold text-white">
                  {paymentInfo.upiId}
                </p>
                <button onClick={copyUPI} aria-label="Copy UPI ID">
                  <Copy size={16} className="text-cyan-400" />
                </button>
              </div>
            </div>

            <div className="rounded-xl bg-white/5 p-4">
              <p className="text-xs text-slate-400">Amount</p>
              <p className="mt-2 font-semibold text-white">
                {paymentInfo.amount === 'Not specified'
                  ? 'Not specified'
                  : `${paymentInfo.currency} ${paymentInfo.amount}`}
              </p>
            </div>

            <div className="rounded-xl bg-white/5 p-4">
              <p className="text-xs text-slate-400">Payment Note</p>
              <p className="mt-2 break-words font-semibold text-white">
                {paymentInfo.note}
              </p>
            </div>
          </div>

          {saving && (
            <div className="rounded-xl border border-cyan-500/20 bg-cyan-500/5 p-4 text-sm text-cyan-300">
              Sending QR scan to CYBERSHIELD-X backend...
            </div>
          )}

          {backendResult && (
            <>
              <div className="rounded-xl border border-green-500/20 bg-green-500/5 p-4">
                <div className="flex items-center gap-2 text-green-400">
                  <CheckCircle size={19} />
                  <span className="font-semibold">
                    QR scan saved successfully!
                  </span>
                </div>

                <p className="mt-2 text-sm text-slate-300">
                  Scan ID: {backendResult.id} · Risk score: {backendResult.risk_score}/100
                </p>

                <p className="mt-1 text-xs text-slate-400">
                  Verdict: {backendResult.verdict}
                </p>
              </div>

              <BlockchainPanel blockchain={backendResult.blockchain} />
            </>
          )}

          {backendError && (
            <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-4">
              <div className="flex items-center gap-2 text-red-400">
                <AlertTriangle size={18} />
                <span className="font-semibold">
                  Could not save QR scan
                </span>
              </div>

              <p className="mt-2 text-sm text-slate-300">
                {backendError}
              </p>

              <p className="mt-1 text-xs text-slate-400">
                The QR was decoded locally, but it has not been confirmed in Scan History.
              </p>
            </div>
          )}

          <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-4">
            <div className="flex items-center gap-2 text-amber-300">
              <AlertTriangle size={18} />
              <span className="font-semibold">
                Merchant not verified
              </span>
            </div>

            <p className="mt-2 text-sm text-slate-300">
              QR details have been decoded and the UPI ID analyzed.
              Merchant identity and payment safety have not been independently verified.
            </p>
          </div>

          <button
            onClick={restartScanner}
            disabled={saving}
            className="rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
          >
            Scan Another QR
          </button>
        </section>
      )}

      <div className="rounded-xl border border-white/10 bg-[#0c1224] p-5">
        <h3 className="mb-2 font-semibold text-white">
          CYBERSHIELD-X Protection
        </h3>

        <p className="text-sm leading-relaxed text-slate-400">
          Camera and image uploads decode UPI payment details.
          QR scans are analyzed by the backend and recorded in scan history.
          Blockchain records provide a tamper-evident record of scan metadata.
          Merchant identity still requires independent verification.
        </p>
      </div>

      <VoiceAssistant
        result={backendResult}
        error={backendError || (error && error !== 'UPI ID copied.' ? error : '')}
        moduleName="QR payment security"
      />
    </div>
  )
}
