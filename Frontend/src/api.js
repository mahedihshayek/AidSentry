const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5001').replace(/\/$/, '')

export function wakeServer() {
    fetch(`${API_URL}/api/health`).catch(() => { })
}

export async function checkMessage(message) {
    let res
    try {
        res = await fetch(`${API_URL}/api/check`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message }),
            signal: AbortSignal.timeout(90000),
        })
    } catch {
        throw new Error(
            'The server did not respond. It may be waking up (free hosting can take up to a minute). Please try again.'
        )
    }

    const data = await res.json().catch(() => ({}))
    if (!res.ok) {
        throw new Error(data.error || 'Something went wrong. Please try again.')
    }
    return data
}