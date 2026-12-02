export async function api(url, body) {
    const options = body === undefined
        ? {}
        : {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
        }
    const response = await fetch(url, options)
    const data = await response.json()

    if (!response.ok) throw new Error(data.error)

    return data
}
