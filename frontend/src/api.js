
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'

const REQUEST_TIMEOUT = 4000

async function apiRequest(endpoint, options = {}) {
  const controller = new AbortController()
  const timeoutId = setTimeout(
    () => controller.abort(),
    REQUEST_TIMEOUT
  )

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    })

    if (!response.ok) {
      const message = await response.text()
      throw new Error(
        message || `API request failed: ${response.status}`
      )
    }

    return await response.json()
  } catch (error) {
    if (error.name === 'AbortError') {
      throw new Error('The server took too long to respond.')
    }

    if (error instanceof TypeError) {
      throw new Error(
        'Cannot connect to the CYBERSHIELD-X backend. Check whether the server is running.'
      )
    }

    throw error
  } finally {
    clearTimeout(timeoutId)
  }
}

function post(endpoint, data) {
  return apiRequest(endpoint, {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

// Detection APIs

export function checkURL(url) {
  return post('/check/url', { url })
}

export function checkMessage(text) {
  return post('/check/message', { text })
}

export function checkUPI(upi_id) {
  return post('/check/upi', { upi_id })
}

export function checkPayment({
  payee,
  amount,
  time,
  is_new_payee,
}) {
  return post('/check/payment', {
    payee,
    amount,
    time,
    is_new_payee,
  })
}

// QR Scanner API

export function checkQR(qr_data) {
  return post('/check/qr', { qr_data })
}

// Feedback API

export function submitFeedback({
  scanned_input,
  verdict,
  rating,
  comment,
}) {
  return post('/feedback', {
    scanned_input,
    verdict,
    rating,
    comment,
  })
}

// Dashboard APIs

export function getHistory() {
  return apiRequest('/history')
}

export function getStats() {
  return apiRequest('/stats')
}

export function getMetrics() {
  return apiRequest('/metrics')
}

// Blockchain APIs

export function getBlockchainStatus() {
  return apiRequest('/blockchain/status')
}

export function getBlockchainScan(scanId) {
  return apiRequest(`/blockchain/scan/${scanId}`)
}
