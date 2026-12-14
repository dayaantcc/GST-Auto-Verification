import axios from 'axios'
import { apiClient } from './client'

interface Business {
  gstin: string
  legal_name: string | null
  trade_name: string | null
  address: string | null
  state_code: string | null
  status: string | null
}

interface Verification {
  data: Business
  source: 'cache' | 'external_api'
}

export async function verifyGstin(gstin: string, signal: AbortSignal) {
  try {
    const response = await apiClient.post<Verification>('/gst/verify', { gstin }, { signal })
    if (response.data?.data?.gstin !== gstin) {
      throw new Error('The server returned an unexpected registration record.')
    }
    return response.data
  } catch (error) {
    if (!axios.isAxiosError(error) || axios.isCancel(error)) throw error
    if (error.code === 'ECONNABORTED' || error.response?.status === 504) {
      throw new Error('Verification timed out. Please try again.', { cause: error })
    }
    throw new Error(error.response?.data?.error || 'Cannot reach the verification service. Please try again.', { cause: error })
  }
}
