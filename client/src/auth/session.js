import Cookies from 'js-cookie'
import { toast } from 'react-toastify'

/**
 * Single place that owns the browser session (tokens in localStorage / cookies)
 * and the "unauthorized" behaviour shared by the whole app.
 */

export const SESSION_EVENT = 'app:session-changed'
export const UNAUTHORIZED_TOAST_ID = 'session-unauthorized'

const TOKEN_KEY = '_token' // bearer token sent to the API
const INFO_KEY = '_info'   // signed user info used by the UI

let navigator = null

/** App registers react-router's navigate here so a logout can redirect without a full page reload. */
export const setUnauthorizedNavigator = (fn) => { navigator = fn }

export const getToken = () => localStorage.getItem(TOKEN_KEY)
export const hasSession = () => Boolean(localStorage.getItem(INFO_KEY))

/** Tell mounted components (e.g. the navbar / sidebar) that the session changed. */
export const notifySessionChanged = () => window.dispatchEvent(new Event(SESSION_EVENT))

export const clearSession = () => {
    Cookies.remove('_info')
    Cookies.remove('_sid')
    Cookies.remove('_token')
    localStorage.removeItem(INFO_KEY)
    localStorage.removeItem(TOKEN_KEY)
    notifySessionChanged()
}

/**
 * Handle a 401 from ANY api call.
 * - Logs the user out and redirects to /signin.
 * - Shows the message only once, however many requests fail at the same time:
 *   the first 401 clears the session synchronously, so every later 401 sees "no session" and is ignored.
 * - Ignores 401s for requests made with a token that is no longer current (e.g. an old session's
 *   in-flight request finishing after the user signed in again), so a new session is never killed by them.
 *
 * @param {string|null|undefined} usedAuthHeader the Authorization header value the failed request was sent with
 */
export const handleUnauthorized = (usedAuthHeader) => {
    if (!hasSession()) return // already logged out / handled

    const currentToken = getToken()
    if (usedAuthHeader && currentToken && usedAuthHeader !== `Bearer ${currentToken}`) return // stale request

    const onSigninPage = window.location.pathname.startsWith('/signin')
    clearSession()

    if (!onSigninPage) {
        // toastId makes react-toastify drop duplicates even if two calls somehow got through
        toast.error('Your session has expired. Please sign in again.', {
            toastId: UNAUTHORIZED_TOAST_ID,
            position: toast.POSITION.TOP_CENTER,
            autoClose: 3000,
            pauseOnHover: false,
        })
        if (navigator) navigator('/signin', { replace: true })
        else window.location.assign('/signin')
    }
}
