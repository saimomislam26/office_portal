import axios from 'axios'
import { handleUnauthorized } from '../auth/session'

/**
 * Global 401 handling. Imported once (see index.js) so every api call in the project -
 * both `fetch` and `axios` - goes through the same handler without touching each component.
 *
 * After a 401 the returned promise never settles: the user is being redirected to /signin, and this
 * stops each component's own error handling from piling extra messages on top of the single
 * "session expired" toast. Other statuses (400, 403, 500 ...) are untouched.
 */

const API_BASE = process.env.REACT_APP_URL || ''
const NEVER = () => new Promise(() => { })

const isApiUrl = (url) => Boolean(url) && (API_BASE ? String(url).startsWith(API_BASE) : true)
// sign-in itself must never trigger the global logout
const isAuthEndpoint = (url) => String(url).includes('/users/signin')

// ---- fetch ----
const originalFetch = window.fetch.bind(window)
window.fetch = async (input, init) => {
    const response = await originalFetch(input, init)
    if (response.status !== 401) return response

    const url = typeof input === 'string' ? input : input?.url || String(input)
    if (!isApiUrl(url) || isAuthEndpoint(url)) return response

    let usedAuth = null
    try {
        usedAuth = new Headers(init?.headers || (typeof input === 'object' ? input.headers : undefined)).get('Authorization')
    } catch (e) { /* ignore malformed headers */ }

    handleUnauthorized(usedAuth)
    return NEVER()
}

// ---- axios ----
axios.interceptors.response.use(
    (response) => response,
    (error) => {
        const status = error?.response?.status
        const config = error?.config
        if (status === 401 && config && isApiUrl(config.url) && !isAuthEndpoint(config.url)) {
            const headers = config.headers
            const usedAuth = headers?.Authorization ?? headers?.authorization ?? headers?.get?.('Authorization') ?? null
            handleUnauthorized(usedAuth)
            return NEVER()
        }
        return Promise.reject(error)
    }
)
