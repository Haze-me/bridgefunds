let csrfToken
let refreshing
const unavailable = 'We couldn’t connect to BridgeFunds. Please try again in a moment.'

async function request(path, { method = 'GET', data } = {}) {
  const headers = {}
  const multipart = data instanceof FormData
  if (method !== 'GET') {
    if (!csrfToken) csrfToken = (await request('/auth/csrf/')).csrfToken
    headers['X-CSRFToken'] = csrfToken
    if (!multipart) headers['Content-Type'] = 'application/json'
  }
  const response = await fetch(`/api${path}`, {
    method, headers, credentials: 'same-origin',
    body: multipart || data === undefined ? data : JSON.stringify(data),
  }).catch(() => { throw new Error(unavailable) })
  const payload = await response.json().catch(() => null)
  if (response.status >= 500 || (response.ok && !payload)) {
    throw Object.assign(new Error(unavailable), { status: response.status })
  }
  if (!response.ok) {
    const message = payload?.detail || Object.entries(payload ?? {}).map(([field, value]) => `${field}: ${value}`).join(' ')
    throw Object.assign(new Error(message || unavailable), { status: response.status })
  }
  return payload
}

export async function api(path, options) {
  try {
    return await request(path, options)
  } catch (error) {
    if (error.status !== 401 || path.startsWith('/auth/')) throw error
    refreshing ??= request('/auth/refresh/', { method: 'POST' }).finally(() => { refreshing = undefined })
    try { await refreshing } catch (refreshError) {
      if ([400, 401, 403].includes(refreshError.status)) throw error
      throw refreshError
    }
    return request(path, options)
  }
}
