const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001'

export async function checkMessage(message) {
    let res
    try {
        res = await fetch(`${API_URL}/api/check`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message }),
            signal: AbortSignal.timeout(60000),
        })
    } catch {
        throw new Error("Can't reach the server. Check your connection and try again.")
    }

    const data = await res.json().catch(() => ({}))
    if (!res.ok) {
        throw new Error(data.error || 'Something went wrong. Please try again.')
    }
    return data
}