import axios from 'axios'
import { useAuthStore } from '@/store/auth'
import { useNotificationStore } from '@/store/notifications'
import { useWorkspaceStore } from '@/store/workspaces'
import { useProjectStore } from '@/store/projects'
import { errorMessage } from '@/util/errorMessage'
import { isGuestToken } from '@/util/guest'
import { guestAdapter } from './guestAdapter'

declare module 'axios' {
  interface AxiosRequestConfig {
    // The caller shows this request's error itself (e.g. an inline form error).
    silent?: boolean
    // Names the action a failure interrupts. The error notice reads
    // "<failureContext>: <reason>" instead of the bare reason.
    failureContext?: string
  }
}

const api = axios.create({
  baseURL: process.env.API_URL ?? 'http://localhost:3847',
})

api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token
  // Without an account nothing goes to the network: the device answers (lib/guestAdapter.ts).
  if (isGuestToken(token)) { config.adapter = guestAdapter; return config }
  if (token) config.headers.Authorization = `Bearer ${token}`
  const workspaceId = useWorkspaceStore.getState().activeWorkspaceId
  if (workspaceId) config.headers['X-Workspace-Id'] = String(workspaceId)
  const projectId = useProjectStore.getState().activeProjectId
  if (projectId) config.headers['X-Project-Id'] = String(projectId)
  return config
})

// Middleware for every failed call: an expired/invalid session clears the
// login (the route guard then sends the user to /login to reauthenticate);
// every other failure shows an error notice unless the caller handles it.
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (axios.isCancel(err)) return Promise.reject(err)
    const bypass = process.env.BYPASS_AUTH === 'true'
    if (err.response?.status === 401 && !bypass) {
      const wasSignedIn = useAuthStore.getState().token !== null
      useAuthStore.getState().logout()
      if (wasSignedIn && !err.config?.silent) useNotificationStore.getState().notify('Your session has expired. Please sign in again.')
    } else if (!err.config?.silent) {
      const reason = errorMessage(err)
      useNotificationStore.getState().notify(err.config?.failureContext ? `${err.config.failureContext}: ${reason}` : reason)
    }
    return Promise.reject(err)
  }
)

export default api
