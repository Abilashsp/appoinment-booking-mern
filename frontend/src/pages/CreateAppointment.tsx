import { useContext, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import AuthContext from '../contexts/AuthContext'
import { authHeader } from '../services/auth'

export default function CreateAppointment() {
  const { user } = useContext(AuthContext)
  const nav = useNavigate()
  const [businesses, setBusinesses] = useState<Array<{ id: string; name?: string; email?: string }>>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [businessId, setBusinessId] = useState<string>('')
  const [start, setStart] = useState<string>('')
  const [end, setEnd] = useState<string>('')
  const [notes, setNotes] = useState<string>('')

  // Calculate min and max dates
  const getMinDateTime = () => {
    const now = new Date()
    return now.toISOString().slice(0, 16)
  }

  const getMaxDateTime = () => {
    const now = new Date()
    const twoMonthsLater = new Date(now.setMonth(now.getMonth() + 2))
    return twoMonthsLater.toISOString().slice(0, 16)
  }

  useEffect(() => {
    if (!user) return nav('/login')
    if (user.role !== 'customer') return nav('/dashboard')
    fetchBusinesses()
  }, [user, nav])

  async function fetchBusinesses() {
    setLoading(true)
    setError(null)
    try {
      const res = await axios.get('/api/appointments/businesses/list')
      setBusinesses(res.data || [])
      if (res.data && res.data.length) setBusinessId(res.data[0].id)
    } catch (err: unknown) {
      function extractMessage(e: unknown) {
        if (!e || typeof e !== 'object') return String(e)
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const anyE = e as any
        return anyE?.response?.data?.message || anyE?.message || String(e)
      }
      setError(extractMessage(err) || 'Failed to load businesses')
    } finally {
      setLoading(false)
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    if (!businessId) { setError('Please select a business'); return }
    if (!start || !end) { setError('Please provide start and end times'); return }
    try {
      await axios.post('/api/appointments', { businessId, start: new Date(start).toISOString(), end: new Date(end).toISOString(), notes }, { headers: authHeader() })
      nav('/dashboard')
    } catch (err: unknown) {
      function extractMessage(e: unknown) {
        if (!e || typeof e !== 'object') return String(e)
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const anyE = e as any
        return anyE?.response?.data?.message || anyE?.message || String(e)
      }
      setError(extractMessage(err))
    }
  }

  return (
  <div className="min-h-screen bg-gradient-to-br from-white via-white to-orange-50 py-12 px-4">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="mb-8 text-center">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-orange-500 to-orange-600 text-white text-4xl mb-4 shadow-lg">
            📅
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Book an Appointment
          </h1>
          <p className="text-gray-600 text-lg">
            Schedule your appointment with ease
          </p>
        </div>

        {/* Form Card */}
        <div className="bg-white rounded-2xl shadow-2xl border-2 border-gray-100 overflow-hidden">
          {/* Card Header */}
          <div className="bg-gradient-to-r from-orange-500 to-orange-600 px-8 py-6">
            <h2 className="text-2xl font-bold text-white flex items-center gap-3">
              <span className="text-3xl">✨</span>
              Appointment Details
            </h2>
          </div>

          {/* Form Content */}
          <div className="p-8">
            {error && (
              <div className="mb-6 px-6 py-4 bg-red-50 border-2 border-red-200 text-red-700 rounded-xl shadow-sm animate-shake">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">⚠️</span>
                  <div>
                    <p className="font-semibold">Error</p>
                    <p className="text-sm">{error}</p>
                  </div>
                </div>
              </div>
            )}

            <form onSubmit={submit} className="space-y-6">
              {/* Business Selection */}
              <div className="group">
                <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                  <span className="text-lg">🏢</span>
                  Select Business
                  <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <select 
                    className="w-full border-2 border-gray-200 rounded-xl p-4 pr-10 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all duration-300 appearance-none bg-white text-gray-900 font-medium hover:border-gray-300 cursor-pointer" 
                    value={businessId} 
                    onChange={(e) => setBusinessId(e.target.value)}
                  >
                    <option value="">-- Choose a business --</option>
                    {businesses.map(b => (
                      <option key={b.id} value={b.id}>
                        {b.name || b.email}
                      </option>
                    ))}
                  </select>
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </div>
              </div>

              {/* Date & Time */}
              <div className="bg-gradient-to-br from-white to-orange-50 rounded-xl p-6 border-2 border-orange-100">
                <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <span className="text-xl">⏰</span>
                  Date & Time
                </h3>
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                      <span>📍</span>
                      Start Time
                      <span className="text-red-500">*</span>
                    </label>
                    <input 
                      type="datetime-local" 
                      className="w-full border-2 border-gray-200 rounded-xl p-4 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all duration-300 bg-white font-medium" 
                      value={start} 
                      onChange={e => setStart(e.target.value)}
                      min={getMinDateTime()}
                      max={getMaxDateTime()}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                      <span>🏁</span>
                      End Time
                      <span className="text-red-500">*</span>
                    </label>
                    <input 
                      type="datetime-local" 
                      className="w-full border-2 border-gray-200 rounded-xl p-4 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all duration-300 bg-white font-medium" 
                      value={end} 
                      onChange={e => setEnd(e.target.value)}
                      min={start || getMinDateTime()}
                      max={getMaxDateTime()}
                    />
                  </div>
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                  <span className="text-lg">📝</span>
                  Additional Notes
                  <span className="text-gray-400 text-xs font-normal">(optional)</span>
                </label>
                <textarea 
                  className="w-full border-2 border-gray-200 rounded-xl p-4 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all duration-300 min-h-32 resize-none bg-white" 
                  placeholder="Add any special requests or notes here..."
                  value={notes} 
                  onChange={e => setNotes(e.target.value)}
                />
                <p className="mt-2 text-xs text-gray-500 flex items-center gap-1">
                  <span>💡</span>
                  Share any specific requirements or preferences
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-center gap-4 pt-4">
                <button 
                  className="w-full sm:flex-1 px-8 py-4 bg-gradient-to-r from-orange-500 to-orange-600 text-white font-bold rounded-xl hover:from-orange-600 hover:to-orange-700 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-2 text-lg" 
                  type="submit" 
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                      Creating...
                    </>
                  ) : (
                    <>
                      <span className="text-xl">✅</span>
                      Create Appointment
                    </>
                  )}
                </button>
                <button 
                  type="button" 
                  className="w-full sm:w-auto px-8 py-4 border-2 border-gray-300 text-gray-700 font-bold rounded-xl hover:bg-gray-50 hover:border-gray-400 transition-all duration-300 transform hover:scale-105 flex items-center justify-center gap-2 text-lg" 
                  onClick={() => nav('/dashboard')}
                >
                  <span className="text-xl">❌</span>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Info Card */}
        <div className="mt-8 bg-white rounded-2xl shadow-lg p-6 border-2 border-gray-100">
          <div className="flex items-start gap-4">
            <div className="flex-shrink-0 w-12 h-12 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-2xl">
              💡
            </div>
            <div>
              <h3 className="font-bold text-gray-900 mb-2">Booking Tips</h3>
              <ul className="text-sm text-gray-600 space-y-2">
                <li className="flex items-start gap-2">
                  <span className="text-blue-500 mt-0.5">•</span>
                  <span>Make sure to select the correct business before booking</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-500 mt-0.5">•</span>
                  <span>Choose a time slot that works best for your schedule</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-500 mt-0.5">•</span>
                  <span>Add notes to communicate any special requirements</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-500 mt-0.5">•</span>
                  <span>You'll receive a confirmation once the business approves</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        .animate-spin {
          animation: spin 1s linear infinite;
        }
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-10px); }
          75% { transform: translateX(10px); }
        }
        .animate-shake {
          animation: shake 0.5s ease-in-out;
        }
      `}</style>
    </div>
  )
}