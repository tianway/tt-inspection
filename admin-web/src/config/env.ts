const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8080'
const useMockServices = import.meta.env.VITE_USE_MOCK_SERVICES === 'true'

export const envConfig = {
  apiBaseUrl,
  useMockServices
}
